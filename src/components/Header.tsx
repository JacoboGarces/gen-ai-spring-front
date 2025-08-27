import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { NavItem } from '../types';

const Header: React.FC = () => {
  const location = useLocation();

  const navItems: NavItem[] = [
    { path: '/', label: 'Inicio' },
    { path: '/registro', label: 'Registro' },
    { path: '/perfil', label: 'Mi Perfil' },
    { path: '/cuentas', label: 'Mis Cuentas' },
    { path: '/admin', label: 'Administración' }
  ];

  const isActivePath = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link 
            to="/" 
            className="flex items-center space-x-3 text-white hover:text-blue-100 transition-colors duration-200"
          >
            <div className="bg-white bg-opacity-20 p-2 rounded-lg">
              <svg 
                className="w-6 h-6" 
                fill="currentColor" 
                viewBox="0 0 20 20"
              >
                <path 
                  fillRule="evenodd" 
                  d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm2 6a2 2 0 114 0 2 2 0 01-4 0zm8-1a1 1 0 100 2h1a1 1 0 100-2h-1z" 
                  clipRule="evenodd" 
                />
              </svg>
            </div>
            <span className="text-xl font-bold">Bank Manager</span>
          </Link>

          {/* Navigation */}
          <nav className="hidden md:flex space-x-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActivePath(item.path)
                    ? 'bg-white bg-opacity-20 text-white shadow-md'
                    : 'text-blue-100 hover:text-white hover:bg-white hover:bg-opacity-10'
                  }
                `}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button 
              className="text-blue-100 hover:text-white p-2 rounded-lg hover:bg-white hover:bg-opacity-10 transition-colors duration-200"
              aria-label="Abrir menú"
            >
              <svg 
                className="w-6 h-6" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M4 6h16M4 12h16M4 18h16" 
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <div className="md:hidden pb-4">
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
                  ${isActivePath(item.path)
                    ? 'bg-white bg-opacity-20 text-white shadow-md'
                    : 'text-blue-100 hover:text-white hover:bg-white hover:bg-opacity-10'
                  }
                `}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;