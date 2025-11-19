import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home, 
  Book, 
  Users, 
  Settings,
  Library,
  DollarSign  // Ye add karo
} from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();

  const menuItems = [
    { path: '/dashboard', icon: Home, label: 'Dashboard' },
    { path: '/books', icon: Book, label: 'Books' },
    { path: '/users', icon: Users, label: 'Users' },
    { path: '/fines', icon: DollarSign, label: 'Fines' }, // Yahan DollarSign use hoga
  ];

  return (
    <div className="bg-blue-800 text-white w-64 space-y-6 py-7 px-2 absolute inset-y-0 left-0 transform -translate-x-full md:relative md:translate-x-0 transition duration-200 ease-in-out">
      
      {/* Logo */}
      <Link to="/" className="flex items-center space-x-2 px-4">
        <Library className="h-8 w-8" />
        <span className="text-2xl font-bold">LibManager</span>
      </Link>

      {/* Navigation */}
      <nav>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-2 py-3 px-4 rounded-lg transition-colors ${
                isActive 
                  ? 'bg-blue-700 text-white' 
                  : 'text-blue-100 hover:bg-blue-700'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Settings */}
      <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-blue-700">
        <Link
          to="/settings"
          className="flex items-center space-x-2 py-3 px-4 rounded-lg text-blue-100 hover:bg-blue-700 transition-colors"
        >
          <Settings className="h-5 w-5" />
          <span>Settings</span>
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;