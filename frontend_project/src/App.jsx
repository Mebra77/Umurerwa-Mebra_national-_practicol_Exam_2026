import React, { useEffect, useState } from 'react';
import apiService from './services/apiService';
import './App.css';

const initialEmployee = {
  EmpFirstName: '',
  EmpGender: 'Male',
  EmpDateOfBirth: '',
  EmpEmail: '',
  EmpTelephone: '',
  EmpAddress: '',
  EmpHireDate: '',
  EmpStatus: 'Active',
  DeptID: '',
};

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loginData, setLoginData] = useState({ username: 'admin', password: 'password123' });
  const [employeeForm, setEmployeeForm] = useState(initialEmployee);
  const [departmentName, setDepartmentName] = useState('');
  const [positionForm, setPositionForm] = useState({ PosName: '', RequireQualification: '' });
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [statusReport, setStatusReport] = useState(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadData = async () => {
    const [employeeData, departmentData, positionData] = await Promise.all([
      apiService.getEmployees(),
      apiService.getDepartments(),
      apiService.getPositions(),
    ]);
    setEmployees(employeeData);
    setDepartments(departmentData);
    setPositions(positionData);
  };

  useEffect(() => {
    if (!isLoggedIn) return;

    loadData().catch((err) => {
      setError(err.response?.data?.message || 'Failed to load data');
    });
  }, [isLoggedIn]);

  const handleLogin = async (event) => {
    event.preventDefault();
    setError('');
    setMessage('');

    try {
      await apiService.login(loginData);
      setIsLoggedIn(true);
      setMessage('Login successful');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    }
  };

  const handleLogout = async () => {
    await apiService.logout().catch(() => {});
    setIsLoggedIn(false);
    setEmployees([]);
    setDepartments([]);
    setPositions([]);
    setStatusReport(null);
    setMessage('Logged out');
  };

  const handleEmployeeSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await apiService.createEmployee(employeeForm);
      setEmployeeForm(initialEmployee);
      setMessage('Employee saved');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save employee');
    }
  };

  const handleDepartmentSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await apiService.createDepartment({ DepName: departmentName });
      setDepartmentName('');
      setMessage('Department saved');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save department');
    }
  };

  const handlePositionSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await apiService.createPosition(positionForm);
      setPositionForm({ PosName: '', RequireQualification: '' });
      setMessage('Position saved');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not save position');
    }
  };

  const handleGenerateReport = async () => {
    setError('');
    setMessage('');

    try {
      const report = await apiService.getEmployeeStatusReport();
      setStatusReport(report);
      setMessage('Employee status report generated');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate report');
    }
  };

  if (!isLoggedIn) {
    return (
      <main className="app-shell login-shell">
        <form className="panel login-panel" onSubmit={handleLogin}>
          <h1>HR Management System</h1>
          <label>
            Username
            <input
              value={loginData.username}
              onChange={(event) => setLoginData({ ...loginData, username: event.target.value })}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={loginData.password}
              onChange={(event) => setLoginData({ ...loginData, password: event.target.value })}
              required
            />
          </label>
          <button type="submit">Login</button>
          {error && <p className="error">{error}</p>}
          {message && <p className="success">{message}</p>}
        </form>
      </main>
    );
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <h1>HR Management System</h1>
          <p>Dashboard, employees, departments, positions, and reports</p>
        </div>
        <button type="button" onClick={handleLogout}>Logout</button>
      </header>

      <nav className="tabs">
        <button className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>Dashboard</button>
        <button className={activeTab === 'employees' ? 'active' : ''} onClick={() => setActiveTab('employees')}>Employees</button>
        <button className={activeTab === 'departments' ? 'active' : ''} onClick={() => setActiveTab('departments')}>Departments</button>
        <button className={activeTab === 'positions' ? 'active' : ''} onClick={() => setActiveTab('positions')}>Positions</button>
        <button className={activeTab === 'reports' ? 'active' : ''} onClick={() => setActiveTab('reports')}>Reports</button>
      </nav>

      {error && <p className="error">{error}</p>}
      {message && <p className="success">{message}</p>}

      {activeTab === 'dashboard' && (
        <section className="dashboard">
          <div className="stat-card stat-blue">
            <span>Total Employees</span>
            <strong>{employees.length}</strong>
          </div>
          <div className="stat-card stat-teal">
            <span>Departments</span>
            <strong>{departments.length}</strong>
          </div>
          <div className="stat-card stat-amber">
            <span>Positions</span>
            <strong>{positions.length}</strong>
          </div>
          <div className="stat-card stat-dark">
            <span>On Leave</span>
            <strong>{employees.filter((employee) => employee.EmpStatus === 'On Leave').length}</strong>
          </div>

          <section className="panel dashboard-main">
            <div>
              <h2>Employee Overview</h2>
              <p>Track employee records, department totals, positions, and leave status from one place.</p>
            </div>
            <button type="button" onClick={() => setActiveTab('reports')}>Open Reports</button>
          </section>

          <DataTable
            title="Recent Employees"
            rows={employees.slice(-5).reverse()}
            columns={['EmpID', 'EmpFirstName', 'DepName', 'EmpEmail', 'EmpStatus']}
          />
        </section>
      )}

      {activeTab === 'employees' && (
        <section className="grid">
          <form className="panel" onSubmit={handleEmployeeSubmit}>
            <h2>Add Employee</h2>
            <label>
              First name
              <input value={employeeForm.EmpFirstName} onChange={(event) => setEmployeeForm({ ...employeeForm, EmpFirstName: event.target.value })} required />
            </label>
            <label>
              Department
              <select value={employeeForm.DeptID} onChange={(event) => setEmployeeForm({ ...employeeForm, DeptID: event.target.value })} required>
                <option value="">Select department</option>
                {departments.map((department) => (
                  <option key={department.DeptID} value={department.DeptID}>{department.DepName}</option>
                ))}
              </select>
            </label>
            <label>
              Gender
              <select value={employeeForm.EmpGender} onChange={(event) => setEmployeeForm({ ...employeeForm, EmpGender: event.target.value })}>
                <option>Male</option>
                <option>Female</option>
              </select>
            </label>
            <label>
              Date of birth
              <input type="date" value={employeeForm.EmpDateOfBirth} onChange={(event) => setEmployeeForm({ ...employeeForm, EmpDateOfBirth: event.target.value })} required />
            </label>
            <label>
              Email
              <input type="email" value={employeeForm.EmpEmail} onChange={(event) => setEmployeeForm({ ...employeeForm, EmpEmail: event.target.value })} required />
            </label>
            <label>
              Telephone
              <input value={employeeForm.EmpTelephone} onChange={(event) => setEmployeeForm({ ...employeeForm, EmpTelephone: event.target.value })} />
            </label>
            <label>
              Address
              <textarea value={employeeForm.EmpAddress} onChange={(event) => setEmployeeForm({ ...employeeForm, EmpAddress: event.target.value })} />
            </label>
            <label>
              Hire date
              <input type="date" value={employeeForm.EmpHireDate} onChange={(event) => setEmployeeForm({ ...employeeForm, EmpHireDate: event.target.value })} required />
            </label>
            <label>
              Status
              <select value={employeeForm.EmpStatus} onChange={(event) => setEmployeeForm({ ...employeeForm, EmpStatus: event.target.value })}>
                <option>Active</option>
                <option>Inactive</option>
                <option>On Leave</option>
              </select>
            </label>
            <button type="submit">Save Employee</button>
          </form>

          <DataTable
            title="Employees"
            rows={employees}
            columns={['EmpID', 'EmpFirstName', 'DepName', 'EmpGender', 'EmpEmail', 'EmpStatus']}
          />
        </section>
      )}

      {activeTab === 'departments' && (
        <section className="grid">
          <form className="panel" onSubmit={handleDepartmentSubmit}>
            <h2>Add Department</h2>
            <label>
              Department name
              <input value={departmentName} onChange={(event) => setDepartmentName(event.target.value)} required />
            </label>
            <button type="submit">Save Department</button>
          </form>
          <DataTable title="Departments" rows={departments} columns={['DeptID', 'DepName']} />
        </section>
      )}

      {activeTab === 'positions' && (
        <section className="grid">
          <form className="panel" onSubmit={handlePositionSubmit}>
            <h2>Add Position</h2>
            <label>
              Position name
              <input value={positionForm.PosName} onChange={(event) => setPositionForm({ ...positionForm, PosName: event.target.value })} required />
            </label>
            <label>
              Required qualification
              <textarea value={positionForm.RequireQualification} onChange={(event) => setPositionForm({ ...positionForm, RequireQualification: event.target.value })} />
            </label>
            <button type="submit">Save Position</button>
          </form>
          <DataTable title="Positions" rows={positions} columns={['PosID', 'PosName', 'RequireQualification']} />
        </section>
      )}

      {activeTab === 'reports' && (
        <section className="panel">
          <div className="report-header">
            <div>
              <h2>Employee Status Report</h2>
              <p>Employees currently on leave, grouped by department.</p>
            </div>
            <button type="button" onClick={handleGenerateReport}>Generate Report</button>
          </div>

          {statusReport && (
            <div className="report-content">
              <div className="summary">
                <strong>Total employees on leave:</strong> {statusReport.totalOnLeave}
              </div>
              <div className="summary">
                <strong>Generated at:</strong> {new Date(statusReport.generatedAt).toLocaleString()}
              </div>

              {statusReport.departments.length === 0 && (
                <p>No employees are currently on leave.</p>
              )}

              {statusReport.departments.map((department) => (
                <section className="report-group" key={department.DeptID}>
                  <h3>{department.DepName}</h3>
                  <p>Total on leave: {department.totalOnLeave}</p>
                  <DataTable
                    title="Employees On Leave"
                    rows={department.employees || []}
                    columns={['EmpID', 'EmpFirstName', 'EmpGender', 'EmpEmail', 'EmpTelephone', 'EmpStatus']}
                  />
                </section>
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}

function DataTable({ title, rows, columns }) {
  return (
    <section className="panel table-panel">
      <h2>{title}</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {columns.map((column) => <th key={column}>{column}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length}>No records found</td>
              </tr>
            )}
            {rows.map((row, index) => (
              <tr key={row[columns[0]] || index}>
                {columns.map((column) => <td key={column}>{row[column]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default App;
