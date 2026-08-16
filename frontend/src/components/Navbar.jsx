import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Award, Layers, User as UserIcon, LogOut, ShieldAlert } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  if (!user) return null;

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            {/* Logo */}
            <Link to="/home" className="flex-shrink-0 flex items-center space-x-2">
              <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <Layers className="h-5 w-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-slate-900">SkillSwap</span>
            </Link>

            {/* Nav links */}
            <div className="hidden sm:ml-8 sm:flex sm:space-x-2 items-center">
              <Link
                to="/home"
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${isActive('/home')
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100/50'
                    : 'text-slate-650 hover:text-slate-900 hover:bg-slate-100/60'
                  }`}
              >
                Discover
              </Link>
              <Link
                to="/swaps"
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${isActive('/swaps')
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100/50'
                    : 'text-slate-650 hover:text-slate-900 hover:bg-slate-100/60'
                  }`}
              >
                My Swaps
              </Link>
              <Link
                to="/profile"
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 ${isActive('/profile')
                    ? 'bg-indigo-50 text-indigo-700 shadow-sm border border-indigo-100/50'
                    : 'text-slate-650 hover:text-slate-900 hover:bg-slate-100/60'
                  }`}
              >
                Profile
              </Link>
              {user.is_admin && (
                <Link
                  to="/admin"
                  className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center space-x-1 transition-all duration-200 ${isActive('/admin')
                      ? 'bg-red-50 text-red-700 border border-red-100'
                      : 'text-red-600 hover:text-red-700 hover:bg-red-50/60'
                    }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Admin</span>
                </Link>
              )}
            </div>
          </div>

          {/* User actions */}
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="bg-gradient-to-tr from-indigo-500 to-purple-600 h-9 w-9 rounded-full flex items-center justify-center text-white font-bold shadow-sm">
                {user.name ? user.name[0].toUpperCase() : user.username[0].toUpperCase()}
              </div>
              <span className="hidden md:inline-block font-semibold text-sm text-slate-700">
                {user.name || user.username}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="text-slate-500 hover:text-slate-900 p-2 rounded-md hover:bg-slate-50 transition-colors flex items-center space-x-1"
              title="Logout"
            >
              <LogOut className="h-5 w-5" />
              <span className="hidden md:inline-block text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
