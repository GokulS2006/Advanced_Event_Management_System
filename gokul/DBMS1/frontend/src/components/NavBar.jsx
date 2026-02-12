import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const location = useLocation();
  const isActivePath = (path) => location.pathname === path;

  return (
    <nav className="bg-white shadow-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex-shrink-0">
            <h2 className="text-2xl font-bold text-indigo-600">
              Auditorium System
            </h2>
          </div>

          <div className="hidden sm:flex sm:space-x-8">
            <Link
              to="/"
              className={`${
                isActivePath('/')
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200`}
            >
              Dashboard
            </Link>

            <Link
              to="/book-auditorium"
              className={`${
                isActivePath('/book-auditorium')
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200`}
            >
              Book Auditorium
            </Link>

            <Link
              to="/booking-status"
              className={`${
                isActivePath('/booking-status')
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200`}
            >
              Booking Status
            </Link>

            <Link
              to="/auditorium-list"
              className={`${
                isActivePath('/auditorium-list')
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200`}
            >
              Auditorium List
            </Link>

            <Link
              to="/admin-dashboard"
              className={`${
                isActivePath('/admin-dashboard')
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors duration-200`}
            >
              Admin Dashboard
            </Link>
          </div>

          <div className="flex items-center">
            <Link
              to="/signup"
              className="ml-8 inline-flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;