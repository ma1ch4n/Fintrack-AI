import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Menu, Bell, Search, User as UserIcon, LogOut } from 'lucide-react';

const Navbar = ({ onMenuClick }) => {
  const { user, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Format today's date
  const getFormattedDate = () => {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return new Date().toLocaleDateString('en-US', options);
  };

  return (
    <header className="fixed top-0 right-0 left-0 md:left-[250px] h-[70px] bg-bg-card border-b border-zinc-900 z-10 px-4 md:px-8 flex items-center justify-between">
      {/* Left section: Hamburger (mobile only) & Date */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-zinc-800 transition-colors"
        >
          <Menu size={20} />
        </button>
        <div className="hidden sm:block">
          <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Overview</p>
          <p className="text-sm font-semibold text-white">{getFormattedDate()}</p>
        </div>
      </div>

      {/* Middle section: Search bar */}
      <div className="hidden md:flex items-center w-80 relative">
        <span className="absolute left-3 text-gray-400">
          <Search size={16} />
        </span>
        <input
          type="text"
          placeholder="Search transactions, bills, goals..."
          className="w-full bg-zinc-900 text-sm border border-zinc-850 rounded-lg pl-10 pr-4 py-2 outline-hidden focus:border-primary focus:bg-zinc-950 transition-all text-white"
        />
      </div>

      {/* Right section: Notifications & User profile */}
      <div className="flex items-center gap-4">
        {/* Notifications Icon */}
        <button className="p-2 rounded-full text-gray-500 hover:bg-zinc-800 relative transition-colors">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full ring-2 ring-zinc-900" />
        </button>

        {/* Vertical divider */}
        <div className="w-px h-6 bg-zinc-800" />

        {/* User profile dropdown trigger */}
        <div className="relative">
          <button
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-zinc-900 transition-colors"
          >
            {user?.avatar ? (
              <img
                src={user.avatar}
                alt={user.fullname}
                className="w-8 h-8 rounded-full object-cover border border-zinc-850"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-green-500/10 text-primary border border-green-500/20 flex items-center justify-center font-bold text-sm">
                {user?.fullname ? user.fullname.charAt(0).toUpperCase() : 'U'}
              </div>
            )}
            <div className="hidden lg:block text-left">
              <p className="text-sm font-semibold text-white leading-tight">
                {user?.fullname || 'FinTrack User'}
              </p>
              <p className="text-xs text-gray-400 font-medium">{user?.email || ''}</p>
            </div>
          </button>

          {/* User profile dropdown list */}
          {dropdownOpen && (
            <>
              {/* Overlay backdrop to close dropdown */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-2 w-48 bg-zinc-950 border border-zinc-850 rounded-lg shadow-2xl py-1 z-20 animate-fade-in">
                <div className="px-4 py-2 border-b border-zinc-850 lg:hidden">
                  <p className="text-sm font-semibold text-white">{user?.fullname}</p>
                  <p className="text-xs text-gray-400">{user?.email}</p>
                </div>
                <a
                  href="/profile"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-300 hover:bg-zinc-900 transition-colors"
                >
                  <UserIcon size={16} />
                  <span>My Profile</span>
                </a>
                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    logout();
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-400 hover:bg-red-950/20 text-left transition-colors border-t border-zinc-850"
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;
