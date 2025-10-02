import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FolderOpen, 
  Building2, 
  FileText, 
  BarChart3, 
  Settings, 
  LogOut,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const menuItems = [
    {
      icon: LayoutDashboard,
      label: 'Dashboard',
      path: '/',
      gradient: 'from-blue-500 to-purple-600'
    },
    {
      icon: Building2,
      label: 'Fonds',
      path: '/funds',
      gradient: 'from-orange-500 to-red-600'
    },
    {
      icon: FolderOpen,
      label: 'Dossiers',
      path: '/folders',
      gradient: 'from-emerald-500 to-teal-600'
    },
    {
      icon: FileText,
      label: 'Documents',
      path: '/documents',
      gradient: 'from-indigo-500 to-blue-600'
    },
    {
      icon: BarChart3,
      label: 'Analyses',
      path: '/analyses',
      gradient: 'from-pink-500 to-rose-600'
    },
    {
      icon: Settings,
      label: 'Paramètres',
      path: '/settings',
      gradient: 'from-gray-500 to-slate-600'
    }
  ];

  return (
    <div className={cn(
      "fixed left-0 top-0 h-full bg-white/95 backdrop-blur-xl border-r border-slate-200/50 shadow-xl transition-all duration-300 z-50",
      isCollapsed ? "w-16" : "w-64"
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200/50">
        {!isCollapsed && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">M</span>
            </div>
            <div>
              <h1 className="font-bold text-lg text-slate-800">Myrador</h1>
              <p className="text-xs text-slate-500">Investment Platform</p>
            </div>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="hover:bg-slate-100 rounded-xl"
        >
          {isCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </Button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center space-x-3 px-3 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
                isActive 
                  ? "bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200/50 shadow-sm" 
                  : "hover:bg-slate-50 hover:shadow-sm"
              )}
            >
              <div className={cn(
                "w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-300",
                isActive 
                  ? `bg-gradient-to-br ${item.gradient} text-white shadow-lg` 
                  : "bg-slate-100 text-slate-600 group-hover:bg-slate-200"
              )}>
                <Icon className="h-4 w-4" />
              </div>
              {!isCollapsed && (
                <span className={cn(
                  "font-medium transition-all duration-300",
                  isActive ? "text-slate-800" : "text-slate-600 group-hover:text-slate-800"
                )}>
                  {item.label}
                </span>
              )}
              {isActive && !isCollapsed && (
                <div className="absolute right-2 w-1 h-6 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User section */}
      <div className="p-4 border-t border-slate-200/50">
        <div className={cn(
          "flex items-center space-x-3 p-3 rounded-xl bg-slate-50/50 hover:bg-slate-100/50 transition-all duration-300 cursor-pointer group",
          isCollapsed ? "justify-center" : ""
        )}>
          <div className="w-8 h-8 bg-gradient-to-br from-slate-600 to-slate-800 rounded-lg flex items-center justify-center">
            <span className="text-white font-semibold text-sm">U</span>
          </div>
          {!isCollapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-800 truncate">
                {user?.first_name} {user?.last_name}
              </p>
              <p className="text-xs text-slate-500 truncate">{user?.email}</p>
            </div>
          )}
        </div>
        
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className={cn(
            "w-full mt-2 text-slate-600 hover:text-red-600 hover:bg-red-50 transition-all duration-300",
            isCollapsed ? "px-2" : "justify-start"
          )}
        >
          <LogOut className="h-4 w-4 mr-2" />
          {!isCollapsed && "Déconnexion"}
        </Button>
      </div>
    </div>
  );
};

export default Sidebar;