const mysql = require('mysql2/promise');
require('dotenv').config();

async function migrate() {
  const db = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
  });

  const [columns] = await db.query(`
    SELECT COLUMN_NAME
    FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'employee'
      AND COLUMN_NAME = 'DeptID'
  `);

  if (columns.length === 0) {
    await db.query('ALTER TABLE Employee ADD COLUMN DeptID INT NULL');
    console.log('Added Employee.DeptID');
  } else {
    console.log('Employee.DeptID already exists');
  }

  await db.query("ALTER TABLE Employee MODIFY EmpStatus ENUM('Active','Inactive','On Leave') DEFAULT 'Active'");
  console.log('Updated Employee.EmpStatus enum');

  const [foreignKeys] = await db.query(`
    SELECT CONSTRAINT_NAME
    FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
    WHERE TABLE_SCHEMA = DATABASE()
      AND TABLE_NAME = 'employee'
      AND COLUMN_NAME = 'DeptID'
      AND REFERENCED_TABLE_NAME = 'department'
  `);

  if (foreignKeys.length === 0) {
    await db.query('ALTER TABLE Employee ADD CONSTRAINT fk_employee_department FOREIGN KEY (DeptID) REFERENCES Department(DeptID)');
    console.log('Added employee department foreign key');
  } else {
    console.log('Employee department foreign key already exists');
  }

  await db.end();
}

migrate().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
