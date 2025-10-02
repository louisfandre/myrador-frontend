import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Plus, 
  FolderOpen, 
  Building2, 
  FileText, 
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  Edit
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { apiService } from '../services/api';
import { Folder, Fund } from '../types';
import CreateFolderModal from '../components/Folders/CreateFolderModal';
import CreateFundModal from '../components/Funds/CreateFundModal';

const Dashboard: React.FC = () => {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [showCreateFundModal, setShowCreateFundModal] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [foldersData, fundsData] = await Promise.all([
        apiService.getFolders(),
        apiService.getFunds()
      ]);
      setFolders(Array.isArray(foldersData) ? foldersData : []);
      setFunds(Array.isArray(fundsData) ? fundsData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setFolders([]);
      setFunds([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFolderSuccess = () => {
    fetchData();
  };

  const handleCreateFundSuccess = () => {
    fetchData();
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'active': 'badge-active',
      'closed': 'badge-closed',
      'on_hold': 'badge-pending',
      'rejected': 'badge-rejected'
    };
    return colors[status] || 'badge-closed';
  };

  const getStatusLabel = (status: string) => {
    const labels: { [key: string]: string } = {
      'active': 'Actif',
      'closed': 'Fermé',
      'on_hold': 'En attente',
      'rejected': 'Rejeté'
    };
    return labels[status] || status;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const stats = [
    {
      title: 'Fonds',
      value: (funds || []).length,
      change: '+12%',
      changeType: 'positive' as const,
      icon: Building2,
      gradient: 'from-blue-500 to-purple-600',
      description: 'Fonds actifs'
    },
    {
      title: 'Dossiers',
      value: (folders || []).length,
      change: '+8%',
      changeType: 'positive' as const,
      icon: FolderOpen,
      gradient: 'from-emerald-500 to-teal-600',
      description: 'Dossiers en cours'
    },
    {
      title: 'Documents',
      value: 0,
      change: '+24%',
      changeType: 'positive' as const,
      icon: FileText,
      gradient: 'from-orange-500 to-red-600',
      description: 'Documents analysés'
    },
    {
      title: 'Analyses',
      value: 0,
      change: '+16%',
      changeType: 'positive' as const,
      icon: BarChart3,
      gradient: 'from-pink-500 to-rose-600',
      description: 'Analyses complétées'
    }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <h1 className="text-4xl font-bold mb-2">Bienvenue sur Myrador</h1>
          <p className="text-xl text-blue-100 mb-6">
            Gérez vos investissements avec intelligence et simplicité
          </p>
          <Button 
            size="lg" 
            onClick={() => setShowCreateFolderModal(true)}
            className="bg-white text-blue-600 hover:bg-blue-50 font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nouveau dossier
          </Button>
        </div>
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full"></div>
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-white/5 rounded-full"></div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title} className="card-modern group hover:shadow-2xl transition-all duration-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${stat.gradient} rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex items-center space-x-1">
                    {stat.changeType === 'positive' ? (
                      <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                    ) : (
                      <ArrowDownRight className="h-4 w-4 text-red-500" />
                    )}
                    <span className={`text-sm font-semibold ${
                      stat.changeType === 'positive' ? 'text-emerald-600' : 'text-red-600'
                    }`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
                <div>
                  <h3 className="text-3xl font-bold text-slate-800 mb-1">{stat.value}</h3>
                  <p className="text-slate-600 font-medium">{stat.title}</p>
                  <p className="text-sm text-slate-500 mt-1">{stat.description}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Folders */}
        <Card className="card-modern">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-slate-800 flex items-center">
                <FolderOpen className="h-5 w-5 mr-2 text-emerald-500" />
                Dossiers récents
              </CardTitle>
              <Link to="/folders">
                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                  Voir tout
                  <ArrowUpRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {(folders || []).slice(0, 3).map((folder) => (
              <div key={folder.id} className="flex items-center space-x-4 p-4 bg-slate-50/50 rounded-xl hover:bg-slate-100/50 transition-all duration-300 group">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300">
                  <FolderOpen className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-slate-800 truncate">{folder.name}</h4>
                  <p className="text-sm text-slate-500 truncate">{folder.company_name || 'Sans entreprise'}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge className={`badge-modern ${getStatusColor(folder.status)}`}>
                      {getStatusLabel(folder.status)}
                    </Badge>
                    <span className="text-xs text-slate-400">{formatDate(folder.created_at)}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-blue-100">
                    <Eye className="h-4 w-4 text-blue-600" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 hover:bg-emerald-100">
                    <Edit className="h-4 w-4 text-emerald-600" />
                  </Button>
                </div>
              </div>
            ))}
            {(folders || []).length === 0 && (
              <div className="text-center py-8">
                <FolderOpen className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <p className="text-slate-500 mb-4">Aucun dossier récent</p>
                <Button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Créer un dossier
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Analyses */}
        <Card className="card-modern">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold text-slate-800 flex items-center">
                <BarChart3 className="h-5 w-5 mr-2 text-pink-500" />
                Analyses récentes
              </CardTitle>
              <Link to="/analyses">
                <Button variant="ghost" size="sm" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50">
                  Voir tout
                  <ArrowUpRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <BarChart3 className="h-12 w-12 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 mb-4">Aucune analyse récente</p>
              <p className="text-sm text-slate-400">
                Les analyses apparaîtront ici une fois créées
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card className="card-modern">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-slate-800">Actions rapides</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              onClick={() => setShowCreateFolderModal(true)}
              className="h-16 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3"
            >
              <Plus className="h-6 w-6" />
              <span className="font-semibold">Nouveau dossier</span>
            </Button>
            
            <Button 
              onClick={() => setShowCreateFundModal(true)}
              className="h-16 bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center space-x-3"
            >
              <Building2 className="h-6 w-6" />
              <span className="font-semibold">Nouveau fonds</span>
            </Button>
            
            <Button 
              asChild 
              className="h-16 bg-gradient-to-r from-orange-600 to-red-600 text-white hover:from-orange-700 hover:to-red-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Link to="/documents/upload" className="flex items-center justify-center space-x-3">
                <FileText className="h-6 w-6" />
                <span className="font-semibold">Importer documents</span>
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Modals */}
      <CreateFolderModal
        isOpen={showCreateFolderModal}
        onClose={() => setShowCreateFolderModal(false)}
        onSuccess={handleCreateFolderSuccess}
      />
      
      <CreateFundModal
        isOpen={showCreateFundModal}
        onClose={() => setShowCreateFundModal(false)}
        onSuccess={handleCreateFundSuccess}
      />
    </div>
  );
};

export default Dashboard;