import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/fintracklogo.png';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  Tags,
  PiggyBank,
  Target,
  Receipt,
  CalendarDays,
  User,
  LogOut,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose }) => {
  const { logout } = useAuth();

  const menuItems = [
    { name: 'Daily (Home)', path: '/daily', icon: LayoutDashboard },
    { name: 'Piggy Bank', path: '/alkansya', icon: PiggyBank },
    { name: 'Utang Tracker', path: '/utang', icon: ArrowLeftRight },
    { name: 'Transactions', path: '/transactions', icon: Receipt },
    { name: 'Analytics', path: '/dashboard', icon: Target },
    { name: 'Accounts', path: '/accounts', icon: Wallet },
    { name: 'Categories', path: '/categories', icon: Tags },
    { name: 'Budgets', path: '/budgets', icon: PiggyBank },
    { name: 'Savings Goals', path: '/goals', icon: Target },
    { name: 'Bills', path: '/bills', icon: Receipt },
    { name: 'Subscriptions', path: '/subscriptions', icon: CalendarDays },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
      isActive
        ? 'bg-primary text-bg-dark font-bold shadow-neon'
        : 'text-gray-400 hover:bg-zinc-900 hover:text-white'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-bg-card border-r border-zinc-900 w-[250px]">
      {/* Header */}
      <div className="flex items-center justify-between px-6 h-[70px] border-b border-zinc-900">
        <div className="flex items-center gap-2">
          <img src={logo} alt="FinTrack AI Logo" className="h-8 w-auto object-contain" />
          <span className="font-bold text-xl tracking-tight text-white">
            FinTrack <span className="text-primary">AI</span>
          </span>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="md:hidden p-1.5 rounded-lg text-gray-500 hover:bg-zinc-800"
          >
            <X size={18} />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            onClick={onClose} // close drawer on mobile navigation
            className={linkClass}
          >
            <item.icon size={18} />
            <span>{item.name}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-zinc-900">
        <button
          onClick={logout}
          className="flex items-center gap-3 w-full px-4 py-3 text-sm font-medium text-red-400 rounded-lg hover:bg-red-950/20 transition-all"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar (Permanent) */}
      <aside className="hidden md:block fixed inset-y-0 left-0 z-20 w-[250px] h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Overlay) */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 z-40 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
            onClick={onClose}
          />
          {/* Drawer Element */}
          <aside className="relative z-50 flex flex-col h-full animate-slide-right">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};

export default Sidebar;
