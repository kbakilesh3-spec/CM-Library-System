import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { NotificationPopover } from './NotificationPopover';
import { Menu, Moon, Sun, LogOut, ShieldCheck, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface TopNavbarProps {
  onMenuClick: () => void;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({ onMenuClick }) => {
  const { user, logout, isMember } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 px-4 sm:px-6 backdrop-blur-md">
      {/* Left section: Hamburger for mobile */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onMenuClick}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden sm:block">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {isMember ? 'Student & Faculty Portal' : 'Library Administration Terminal'}
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Automated Circulation • Real-time Inventory • Fine Calculation
          </p>
        </div>
      </div>

      {/* Right section: Theme toggle, Notifications, Profile and Logout */}
      <div className="flex items-center space-x-2 sm:space-x-3">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400 hover:text-slate-700 transition-colors"
          title="Toggle Theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications Popover */}
        <NotificationPopover />

        {/* User Info / Profile Link */}
        <div
          onClick={() => isMember && navigate('/member/profile')}
          className="flex items-center space-x-2 pl-2 border-l border-slate-200 dark:border-slate-800 cursor-pointer"
        >
          <div className="h-8 w-8 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center font-bold text-xs">
            {user?.firstName?.charAt(0) || <User className="w-4 h-4" />}
          </div>
          <div className="hidden md:block text-left text-xs">
            <p className="font-semibold text-slate-900 dark:text-slate-100">{user?.firstName} {user?.lastName}</p>
            <p className="text-[10px] text-slate-400 capitalize">{user?.role?.toLowerCase().replace('_', ' ')}</p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="rounded-xl p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
};
