-- Create database HRMS if not exists
CREATE DATABASE IF NOT EXISTS HRMS;
USE HRMS;

-- Create Department table
CREATE TABLE IF NOT EXISTS Department (
    DeptID INT AUTO_INCREMENT PRIMARY KEY,
    DepName VARCHAR(100) NOT NULL UNIQUE
);

-- Create Employee table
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
    FOREIGN KEY (DeptID) REFERENCES Department(DeptID)
);

-- Create Position table
CREATE TABLE IF NOT EXISTS Position (
    PosID INT AUTO_INCREMENT PRIMARY KEY,
    PosName VARCHAR(100) NOT NULL UNIQUE,
    RequiereQualification TEXT
);

-- Create Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    UserID INT AUTO_INCREMENT PRIMARY KEY,
    UserName VARCHAR(100) NOT NULL UNIQUE,
    PasswordHash VARCHAR(255) NOT NULL
);
