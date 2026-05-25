const express = require('express');
const mysql = require('mysql');
const cors = require('cors');
const bodyParser = require('body-parser');
const session = require('express-session');
const bcrypt = require('bcrypt');
require('dotenv').config();

const app = express();
const port = 3001;
let isDatabaseConnected = false;

app.use(cors({
  origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000',
  credentials: true
}));
app.use(bodyParser.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'change_this_secret',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false,
    sameSite: 'lax'
  }
}));

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT) || 3306,
  connectionLimit: 10
});

db.query('SELECT 1', (err) => {
  if (err) {
    isDatabaseConnected = false;
    console.error('Database connection failed:', err.message || err.code);
    return;
  }
  isDatabaseConnected = true;
  console.log('Connected to MySQL database');
});

app.get('/', (req, res) => {
  res.json({
    message: 'HRMS backend is running',
    database: isDatabaseConnected ? 'connected' : 'not connected',
    endpoints: [
      '/login',
      '/logout',
      '/health',
      '/api/employees',
      '/api/departments',
      '/api/positions',
      '/api/reports/employee-status'
    ]
  });
});

app.get('/health', (req, res) => {
  db.query('SELECT 1 AS ok', (err) => {
    if (err) {
      isDatabaseConnected = false;
      return res.status(503).json({
        status: 'error',
        message: 'Backend is running, but MySQL is not connected',
        error: err.code || err.message,
      });
    }

    isDatabaseConnected = true;
    res.json({ status: 'ok', database: 'connected' });
  });
});

// Middleware to check authentication
function authenticateSession(req, res, next) {
  if (req.session && req.session.userId) {
    next();
  } else {
    res.status(401).json({ message: 'Unauthorized: Please log in' });
  }
}

function sendDbError(res, err) {
  console.error(err);
  isDatabaseConnected = false;

  if (err.code === 'ECONNREFUSED') {
    return res.status(503).json({
      message: 'Database is not running. Start MySQL on port 3306, then restart or retry the backend.',
      error: err.code,
    });
  }

  res.status(500).json({ message: 'Database error', error: err.message });
}

// Login route
app.get('/login', (req, res) => {
  res.status(405).json({ message: 'Use POST /login with username and password from the frontend form.' });
});

app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).send('Username and password are required');
  }

  const sql = `
    SELECT
      UserID AS id,
      UserName AS username,
      PasswordHash AS password_hash
    FROM users
    WHERE UserName = ?
  `;
  db.query(sql, [username], async (err, results) => {
    if (err) {
      return sendDbError(res, err);
    }
    if (results.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = results[0];
    const match = await bcrypt.compare(password, user.password_hash);
    if (match) {
      req.session.userId = user.id;
      req.session.username = user.username;
      return res.json({ message: 'Login successful', username: user.username });
    } else {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
  });
});

// Logout route
app.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Could not log out' });
    }
    res.clearCookie('connect.sid');
    res.json({ message: 'Logged out' });
  });
});

// Employee routes (protected)
function createEmployee(req, res) {
  const {
    EmpFirstName,
    EmpGender,
    EmpDateOfBirth,
    EmpEmail,
    EmpTelephone,
    EmpAddress,
    EmpHireDate,
    EmpStatus,
    DeptID
  } = req.body;

  if (!EmpFirstName || !EmpGender || !EmpDateOfBirth || !EmpEmail || !EmpHireDate || !EmpStatus || !DeptID) {
    return res.status(400).json({ message: 'Missing required employee fields' });
  }

  let sql = `
    INSERT INTO Employee 
    (EmpFirstName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DeptID) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  let values = [
    EmpFirstName,
    EmpGender,
    EmpDateOfBirth,
    EmpEmail,
    EmpTelephone,
    EmpAddress,
    EmpHireDate,
    EmpStatus,
    DeptID
  ];

  db.query(sql, values, (err, result) => {
    if (err) {
      sendDbError(res, err);
    } else {
      res.status(201).json({ message: 'Employee inserted', id: result.insertId });
    }
  });
}

// Get all Employees
function getEmployees(req, res) {
  let sql = `
    SELECT
      e.*,
      d.DepName
    FROM Employee e
    LEFT JOIN Department d ON e.DeptID = d.DeptID
  `;

  db.query(sql, (err, results) => {
    if (err) {
      sendDbError(res, err);
    } else {
      res.json(results);
    }
  });
}

app.post(['/employee', '/api/employees'], authenticateSession, createEmployee);
app.get(['/employee', '/api/employees'], authenticateSession, getEmployees);

function getEmployeeStatusReport(req, res) {
  const sql = `
    SELECT
      COALESCE(d.DeptID, 0) AS DeptID,
      COALESCE(d.DepName, 'Unassigned') AS DepName,
      e.EmpID,
      e.EmpFirstName,
      e.EmpGender,
      e.EmpEmail,
      e.EmpTelephone,
      e.EmpHireDate,
      e.EmpStatus
    FROM Employee e
    LEFT JOIN Department d ON e.DeptID = d.DeptID
    WHERE e.EmpStatus = 'On Leave'
    ORDER BY DepName, e.EmpFirstName
  `;

  db.query(sql, (err, results) => {
    if (err) {
      sendDbError(res, err);
      return;
    }

    const report = results.reduce((groups, row) => {
      let group = groups.find((item) => item.DeptID === row.DeptID);

      if (!group) {
        group = {
          DeptID: row.DeptID,
          DepName: row.DepName,
          totalOnLeave: 0,
          employees: [],
        };
        groups.push(group);
      }

      group.totalOnLeave += 1;
      group.employees.push({
        EmpID: row.EmpID,
        EmpFirstName: row.EmpFirstName,
        EmpGender: row.EmpGender,
        EmpEmail: row.EmpEmail,
        EmpTelephone: row.EmpTelephone,
        EmpHireDate: row.EmpHireDate,
        EmpStatus: row.EmpStatus,
      });

      return groups;
    }, []);

    res.json({
      generatedAt: new Date().toISOString(),
      totalOnLeave: report.reduce((sum, group) => sum + group.totalOnLeave, 0),
      departments: report,
    });
  });
}

app.get('/api/reports/employee-status', authenticateSession, getEmployeeStatusReport);

// ================= DEPARTMENT =================

// Create Department
function createDepartment(req, res) {
  const { DepName } = req.body;

  if (!DepName) {
    return res.status(400).json({ message: 'Department name is required' });
  }

  let sql = 'INSERT INTO Department (DepName) VALUES (?)';

  db.query(sql, [DepName], (err, result) => {
    if (err) {
      sendDbError(res, err);
    } else {
      res.status(201).json({ message: 'Department inserted', id: result.insertId });
    }
  });
}

// Get all Departments
function getDepartments(req, res) {
  let sql = 'SELECT * FROM Department';

  db.query(sql, (err, results) => {
    if (err) {
      sendDbError(res, err);
    } else {
      res.json(results);
    }
  });
}

app.post(['/department', '/api/departments'], authenticateSession, createDepartment);
app.get(['/department', '/api/departments'], authenticateSession, getDepartments);

// ================= POSITION =================

// Create Position
function createPosition(req, res) {
  const { PosName, RequireQualification } = req.body;

  if (!PosName) {
    return res.status(400).json({ message: 'Position name is required' });
  }

  let sql = `
    INSERT INTO \`Position\` 
    (PosName, RequiereQualification) 
    VALUES (?, ?)
  `;

  db.query(sql, [PosName, RequireQualification], (err, result) => {
    if (err) {
      sendDbError(res, err);
    } else {
      res.status(201).json({ message: 'Position inserted', id: result.insertId });
    }
  });
}

// Get all Positions
function getPositions(req, res) {
  let sql = `
    SELECT
      PosID,
      PosName,
      RequiereQualification AS RequireQualification
    FROM \`Position\`
  `;

  db.query(sql, (err, results) => {
    if (err) {
      sendDbError(res, err);
    } else {
      res.json(results);
    }
  });
}

app.post(['/position', '/api/positions'], authenticateSession, createPosition);
app.get(['/position', '/api/positions'], authenticateSession, getPositions);

// Start server
app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});
