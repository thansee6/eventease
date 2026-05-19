import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Calendar, User, LogOut, LayoutDashboard, FileText } from 'lucide-react';

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-md border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <Calendar className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                EventEase
              </span>
            </Link>
          </div>

          <div className="flex items-center space-x-6">
            <Link to="/events" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
              Explore
            </Link>
            
            {user ? (
              <>
                <Link to="/my-bookings" className="text-gray-600 hover:text-blue-600 font-medium transition-colors">
                  My Bookings
                </Link>
                
                {(user.role === 'ADMIN' || user.role === 'SUPER_ADMIN') && (
                  <>
                    <Link to="/admin" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 font-medium transition-colors">
                      <LayoutDashboard className="h-4 w-4" />
                      <span>Dashboard</span>
                    </Link>
                    <Link to="/admin/users" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 font-medium transition-colors">
                      <User className="h-4 w-4" />
                      <span>Users</span>
                    </Link>
                    <Link to="/admin/reports" className="flex items-center space-x-1 text-gray-600 hover:text-blue-600 font-medium transition-colors">
                      <FileText className="h-4 w-4" />
                      <span>Reports</span>
                    </Link>
                  </>
                )}

                <div className="flex items-center space-x-4 ml-4 pl-4 border-l border-gray-200">
                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {user.name.charAt(0)}
                    </div>
                    <span className="text-sm font-semibold text-gray-700 hidden sm:block">
                      {user.name}
                    </span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="h-5 w-5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-4">
                <Link to="/login" className="text-gray-600 hover:text-blue-600 font-medium">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition-all shadow-md hover:shadow-lg active:scale-95"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
