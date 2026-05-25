const mysql = require('mysql2');
const bcrypt = require('bcrypt');

// Database configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '', // Update with your MySQL root password if set
    database: 'HRMS'
};

// Connect to the database
const connection = mysql.createConnection(dbConfig);

connection.connect((err) => {
    if (err) {
        console.error('Error connecting to the database:', err.stack);
        return;
    }
    console.log('Connected to the database as id ' + connection.threadId);
});

// Create users table if it doesn't exist
const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
        UserID INT AUTO_INCREMENT PRIMARY KEY,
        UserName VARCHAR(100) NOT NULL UNIQUE,
        PasswordHash VARCHAR(255) NOT NULL
    )
`;

connection.query(createUsersTable, (err, results) => {
    if (err) {
        console.error('Error creating users table:', err);
        return;
    }
    console.log('Users table ensured to exist');
});

// Function to insert a user
async function insertUser(username, password) {
    const saltRounds = 10;
    try {
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        const query = 'INSERT INTO users (UserName, PasswordHash) VALUES (?, ?)';
        connection.query(query, [username, hashedPassword], (err, results) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    console.log('User already exists:', username);
                } else {
                    console.error('Error inserting user:', err);
                }
                return;
            }
            console.log('User inserted successfully:', username);
        });
    } catch (err) {
        console.error('Error in hashing password:', err);
    }
}

// Insert dummy users
insertUser('admin', 'password123');
insertUser('user', 'user123');

// Close the connection after a short delay to allow queries to complete
setTimeout(() => {
    connection.end((err) => {
        if (err) {
            console.error('Error closing the connection:', err);
        } else {
            console.log('Connection closed');
        }
    });
}, 1000);
