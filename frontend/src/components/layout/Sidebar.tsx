import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Repeat,
  History,
  BookOpen,
  Copy,
  Users,
  BookmarkCheck,
  CircleDollarSign,
  ShoppingCart,
  Truck,
  ClipboardCheck,
  Layers,
  BarChart3,
  Settings,
  Calendar,
  ShieldAlert,
  UserCheck,
  Library,
  BookMarked,
  CreditCard,
  User,
  X
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const { user, isMember, isAdmin, isStaff } = useAuth();

  const staffNavItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Circulation Desk', path: '/circulation', icon: Repeat },
    { label: 'Loan Transactions', path: '/transactions', icon: History },
    { label: 'Book Catalog', path: '/books', icon: BookOpen },
    { label: 'Physical Copies', path: '/book-copies', icon: Copy },
    { label: 'Member Directory', path: '/members', icon: Users },
    { label: 'Reservations Queue', path: '/reservations', icon: BookmarkCheck },
    { label: 'Fines & Payments', path: '/fines', icon: CircleDollarSign },
    { label: 'Acquisitions & POs', path: '/acquisitions', icon: ShoppingCart },
    { label: 'Suppliers', path: '/suppliers', icon: Truck },
    { label: 'Stock Verification', path: '/inventory', icon: ClipboardCheck },
    { label: 'Shelf & Rack Map', path: '/shelves', icon: Layers },
    { label: 'Reports & Export', path: '/reports', icon: BarChart3 },
  ];

  const adminNavItems = [
    { label: 'System Users', path: '/users', icon: UserCheck },
    { label: 'Fine & Rule Engine', path: '/settings', icon: Settings },
    { label: 'Holiday Calendar', path: '/holidays', icon: Calendar },
    { label: 'Audit Logs', path: '/audit-logs', icon: ShieldAlert },
  ];

  const memberNavItems = [
    { label: 'My Dashboard', path: '/member/dashboard', icon: LayoutDashboard },
    { label: 'Browse Catalog', path: '/member/catalog', icon: BookOpen },
    { label: 'My Borrowed Books', path: '/member/my-loans', icon: BookMarked },
    { label: 'My Reservations', path: '/member/my-reservations', icon: BookmarkCheck },
    { label: 'My Fines', path: '/member/my-fines', icon: CircleDollarSign },
    { label: 'Digital Library Card', path: '/member/my-card', icon: CreditCard },
    { label: 'My Profile', path: '/member/profile', icon: User },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed top-0 left-0 z-40 h-screen w-64 transform bg-slate-900 text-slate-300 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 flex flex-col border-r border-slate-800 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="rounded-xl bg-emerald-600 p-2 text-white shadow-md">
              <Library className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold text-white tracking-tight">CM LIBRARY</span>
              <span className="block text-[10px] uppercase font-semibold text-emerald-400 tracking-wider">Enterprise LMS</span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
          {/* Member Links */}
          {isMember && (
            <div>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Member Portal</p>
              <div className="space-y-1">
                {memberNavItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-md font-bold'
                          : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          )}

          {/* Staff Links */}
          {isStaff && (
            <div>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Management & Circulation</p>
              <div className="space-y-1">
                {staffNavItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-md font-bold'
                          : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          )}

          {/* Super Admin Links */}
          {isAdmin && (
            <div>
              <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">Administration & Rules</p>
              <div className="space-y-1">
                {adminNavItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center space-x-3 rounded-xl px-3 py-2 text-xs font-semibold transition-all ${
                        isActive
                          ? 'bg-emerald-600 text-white shadow-md font-bold'
                          : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                      }`
                    }
                  >
                    <item.icon className="w-4 h-4 flex-shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Role Badge in Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-xs text-emerald-400 border border-slate-700">
              {user?.firstName?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">{user?.firstName} {user?.lastName}</p>
              <span className="inline-block px-1.5 py-0.5 text-[9px] font-bold uppercase rounded bg-slate-800 text-emerald-400 tracking-wider">
                {user?.role?.replace('_', ' ')}
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
