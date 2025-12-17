import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Wallet, ShoppingCart, Home, Users, FolderKanban, MessageCircle, LogOut, Settings, CalendarDays, Dices } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Sidebar = () => {
  const location = useLocation();
  const { logout } = useApp();

  // Use absolute paths for the App section
  const navItems = [
    { name: 'داشبورد', icon: LayoutDashboard, path: '/app' },
    { name: 'تقویم', icon: CalendarDays, path: '/app/calendar' },
    { name: 'مدیریت مالی', icon: Wallet, path: '/app/finance' },
    { name: 'پروژه‌ها و کارها', icon: FolderKanban, path: '/app/tasks' },
    { name: 'لیست خرید', icon: ShoppingCart, path: '/app/shopping' },
    { name: 'بازی تاس', icon: Dices, path: '/app/dice-game' },
    { name: 'گفتگوی خانواده', icon: MessageCircle, path: '/app/chat' },
  ];

  const isActivePath = (path: string) => {
      if (path === '/app' && location.pathname === '/app') return true;
      if (path !== '/app' && location.pathname.startsWith(path)) return true;
      return false;
  };

  return (
    <aside className="w-20 lg:w-64 bg-white border-l border-gray-200 flex-shrink-0 min-h-screen flex flex-col transition-all duration-300">
      <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-gray-200">
        <Home className="text-indigo-600 w-8 h-8" />
        <span className="hidden lg:block mr-3 font-bold text-xl text-gray-800">همگام</span>
      </div>

      <div className="flex-1 py-6 flex flex-col justify-between px-2 lg:px-4">
        <nav className="space-y-2">
            {navItems.map((item) => {
            const active = isActivePath(item.path);
            return (
                <Link
                key={item.path}
                to={item.path}
                className={`flex items-center px-2 lg:px-4 py-3 rounded-lg transition-colors group ${
                    active 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
                >
                <item.icon className={`w-6 h-6 ${active ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                <span className="hidden lg:block mr-3 font-medium">{item.name}</span>
                </Link>
            );
            })}
        </nav>

        <div className="space-y-2">
            <Link to="/app/members" className={`flex items-center px-2 lg:px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 group ${location.pathname.startsWith('/app/members') ? 'bg-indigo-50 text-indigo-700' : ''}`}>
                <Users className={`w-6 h-6 ${location.pathname.startsWith('/app/members') ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                <span className="hidden lg:block mr-3 font-medium">مدیریت اعضا</span>
            </Link>
            
             <Link to="/app/settings" className={`flex items-center px-2 lg:px-4 py-3 rounded-lg text-gray-600 hover:bg-gray-50 hover:text-gray-900 group ${location.pathname.startsWith('/app/settings') ? 'bg-indigo-50 text-indigo-700' : ''}`}>
                <Settings className={`w-6 h-6 ${location.pathname.startsWith('/app/settings') ? 'text-indigo-600' : 'text-gray-400 group-hover:text-gray-600'}`} />
                <span className="hidden lg:block mr-3 font-medium">تنظیمات</span>
            </Link>

            <button 
                onClick={logout}
                className="w-full flex items-center px-2 lg:px-4 py-3 rounded-lg text-red-500 hover:bg-red-50 hover:text-red-700 transition-colors group"
            >
                <LogOut className="w-6 h-6" />
                <span className="hidden lg:block mr-3 font-medium">خروج از حساب</span>
            </button>
        </div>
      </div>
    </aside>
  );
};