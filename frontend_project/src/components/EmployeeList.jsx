import React, { useState, useEffect } from 'react';
import apiService from '../services/apiService';

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const fetchEmployees = async () => {
      try {
        const employees = await apiService.getEmployees();
        setEmployees(employees);
      } catch (error) {
        console.error('Error fetching employees:', error);
      }
    };

    fetchEmployees();
  }, []);

  return (
    <div className="max-w-6xl mx-auto p-6 bg-white shadow-md">
      <h2 className="text-xl font-bold mb-4">Employee List</h2>
      <ul>
        {employees.map(employee => (
          <li key={employee.id} className="border-b py-3 flex justify-between items-center">
            <span>{employee.name}</span>
            <button className="bg-indigo-600 text-white py-1 px-2 border border-transparent rounded-md shadow-sm
hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">Manage</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default EmployeeList;