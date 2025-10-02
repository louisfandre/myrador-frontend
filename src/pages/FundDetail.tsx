import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  Building2, 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Folder, 
  DollarSign, 
  Calendar, 
  Tag,
  Plus,
  Eye
} from 'lucide-react';
import { apiService } from '../services/api';
import { Fund, Folder as FolderType } from '../types';
import CreateFolderModal from '../components/Folders/CreateFolderModal';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

const FundDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [fund, setFund] = useState<Fund | null>(null);
  const [folders, setFolders] = useState<FolderType[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchData = async () => {
    try {
      const [fundData, foldersData] = await Promise.all([
        apiService.getFund(parseInt(id!)),
        apiService.getFolders(parseInt(id!))
      ]);
      setFund(fundData);
      setFolders(Array.isArray(foldersData) ? foldersData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
      setFolders([]);
      navigate('/funds');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!fund) return;
    
    try {
      await apiService.deleteFund(fund.id);
      navigate('/funds');
    } catch (error) {
      console.error('Error deleting fund:', error);
    }
  };

  const handleCreateFolderSuccess = () => {
    fetchData();
  };

  const formatCurrency = (amount: number | undefined, currency: string) => {
    if (!amount) return 'Non spécifié';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const getFundTypeColor = (fundType: string) => {
    const colors: { [key: string]: string } = {
      'Venture Capital': 'bg-blue-100 text-blue-800',
      'Private Equity': 'bg-purple-100 text-purple-800',
      'Growth': 'bg-emerald-100 text-emerald-800',
      'Seed': 'bg-amber-100 text-amber-800',
      'Series A': 'bg-orange-100 text-orange-800',
      'Series B': 'bg-red-100 text-red-800'
    };
    return colors[fundType] || 'bg-slate-100 text-slate-800';
  };

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'active': 'bg-green-100 text-green-800',
      'closed': 'bg-gray-100 text-gray-800',
      'on_hold': 'bg-yellow-100 text-yellow-800',
      'rejected': 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!fund) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-800 mb-4">Fonds non trouvé</h2>
          <Button onClick={() => navigate('/funds')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux fonds
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center space-x-4 mb-4">
            <Button
              onClick={() => navigate('/funds')}
              variant="ghost"
              className="p-2 hover:bg-slate-100 rounded-xl"
            >
              <ArrowLeft className="h-5 w-5 text-slate-600" />
            </Button>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
              <Building2 className="h-6 w-6 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-slate-800 mb-2">{fund.name}</h1>
          <div className="flex items-center space-x-3">
            {fund.fund_type && (
              <Badge className={`badge-modern ${getFundTypeColor(fund.fund_type)}`}>
                {fund.fund_type}
              </Badge>
            )}
            <span className="text-slate-600">
              Créé le {new Date(fund.created_at).toLocaleDateString('fr-FR')}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            asChild
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Link to={`/funds/${fund.id}/edit`}>
              <Edit className="h-4 w-4 mr-2" />
              Modifier
            </Link>
          </Button>
          <Button
            onClick={() => setShowDeleteModal(true)}
            variant="outline"
            className="px-6 py-3 rounded-xl border-red-200 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Supprimer
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Fund Information */}
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="text-xl font-semibold text-slate-800 flex items-center">
                <Building2 className="h-5 w-5 mr-2 text-blue-600" />
                Informations du fonds
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {fund.description && (
                <div>
                  <h4 className="font-medium text-slate-700 mb-2">Description</h4>
                  <p className="text-slate-600 leading-relaxed">{fund.description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-700 mb-2 flex items-center">
                      <DollarSign className="h-4 w-4 mr-2" />
                      Taille cible
                    </h4>
                    <p className="text-2xl font-bold text-slate-800">
                      {formatCurrency(fund.target_size, fund.currency)}
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-700 mb-2 flex items-center">
                      <Calendar className="h-4 w-4 mr-2" />
                      Année de vintage
                    </h4>
                    <p className="text-lg font-semibold text-slate-800">
                      {fund.vintage_year || 'Non spécifiée'}
                    </p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-slate-700 mb-2">Devise</h4>
                    <p className="text-lg font-semibold text-slate-800">{fund.currency}</p>
                  </div>
                  <div>
                    <h4 className="font-medium text-slate-700 mb-2">Dossiers</h4>
                    <p className="text-lg font-semibold text-slate-800">{fund.folder_count || 0}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Folders */}
          <Card className="card-modern">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-xl font-semibold text-slate-800 flex items-center">
                  <Folder className="h-5 w-5 mr-2 text-emerald-600" />
                  Dossiers associés
                </CardTitle>
                <Button
                  onClick={() => setShowCreateFolderModal(true)}
                  className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 px-4 py-2 rounded-xl"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Nouveau dossier
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {(folders || []).length === 0 ? (
                <div className="text-center py-8">
                  <Folder className="h-12 w-12 text-slate-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">Aucun dossier</h3>
                  <p className="text-slate-500 mb-4">Ce fonds n'a pas encore de dossiers associés.</p>
                  <Button
                    onClick={() => setShowCreateFolderModal(true)}
                    className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 px-6 py-3 rounded-xl"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Créer un dossier
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {(folders || []).map((folder) => (
                    <div
                      key={folder.id}
                      className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors"
                    >
                      <div className="flex items-center space-x-3 min-w-0 flex-1">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Folder className="h-5 w-5 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-slate-800 truncate">{folder.name}</h4>
                          {folder.company_name && (
                            <p className="text-sm text-slate-600 truncate">{folder.company_name}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-3 flex-shrink-0">
                        <Badge className={`badge-modern ${getStatusColor(folder.status)}`}>
                          {getStatusLabel(folder.status)}
                        </Badge>
                        <Button
                          asChild
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 hover:bg-blue-100"
                        >
                          <Link to={`/folders/${folder.id}`}>
                            <Eye className="h-4 w-4 text-blue-600" />
                          </Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-800 flex items-center">
                <Tag className="h-5 w-5 mr-2 text-orange-600" />
                Statistiques
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Total des dossiers</span>
                <span className="font-semibold text-slate-800">{(folders || []).length}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Dossiers actifs</span>
                <span className="font-semibold text-slate-800">
                  {(folders || []).filter(f => f.status === 'active').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">Dossiers fermés</span>
                <span className="font-semibold text-slate-800">
                  {(folders || []).filter(f => f.status === 'closed').length}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-600">En attente</span>
                <span className="font-semibold text-slate-800">
                  {(folders || []).filter(f => f.status === 'on_hold').length}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Fund Details */}
          <Card className="card-modern">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-800">Détails</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <span className="text-sm text-slate-600">ID du fonds</span>
                <p className="font-mono text-sm text-slate-800">#{fund.id}</p>
              </div>
              <div>
                <span className="text-sm text-slate-600">Créé le</span>
                <p className="text-sm text-slate-800">
                  {new Date(fund.created_at).toLocaleDateString('fr-FR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
              {fund.updated_at && (
                <div>
                  <span className="text-sm text-slate-600">Modifié le</span>
                  <p className="text-sm text-slate-800">
                    {new Date(fund.updated_at).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Modal */}
      <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-slate-800">Supprimer le fonds</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center">
                <Trash2 className="h-6 w-6 text-red-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">{fund.name}</p>
                <p className="text-sm text-slate-500">Cette action est irréversible</p>
              </div>
            </div>
            <p className="text-slate-600">
              Êtes-vous sûr de vouloir supprimer ce fonds ? Tous les dossiers associés seront également supprimés.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                onClick={() => setShowDeleteModal(false)}
                variant="outline"
                className="px-6 py-2 rounded-xl"
              >
                Annuler
              </Button>
              <Button
                onClick={handleDelete}
                className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-xl"
              >
                Supprimer
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Create Folder Modal */}
      <CreateFolderModal
        isOpen={showCreateFolderModal}
        onClose={() => setShowCreateFolderModal(false)}
        onSuccess={handleCreateFolderSuccess}
        fundId={fund?.id}
      />
    </div>
  );
};

export default FundDetail;
