import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Plus, 
  Edit, 
  Trash2, 
  Eye,
  Folder,
  DollarSign,
  Calendar
} from 'lucide-react';
import { apiService } from '../services/api';
import { Fund } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import CreateFundModal from '../components/Funds/CreateFundModal';

const Funds: React.FC = () => {
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState<{ id: number; name: string } | null>(null);

  useEffect(() => {
    fetchFunds();
  }, []);

  const fetchFunds = async () => {
    try {
      const data = await apiService.getFunds();
      setFunds(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching funds:', error);
      setFunds([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSuccess = () => {
    fetchFunds();
  };

  const handleDelete = async () => {
    if (!showDeleteModal) return;
    
    try {
      await apiService.deleteFund(showDeleteModal.id);
      setFunds((funds || []).filter(fund => fund.id !== showDeleteModal!.id));
      setShowDeleteModal(null);
    } catch (error) {
      console.error('Error deleting fund:', error);
    }
  };

  const formatCurrency = (amount: number | string | undefined, currency: string) => {
    if (!amount) return 'Non spécifié';
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    if (isNaN(numAmount)) return 'Non spécifié';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: currency,
    }).format(numAmount);
  };

  const calculateTotalSize = () => {
    return (funds || []).reduce((sum, fund) => {
      const amount = fund.target_size;
      if (!amount) return sum;
      const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
      return sum + (isNaN(numAmount) ? 0 : numAmount);
    }, 0);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Fonds</h1>
          <p className="text-slate-600">Gérez vos fonds d'investissement</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button 
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nouveau fonds
          </Button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="card-modern">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Total des fonds</p>
                <p className="text-2xl font-bold text-slate-800">{funds.length}</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <Building2 className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-modern">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Taille totale</p>
                <p className="text-2xl font-bold text-slate-800">
                  {new Intl.NumberFormat('fr-FR', {
                    style: 'currency',
                    currency: 'EUR',
                  }).format(calculateTotalSize())}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-modern">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-600">Dossiers actifs</p>
                <p className="text-2xl font-bold text-slate-800">
                  {(funds || []).reduce((sum, fund) => sum + (fund.folder_count || 0), 0)}
                </p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl flex items-center justify-center">
                <Folder className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Funds Grid */}
      {funds.length === 0 ? (
        <Card className="card-modern">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center mb-6">
              <Building2 className="h-10 w-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Aucun fonds trouvé</h3>
            <p className="text-slate-500 mb-8 text-center max-w-md">
              Commencez par créer votre premier fonds d'investissement.
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="h-5 w-5 mr-2" />
              Créer un fonds
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(funds || []).map((fund) => (
            <Card key={fund.id} className="card-modern group hover:shadow-2xl transition-all duration-500">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center min-w-0 flex-1">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                      <Building2 className="h-6 w-6 text-white" />
                    </div>
                    <div className="ml-4 min-w-0 flex-1">
                      <h3 className="font-semibold text-slate-800 text-lg leading-tight mb-1 break-words">
                        {fund.name}
                      </h3>
                      {fund.fund_type && (
                        <Badge className={`badge-modern ${getFundTypeColor(fund.fund_type)}`}>
                          {fund.fund_type}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex-shrink-0">
                    <Button asChild size="icon" variant="ghost" className="h-8 w-8 hover:bg-blue-100">
                      <Link to={`/funds/${fund.id}`}>
                        <Eye className="h-4 w-4 text-blue-600" />
                      </Link>
                    </Button>
                    <Button asChild size="icon" variant="ghost" className="h-8 w-8 hover:bg-emerald-100">
                      <Link to={`/funds/${fund.id}/edit`}>
                        <Edit className="h-4 w-4 text-emerald-600" />
                      </Link>
                    </Button>
                    <Button
                      onClick={() => setShowDeleteModal({ id: fund.id, name: fund.name })}
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 hover:bg-red-100"
                    >
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-4">
                  {fund.description && (
                    <p className="text-sm text-slate-600 line-clamp-2 break-words">
                      {fund.description}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center text-xs text-slate-500">
                        <DollarSign className="h-3 w-3 mr-1" />
                        Taille cible
                      </div>
                      <p className="font-semibold text-slate-800 text-sm">
                        {formatCurrency(fund.target_size, fund.currency)}
                      </p>
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center text-xs text-slate-500">
                        <Calendar className="h-3 w-3 mr-1" />
                        Année
                      </div>
                      <p className="font-semibold text-slate-800 text-sm">
                        {fund.vintage_year || 'Non spécifiée'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                    <div className="flex items-center text-sm text-slate-500">
                      <Folder className="h-4 w-4 mr-2" />
                      <span>{fund.folder_count || 0} dossiers</span>
                    </div>
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-2 py-1 h-auto"
                    >
                      <Link to={`/funds/${fund.id}/folders`}>
                        Voir les dossiers
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <Dialog open={!!showDeleteModal} onOpenChange={() => setShowDeleteModal(null)}>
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
                  <p className="font-semibold text-slate-800">{showDeleteModal.name}</p>
                  <p className="text-sm text-slate-500">Cette action est irréversible</p>
                </div>
              </div>
              <p className="text-slate-600">
                Êtes-vous sûr de vouloir supprimer ce fonds ? Tous les dossiers associés seront également supprimés.
              </p>
              <div className="flex justify-end space-x-3">
                <Button
                  onClick={() => setShowDeleteModal(null)}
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
      )}

      {/* Create Fund Modal */}
      <CreateFundModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleCreateSuccess}
      />
    </div>
  );
};

export default Funds;