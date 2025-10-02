import React, { useState } from 'react';
import { Search, Bell, User, Menu, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Badge } from '../ui/badge';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onMenuClick?: () => void;
  showSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  actions?: React.ReactNode;
}

const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onMenuClick,
  showSearch = false,
  searchValue = '',
  onSearchChange,
  actions
}) => {
  const [notifications] = useState(3); // Mock notification count

  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
      <div className="flex items-center justify-between px-6 py-4">
        {/* Left side */}
        <div className="flex items-center space-x-4">
          {onMenuClick && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onMenuClick}
              className="lg:hidden hover:bg-slate-100 rounded-xl"
            >
              <Menu className="h-5 w-5" />
            </Button>
          )}
          
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-bold text-slate-800 truncate">{title}</h1>
            {subtitle && (
              <p className="text-sm text-slate-500 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Center - Search */}
        {showSearch && (
          <div className="flex-1 max-w-md mx-8">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
              <Input
                type="text"
                placeholder="Rechercher..."
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
                className="pl-10 pr-4 py-2 bg-slate-50/50 border-slate-200/50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
              />
            </div>
          </div>
        )}

        {/* Right side */}
        <div className="flex items-center space-x-3">
          {/* Notifications */}
          <Button
            variant="ghost"
            size="icon"
            className="relative hover:bg-slate-100 rounded-xl"
          >
            <Bell className="h-5 w-5 text-slate-600" />
            {notifications > 0 && (
              <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500 text-white border-0">
                {notifications}
              </Badge>
            )}
          </Button>

          {/* User menu */}
          <Button
            variant="ghost"
            size="icon"
            className="hover:bg-slate-100 rounded-xl"
            onClick={() => {
              localStorage.removeItem('access_token');
              window.location.href = '/login';
            }}
            title="Déconnexion (debug)"
          >
            <User className="h-5 w-5 text-slate-600" />
          </Button>

          {/* Custom actions */}
          {actions}
        </div>
      </div>
    </header>
  );
};

export default Header;