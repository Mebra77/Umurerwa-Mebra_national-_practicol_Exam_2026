import Navigation from './Navigation';
import LogoutButton from './LogoutButton';

const Layout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <header className="bg-white shadow-md">
      <nav className="max-w-6xl mx-auto px-4 py-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">Employee Management System</h1>
        <LogoutButton />
      </nav>
    </header>
    <main className="flex-grow">
      {children}
    </main>
  </div>
);

export default Layout;