import React from 'react';
import { Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  Newspaper, 
  Dumbbell,
  Utensils,
  UserPlus,
  X,
  ChevronLeft,
  BookOpen,
  MessageSquare,
  Settings
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'User Management', href: '/users', icon: Users },
  { name: 'Course Management', href: '/courses', icon: BookOpen },
  { name: 'Events Management', href: '/events', icon: Calendar },
  { name: 'News Management', href: '/news', icon: Newspaper },
  { name: 'Workout Plans', href: '/workout-plans', icon: Dumbbell },
  { name: 'Diet Plans', href: '/diet-plans', icon: Utensils },
  { name: 'Coach Requests', href: '/coach-requests', icon: UserPlus },
  { name: 'Messages', href: '/messages', icon: MessageSquare },
  { name: 'Settings', href: '/settings', icon: Settings },
];

const Sidebar = ({ isOpen, isCollapsed, onClose, onToggleCollapse, currentPath }) => {
  return (
    <>
      {/* Desktop sidebar */}
      <div className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 ${
        isCollapsed ? 'lg:w-16' : 'lg:w-64'
      }`}>
        <SidebarContent 
          currentPath={currentPath} 
          isCollapsed={isCollapsed}
          onToggleCollapse={onToggleCollapse}
        />
      </div>

      {/* Mobile sidebar */}
      <div className={`lg:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transform transition-transform duration-200 ease-in-out ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-2">
            <Dumbbell className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold gradient-text">GymAdmin</span>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:text-gray-500 dark:hover:text-gray-300 dark:hover:bg-gray-700 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <SidebarContent currentPath={currentPath} onItemClick={onClose} />
      </div>
    </>
  );
};

const SidebarContent = ({ currentPath, onItemClick, isCollapsed, onToggleCollapse }) => {
  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`hidden lg:flex items-center p-6 border-b border-gray-200 dark:border-gray-700 transition-all duration-300 ${
        isCollapsed ? 'justify-center' : 'space-x-2'
      }`}>
        <Dumbbell className="h-8 w-8 text-primary flex-shrink-0" />
        {!isCollapsed && (
          <span className="text-xl font-bold gradient-text">GymAdmin</span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigation.map((item) => {
          const isActive = currentPath === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              onClick={onItemClick}
              className={`nav-item ${isActive ? 'nav-item-active' : ''} ${
                isCollapsed ? 'justify-center px-3' : ''
              } group relative`}
              title={isCollapsed ? item.name : undefined}
            >
              <item.icon className="h-5 w-5 flex-shrink-0" />
              {!isCollapsed && (
                <div className="flex items-center justify-between w-full ml-3">
                  <span className="font-medium">{item.name}</span>
                  {item.badge && (
                    <span className="text-xs bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 px-2 py-1 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </div>
              )}
              
              {/* Tooltip for collapsed state */}
              {isCollapsed && (
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 dark:bg-gray-700 text-white text-sm rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                  {item.name} {item.badge && `(${item.badge})`}
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        {!isCollapsed && (
          <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
            <p>Gym Management System</p>
            <p className="mt-1">v1.0.0</p>
          </div>
        )}
        
        {/* Collapse toggle button for desktop */}
        <div className="hidden lg:block mt-2">
          <button
            onClick={onToggleCollapse}
            className="w-full p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:text-gray-500 dark:hover:text-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors flex items-center justify-center"
            title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            <ChevronLeft className={`w-4 h-4 transform transition-transform duration-200 ${isCollapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
