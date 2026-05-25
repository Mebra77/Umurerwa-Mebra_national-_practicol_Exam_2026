import React from 'react';
import { Link } from 'react-router-dom';

const Navigation = () => (
  <nav className="bg-gray-800 shadow-md">
    <ul className="flex justify-between items-center max-w-6xl mx-auto px-4 py-3 space-x-4 text-white">
      <li><Link to="/">Employee</Link></li>
      <li><Link to="/department">Department</Link></li>
      <li><Link to="/position">Position</Link></li>
      <li><Link to="/reports">Reports</Link></li>
    </ul>
  </nav>
);

export default Navigation;