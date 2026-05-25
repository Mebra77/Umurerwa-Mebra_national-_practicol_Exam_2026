const bcrypt = require('bcrypt');
const mysql = require('mysql2/promise');
require('dotenv').config();

const dbName = process.env.DB_NAME || 'HRMS';

async function setupDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: Number(process.env.DB_PORT) || 3306,
    multipleStatements: true,
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await connection.query(`USE \`${dbName}\``);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS Department (
      DeptID INT AUTO_INCREMENT PRIMARY KEY,
      DepName VARCHAR(100) NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS Employee (
      EmpID INT AUTO_INCREMENT PRIMARY KEY,
      EmpFirstName VARCHAR(100) NOT NULL,
      EmpGender ENUM('Male', 'Female') NOT NULL,
      EmpDateOfBirth DATE NOT NULL,
      EmpEmail VARCHAR(100) UNIQUE NOT NULL,
      EmpTelephone VARCHAR(15),
      EmpAddress TEXT,
      EmpHireDate DATE,
      EmpStatus ENUM('Active', 'Inactive', 'On Leave') DEFAULT 'Active',
      DeptID INT,
      CONSTRAINT fk_employee_department
        FOREIGN KEY (DeptID) REFERENCES Department(DeptID)
        ON UPDATE CASCADE
        ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS \`Position\` (
      PosID INT AUTO_INCREMENT PRIMARY KEY,
      PosName VARCHAR(100) NOT NULL UNIQUE,
      RequiereQualification TEXT
    );

    CREATE TABLE IF NOT EXISTS users (
      UserID INT AUTO_INCREMENT PRIMARY KEY,
      UserName VARCHAR(100) NOT NULL UNIQUE,
      PasswordHash VARCHAR(255) NOT NULL
    );
  `);

  await upsertUser(connection, 'admin', 'password123');
  await upsertUser(connection, 'user', 'user123');

  await connection.end();
  console.log('Database setup complete.');
  console.log('Default login: admin / password123');
}

async function upsertUser(connection, username, password) {
  const passwordHash = await bcrypt.hash(password, 10);

  await connection.query(
    `
      INSERT INTO users (UserName, PasswordHash)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE PasswordHash = VALUES(PasswordHash)
    `,
    [username, passwordHash]
  );
}

setupDatabase().catch((err) => {
  console.error('Database setup failed:', err.code || err.message);

  if (Array.isArray(err.errors)) {
    err.errors.forEach((item) => {
      console.error(`- ${item.code || item.message} ${item.address || ''}:${item.port || ''}`);
    });
  }

  process.exit(1);
});
