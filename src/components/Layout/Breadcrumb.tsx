import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home, FolderOpen, FileText, Brain, Settings } from 'lucide-react';

interface BreadcrumbItem {
  label: string;
  path: string;
  icon?: React.ReactNode;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  const location = useLocation();

  const getIcon = (path: string) => {
    if (path.includes('/folders/') && path.includes('/agents')) return <Brain className="h-4 w-4" />;
    if (path.includes('/folders/') && path.includes('/documents')) return <FileText className="h-4 w-4" />;
    if (path.includes('/folders/')) return <FolderOpen className="h-4 w-4" />;
    if (path === '/') return <Home className="h-4 w-4" />;
    return <Settings className="h-4 w-4" />;
  };

  return (
    <nav className="flex items-center space-x-1 text-sm text-gray-500 mb-4">
      {items.map((item, index) => (
        <React.Fragment key={item.path}>
          {index > 0 && <ChevronRight className="h-4 w-4" />}
          <Link
            to={item.path}
            className={`flex items-center space-x-1 hover:text-gray-700 transition-colors ${
              location.pathname === item.path ? 'text-blue-600 font-medium' : ''
            }`}
          >
            {item.icon || getIcon(item.path)}
            <span>{item.label}</span>
          </Link>
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumb;
