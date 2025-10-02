import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FolderOpen, 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Search, 
  Filter, 
  Grid3X3, 
  List, 
  Kanban, 
  Settings, 
  Building2, 
  MapPin, 
  Tag, 
  Calendar,
  X,
  ChevronDown,
  MoreVertical,
  Save,
  RotateCcw,
  BarChart3
} from 'lucide-react';
import { apiService } from '../services/api';
import { Folder, FolderFilters, Fund, ViewPreference } from '../types';
import CreateFolderModal from '../components/Folders/CreateFolderModal';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Checkbox } from '../components/ui/checkbox';
import { SectorSelect } from '../components/ui/sector-select';
import { cn } from '../lib/utils';

type ViewType = 'grid' | 'table' | 'kanban';

const Folders: React.FC = () => {
  const [folders, setFolders] = useState<Folder[]>([]);
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const [folderAnalyses, setFolderAnalyses] = useState<{[key: number]: number}>({});
  const [viewType, setViewType] = useState<ViewType>('grid');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState<{ id: number; name: string } | null>(null);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  const [filters, setFilters] = useState<FolderFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy] = useState('created_at');
  const [sortOrder] = useState<'asc' | 'desc'>('desc');
  const [viewPreferences, setViewPreferences] = useState<ViewPreference[]>([]);
  const [showViewSettings, setShowViewSettings] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>([
    'name', 'company_name', 'status', 'sector', 'created_at', 'fund_name'
  ]);
  const [editingView, setEditingView] = useState<ViewPreference | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchData();
    loadViewPreferences();
  }, []);

  useEffect(() => {
    fetchFolders();
  }, [filters, searchTerm, sortBy, sortOrder]);

  const fetchData = async () => {
    try {
      await Promise.all([fetchFolders(), fetchFunds()]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFolders = async () => {
    try {
      const data = await apiService.getFolders();
      setFolders(Array.isArray(data) ? data : []);
      
      // Charger les analyses pour chaque dossier
      if (Array.isArray(data)) {
        const analysesPromises = data.map(async (folder) => {
          try {
            const analyses = await apiService.getAgentAnalyses(folder.id);
            return { folderId: folder.id, count: analyses?.length || 0 };
          } catch (error) {
            console.error(`Error fetching analyses for folder ${folder.id}:`, error);
            return { folderId: folder.id, count: 0 };
          }
        });
        
        const analysesResults = await Promise.all(analysesPromises);
        const analysesMap = analysesResults.reduce((acc, { folderId, count }) => {
          acc[folderId] = count;
          return acc;
        }, {} as {[key: number]: number});
        
        setFolderAnalyses(analysesMap);
      }
    } catch (error) {
      console.error('Error fetching folders:', error);
      setFolders([]);
    }
  };

  const fetchFunds = async () => {
    try {
      const data = await apiService.getFunds();
      setFunds(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching funds:', error);
      setFunds([]);
    }
  };

  const loadViewPreferences = () => {
    const saved = localStorage.getItem('folderViewPreferences');
    if (saved) {
      const preferences = JSON.parse(saved);
      setViewPreferences(preferences);
      const lastView = localStorage.getItem('lastFolderView');
      if (lastView) {
        const lastViewData = JSON.parse(lastView);
        setViewType(lastViewData.viewType || 'grid');
        setSelectedColumns(lastViewData.columns || ['name', 'company_name', 'status', 'sector', 'created_at', 'fund_name']);
        setFilters(lastViewData.filters || {});
      }
    }
  };

  const saveViewPreference = (preference: ViewPreference) => {
    const newPreferences = [...viewPreferences, preference];
    setViewPreferences(newPreferences);
    localStorage.setItem('folderViewPreferences', JSON.stringify(newPreferences));
  };

  const updateViewPreference = (updatedPreference: ViewPreference) => {
    const newPreferences = viewPreferences.map(p => 
      p.id === updatedPreference.id ? updatedPreference : p
    );
    setViewPreferences(newPreferences);
    localStorage.setItem('folderViewPreferences', JSON.stringify(newPreferences));
  };

  const deleteViewPreference = (preferenceId: string) => {
    const newPreferences = viewPreferences.filter(p => p.id !== preferenceId);
    setViewPreferences(newPreferences);
    localStorage.setItem('folderViewPreferences', JSON.stringify(newPreferences));
  };

  const saveCurrentView = () => {
    const currentView = { viewType, columns: selectedColumns, filters, sortBy, sortOrder };
    localStorage.setItem('lastFolderView', JSON.stringify(currentView));
  };

  useEffect(() => {
    saveCurrentView();
  }, [viewType, selectedColumns, filters, sortBy, sortOrder]);

  const availableColumns = [
    { key: 'name', label: 'Nom du dossier' },
    { key: 'company_name', label: 'Entreprise' },
    { key: 'status', label: 'Statut' },
    { key: 'sector', label: 'Secteur' },
    { key: 'created_at', label: 'Date de création' },
    { key: 'owner_name', label: 'Propriétaire' },
    { key: 'fund_name', label: 'Fonds' },
    { key: 'deal_stage', label: 'Étape du deal' },
    { key: 'target_investment', label: 'Montant cible' },
    { key: 'geography', label: 'Géographie' }
  ];

  const handleDelete = async () => {
    if (!showDeleteModal || deleteConfirmName !== showDeleteModal.name) {
      return;
    }
    try {
      await apiService.deleteFolder(showDeleteModal.id);
      setFolders((folders || []).filter(folder => folder.id !== showDeleteModal!.id));
      setShowDeleteModal(null);
      setDeleteConfirmName('');
    } catch (error) {
      console.error('Error deleting folder:', error);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = async (e: React.DragEvent, targetStage: string) => {
    e.preventDefault();
    try {
      const data = JSON.parse(e.dataTransfer.getData('text/plain'));
      const { folderId, currentStage } = data;
      if (currentStage === targetStage) return;

      await apiService.updateFolder(folderId, { deal_stage: targetStage });
      fetchFolders();
    } catch (error) {
      console.error('Error updating folder stage:', error);
    }
  };

  const handleCreateSuccess = () => {
    fetchFolders();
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

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      'active': 'badge-active',
      'closed': 'badge-closed',
      'on_hold': 'badge-pending',
      'rejected': 'badge-rejected'
    };
    return colors[status] || 'badge-closed';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR');
  };

  // Filter and sort folders
  const filteredFolders = React.useMemo(() => {
    let filteredData = (folders || []).filter(folder => {
      const matchesSearch = !searchTerm || 
        folder.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        folder.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        folder.sector?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    });

    if (filters.status && filters.status.length > 0) {
      filteredData = filteredData.filter(folder => filters.status!.includes(folder.status));
    }
    if (filters.sector && filters.sector.length > 0) {
      filteredData = filteredData.filter(folder => folder.sector && filters.sector!.includes(folder.sector));
    }
    if (filters.fund_id && filters.fund_id.length > 0) {
      filteredData = filteredData.filter(folder => filters.fund_id!.includes(folder.fund_id));
    }
    if (filters.deal_stage && filters.deal_stage.length > 0) {
      filteredData = filteredData.filter(folder => folder.deal_stage && filters.deal_stage!.includes(folder.deal_stage));
    }

    filteredData.sort((a, b) => {
      let aValue = a[sortBy as keyof Folder];
      let bValue = b[sortBy as keyof Folder];

      if (aValue === undefined && bValue === undefined) return 0;
      if (aValue === undefined) return 1;
      if (bValue === undefined) return -1;

      if (typeof aValue === 'string') aValue = aValue.toLowerCase();
      if (typeof bValue === 'string') bValue = bValue.toLowerCase();

      if (sortOrder === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    return filteredData;
  }, [folders, searchTerm, filters, sortBy, sortOrder]);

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
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Dossiers</h1>
          <p className="text-slate-600">Gérez vos dossiers d'investissement</p>
        </div>
        <div className="flex items-center space-x-3">
          <Button 
            onClick={() => setShowCreateModal(true)}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
          >
            <Plus className="h-5 w-5 mr-2" />
            Nouveau dossier
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 h-5 w-5" />
          <Input
            placeholder="Rechercher dans les dossiers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 pr-4 py-3 bg-white/80 backdrop-blur-sm border-slate-200/50 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-300"
          />
        </div>
        <Button
          onClick={() => setShowFilters(!showFilters)}
          variant="outline"
          className="px-6 py-3 border-slate-200/50 hover:bg-slate-50 rounded-xl transition-all duration-300"
        >
          <Filter className="h-5 w-5 mr-2" />
          Filtres
        </Button>
      </div>

      {/* View Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center space-x-2">
          <Button
            onClick={() => setViewType('grid')}
            variant={viewType === 'grid' ? 'default' : 'outline'}
            size="sm"
            className="px-4 py-2 rounded-xl transition-all duration-300"
          >
            <Grid3X3 className="h-4 w-4 mr-2" />
            Grille
          </Button>
          <Button
            onClick={() => setViewType('table')}
            variant={viewType === 'table' ? 'default' : 'outline'}
            size="sm"
            className="px-4 py-2 rounded-xl transition-all duration-300"
          >
            <List className="h-4 w-4 mr-2" />
            Tableau
          </Button>
          <Button
            onClick={() => setViewType('kanban')}
            variant={viewType === 'kanban' ? 'default' : 'outline'}
            size="sm"
            className="px-4 py-2 rounded-xl transition-all duration-300"
          >
            <Kanban className="h-4 w-4 mr-2" />
            Kanban
          </Button>
        </div>

        <div className="flex items-center space-x-3">
          {viewPreferences.length > 0 && (
            <Select
              value=""
              onValueChange={(value) => {
                if (value === 'reset') {
                  setViewType('grid');
                  setSelectedColumns(['name', 'company_name', 'status', 'sector', 'created_at', 'fund_name']);
                  setFilters({});
                } else if (value) {
                  const preference = viewPreferences.find(p => p.id === value);
                  if (preference) {
                    setViewType(preference.viewType);
                    setSelectedColumns(preference.columns);
                    setFilters(preference.filters);
                  }
                }
              }}
            >
              <SelectTrigger className="w-48 border-slate-200/50 rounded-xl">
                <SelectValue placeholder="Vues sauvegardées..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="reset">Vue par défaut</SelectItem>
                {viewPreferences.map((preference) => (
                  <SelectItem key={preference.id} value={preference.id}>
                    {preference.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button
            onClick={() => setShowViewSettings(true)}
            variant="outline"
            size="sm"
            className="px-4 py-2 border-slate-200/50 hover:bg-slate-50 rounded-xl transition-all duration-300"
          >
            <Settings className="h-4 w-4 mr-2" />
            Paramètres
          </Button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <Card className="card-modern animate-slide-up">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold text-slate-800">Filtres</CardTitle>
              <Button
                onClick={() => setFilters({})}
                variant="ghost"
                size="sm"
                className="text-slate-500 hover:text-slate-700"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Effacer tous les filtres
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-6 gap-6">
              {/* Status Filter */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-3 block">Statut</label>
                <div className="space-y-2">
                  {[
                    { value: 'active', label: 'Actif', color: 'badge-active' },
                    { value: 'closed', label: 'Fermé', color: 'badge-closed' },
                    { value: 'on_hold', label: 'En attente', color: 'badge-pending' },
                    { value: 'rejected', label: 'Rejeté', color: 'badge-rejected' }
                  ].map((status) => (
                    <div key={status.value} className="flex items-center space-x-2">
                      <Checkbox
                        checked={filters.status?.includes(status.value) || false}
                        onCheckedChange={(checked) => {
                          const currentStatus = filters.status || [];
                          if (checked) {
                            setFilters({ ...filters, status: [...currentStatus, status.value] });
                          } else {
                            setFilters({ ...filters, status: currentStatus.filter(s => s !== status.value) });
                          }
                        }}
                      />
                      <Badge className={`badge-modern ${status.color}`}>
                        {status.label}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              {/* Sector Filter */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-3 block">Secteur</label>
                <SectorSelect
                  value={filters.sector?.[0] || ''}
                  onValueChange={(value) => {
                    if (value) {
                      setFilters({ ...filters, sector: [value] });
                    } else {
                      setFilters({ ...filters, sector: [] });
                    }
                  }}
                  placeholder="Tous les secteurs"
                  className="w-full"
                />
              </div>

              {/* Fund Filter */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-3 block">Fonds</label>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {funds.map(fund => (
                    <div key={fund.id} className="flex items-center space-x-2">
                      <Checkbox
                        checked={filters.fund_id?.includes(fund.id) || false}
                        onCheckedChange={(checked) => {
                          const currentFunds = filters.fund_id || [];
                          if (checked) {
                            setFilters({ ...filters, fund_id: [...currentFunds, fund.id] });
                          } else {
                            setFilters({ ...filters, fund_id: currentFunds.filter(f => f !== fund.id) });
                          }
                        }}
                      />
                      <span className="text-sm text-slate-600 truncate">{fund.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Deal Stage Filter */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-3 block">Étape du deal</label>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {['Initial Review', 'Due Diligence', 'Term Sheet', 'Negotiation', 'Legal Documentation', 'Closing'].map((stage) => (
                    <div key={stage} className="flex items-center space-x-2">
                      <Checkbox
                        checked={filters.deal_stage?.includes(stage) || false}
                        onCheckedChange={(checked) => {
                          const currentStages = filters.deal_stage || [];
                          if (checked) {
                            setFilters({ ...filters, deal_stage: [...currentStages, stage] });
                          } else {
                            setFilters({ ...filters, deal_stage: currentStages.filter(s => s !== stage) });
                          }
                        }}
                      />
                      <span className="text-sm text-slate-600">{stage}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Date Range */}
              <div>
                <label className="text-sm font-medium text-slate-700 mb-3 block">Date de création</label>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Du</label>
                    <Input
                      type="date"
                      value={filters.date_from || ''}
                      onChange={(e) => setFilters({ ...filters, date_from: e.target.value })}
                      className="input-modern"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-500 mb-1">Au</label>
                    <Input
                      type="date"
                      value={filters.date_to || ''}
                      onChange={(e) => setFilters({ ...filters, date_to: e.target.value })}
                      className="input-modern"
                    />
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Content */}
      {filteredFolders.length === 0 ? (
        <Card className="card-modern">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <div className="w-20 h-20 bg-gradient-to-br from-slate-100 to-slate-200 rounded-2xl flex items-center justify-center mb-6">
              <FolderOpen className="h-10 w-10 text-slate-400" />
            </div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">Aucun dossier trouvé</h3>
            <p className="text-slate-500 mb-8 text-center max-w-md">
              Commencez par créer votre premier dossier d'investissement ou ajustez vos filtres de recherche.
            </p>
            <Button
              onClick={() => setShowCreateModal(true)}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105"
            >
              <Plus className="h-5 w-5 mr-2" />
              Créer un dossier
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Grid View */}
          {viewType === 'grid' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
              {filteredFolders.map((folder) => (
                <Card key={folder.id} className="card-modern group hover:shadow-2xl transition-all duration-500 min-h-[280px]">
                  <CardContent className="p-6 h-full flex flex-col">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center min-w-0 flex-1">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 flex-shrink-0">
                          <FolderOpen className="h-6 w-6 text-white" />
                        </div>
                        <div className="ml-4 min-w-0 flex-1">
                          <h3 className="font-semibold text-slate-800 text-lg leading-tight mb-1 break-words">
                            {folder.name}
                          </h3>
                          {selectedColumns.includes('company_name') && folder.company_name && (
                            <p className="text-sm text-slate-500 break-words leading-tight">{folder.company_name}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex-shrink-0">
                        <Button asChild size="icon" variant="ghost" className="h-8 w-8 hover:bg-blue-100">
                          <Link to={`/folders/${folder.id}`}>
                            <Eye className="h-4 w-4 text-blue-600" />
                          </Link>
                        </Button>
                        <Button asChild size="icon" variant="ghost" className="h-8 w-8 hover:bg-emerald-100">
                          <Link to={`/folders/${folder.id}/edit`}>
                            <Edit className="h-4 w-4 text-emerald-600" />
                          </Link>
                        </Button>
                        <Button
                          onClick={() => setShowDeleteModal({ id: folder.id, name: folder.name })}
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 hover:bg-red-100"
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-3 flex-1">
                      {selectedColumns.includes('status') && (
                        <div className="flex items-center justify-between">
                          <Badge className={`badge-modern ${getStatusColor(folder.status)}`}>
                            {getStatusLabel(folder.status)}
                          </Badge>
                          {selectedColumns.includes('created_at') && (
                            <span className="text-xs text-slate-400">
                              {formatDate(folder.created_at)}
                            </span>
                          )}
                        </div>
                      )}

                      {/* Indicateur d'analyses */}
                      {folderAnalyses[folder.id] > 0 && (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-slate-600">
                            <BarChart3 className="h-4 w-4 mr-2 text-purple-500 flex-shrink-0" />
                            <span className="font-medium">{folderAnalyses[folder.id]}</span>
                            <span className="ml-1 text-slate-500">
                              {folderAnalyses[folder.id] === 1 ? 'analyse' : 'analyses'}
                            </span>
                          </div>
                          <Button asChild size="sm" variant="outline" className="text-xs h-6 px-2">
                            <Link to={`/folders/${folder.id}/analyses`}>
                              Voir
                            </Link>
                          </Button>
                        </div>
                      )}

                      {selectedColumns.includes('sector') && folder.sector && (
                        <div className="flex items-center text-sm text-slate-600">
                          <Tag className="h-4 w-4 mr-2 text-slate-400 flex-shrink-0" />
                          <span className="break-words">{folder.sector}</span>
                        </div>
                      )}

                      {selectedColumns.includes('deal_stage') && folder.deal_stage && (
                        <div className="text-sm text-slate-600">
                          <span className="text-xs text-slate-400 mr-2">Étape:</span>
                          <span className="break-words">{folder.deal_stage}</span>
                        </div>
                      )}

                      {selectedColumns.includes('fund_name') && folder.fund_name && (
                        <div className="flex items-center text-sm text-slate-600">
                          <Building2 className="h-4 w-4 mr-2 text-slate-400 flex-shrink-0" />
                          <span className="break-words">{folder.fund_name}</span>
                        </div>
                      )}

                      {selectedColumns.includes('geography') && folder.geography && (
                        <div className="flex items-center text-sm text-slate-600">
                          <MapPin className="h-4 w-4 mr-2 text-slate-400 flex-shrink-0" />
                          <span className="break-words">{folder.geography}</span>
                        </div>
                      )}

                      {selectedColumns.includes('owner_name') && folder.owner_name && (
                        <div className="text-sm text-slate-600">
                          <span className="text-xs text-slate-400 mr-2">Propriétaire:</span>
                          <span className="break-words">{folder.owner_name}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Table View */}
          {viewType === 'table' && (
            <Card className="card-modern">
              <CardContent className="p-0">
                <div className="w-full overflow-hidden">
                  <table className="w-full table-fixed">
                    <thead className="border-b border-slate-200/50">
                      <tr>
                        {selectedColumns.includes('name') && (
                          <th className="text-left p-4 font-semibold text-slate-700 w-1/4">Nom du dossier</th>
                        )}
                        {selectedColumns.includes('company_name') && (
                          <th className="text-left p-4 font-semibold text-slate-700 w-1/6">Entreprise</th>
                        )}
                        {selectedColumns.includes('status') && (
                          <th className="text-left p-4 font-semibold text-slate-700 w-24">Statut</th>
                        )}
                        {selectedColumns.includes('sector') && (
                          <th className="text-left p-4 font-semibold text-slate-700 w-1/6">Secteur</th>
                        )}
                        {selectedColumns.includes('deal_stage') && (
                          <th className="text-left p-4 font-semibold text-slate-700 w-1/6">Étape</th>
                        )}
                        {selectedColumns.includes('created_at') && (
                          <th className="text-left p-4 font-semibold text-slate-700 w-32">Date de création</th>
                        )}
                        {selectedColumns.includes('fund_name') && (
                          <th className="text-left p-4 font-semibold text-slate-700 w-1/6">Fonds</th>
                        )}
                        <th className="text-right p-4 font-semibold text-slate-700 w-32">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredFolders.map((folder) => (
                        <tr key={folder.id} className="border-b border-slate-100/50 hover:bg-slate-50/50 transition-colors duration-200">
                          {selectedColumns.includes('name') && (
                            <td className="p-4">
                              <div className="flex items-center">
                                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center mr-3 flex-shrink-0">
                                  <FolderOpen className="h-4 w-4 text-white" />
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="font-semibold text-slate-800 truncate">{folder.name}</div>
                                  {folder.description && (
                                    <div className="text-sm text-slate-500 truncate mt-1">
                                      {folder.description}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </td>
                          )}
                          {selectedColumns.includes('company_name') && (
                            <td className="p-4 text-sm text-slate-700 truncate">
                              {folder.company_name || '-'}
                            </td>
                          )}
                          {selectedColumns.includes('status') && (
                            <td className="p-4">
                              <Badge className={`badge-modern ${getStatusColor(folder.status)}`}>
                                {getStatusLabel(folder.status)}
                              </Badge>
                            </td>
                          )}
                          {selectedColumns.includes('sector') && (
                            <td className="p-4 text-sm text-slate-700 truncate">
                              {folder.sector || '-'}
                            </td>
                          )}
                          {selectedColumns.includes('deal_stage') && (
                            <td className="p-4 text-sm text-slate-700 truncate">
                              {folder.deal_stage || '-'}
                            </td>
                          )}
                          {selectedColumns.includes('created_at') && (
                            <td className="p-4 text-sm text-slate-700">
                              {formatDate(folder.created_at)}
                            </td>
                          )}
                          {selectedColumns.includes('fund_name') && (
                            <td className="p-4 text-sm text-slate-700 truncate">
                              {folder.fund_name || '-'}
                            </td>
                          )}
                          <td className="p-4 text-right">
                            <div className="flex items-center justify-end space-x-1">
                              <Button asChild size="icon" variant="ghost" className="h-7 w-7 hover:bg-blue-100">
                                <Link to={`/folders/${folder.id}`}>
                                  <Eye className="h-3 w-3 text-blue-600" />
                                </Link>
                              </Button>
                              <Button asChild size="icon" variant="ghost" className="h-7 w-7 hover:bg-emerald-100">
                                <Link to={`/folders/${folder.id}/edit`}>
                                  <Edit className="h-3 w-3 text-emerald-600" />
                                </Link>
                              </Button>
                              <Button
                                onClick={() => setShowDeleteModal({ id: folder.id, name: folder.name })}
                                size="icon"
                                variant="ghost"
                                className="h-7 w-7 hover:bg-red-100"
                              >
                                <Trash2 className="h-3 w-3 text-red-600" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Kanban View */}
          {viewType === 'kanban' && (
            <div className="overflow-x-auto">
              <div className="flex space-x-4 min-w-max pb-4">
                {['Initial Review', 'Due Diligence', 'Term Sheet', 'Negotiation', 'Legal Documentation', 'Closing'].map((stage, index) => (
                  <Card
                    key={stage}
                    className={cn(
                      "w-72 flex-shrink-0 card-modern",
                      index === 0 && "w-64"
                    )}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, stage)}
                  >
                    <CardHeader className="pb-4">
                      <CardTitle className="text-lg font-semibold text-slate-800 flex items-center justify-between">
                        {stage}
                        <Badge className="bg-slate-100 text-slate-700">
                          {filteredFolders.filter(f => f.deal_stage === stage).length}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 min-h-[600px] max-h-[800px] overflow-y-auto">
                      {filteredFolders
                        .filter(folder => folder.deal_stage === stage)
                        .map((folder) => (
                          <Card
                            key={folder.id}
                            className="cursor-move hover:shadow-lg transition-all duration-300 group border-slate-200/50"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', JSON.stringify({
                                folderId: folder.id,
                                currentStage: stage
                              }));
                            }}
                          >
                            <CardContent className="p-4">
                              <h4 className="font-semibold text-slate-800 truncate mb-2">{folder.name}</h4>
                              {folder.company_name && (
                                <p className="text-sm text-slate-600 truncate mb-2">{folder.company_name}</p>
                              )}
                              {folder.sector && (
                                <p className="text-xs text-slate-500 truncate mb-3">{folder.sector}</p>
                              )}
                              <div className="flex items-center justify-between">
                                <Badge className={`badge-modern ${getStatusColor(folder.status)}`}>
                                  {getStatusLabel(folder.status)}
                                </Badge>
                                <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                  <Button asChild size="icon" variant="ghost" className="h-6 w-6 hover:bg-blue-100">
                                    <Link to={`/folders/${folder.id}`}>
                                      <Eye className="h-3 w-3 text-blue-600" />
                                    </Link>
                                  </Button>
                                  <Button asChild size="icon" variant="ghost" className="h-6 w-6 hover:bg-emerald-100">
                                    <Link to={`/folders/${folder.id}/edit`}>
                                      <Edit className="h-3 w-3 text-emerald-600" />
                                    </Link>
                                  </Button>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                    </CardContent>
                  </Card>
                ))}
                {/* Indicateur de colonnes supplémentaires */}
                <div className="flex-shrink-0 w-12 flex items-center justify-center">
                  <div className="flex flex-col items-center space-y-1">
                    <div className="w-1 h-6 bg-slate-200 rounded-full"></div>
                    <div className="w-1 h-4 bg-slate-200/50 rounded-full"></div>
                    <div className="w-1 h-2 bg-slate-200/25 rounded-full"></div>
                    <div className="text-xs text-slate-400 font-medium">→</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Delete Modal */}
      {showDeleteModal && (
        <Dialog open={!!showDeleteModal} onOpenChange={() => setShowDeleteModal(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold text-slate-800">Supprimer le dossier</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <p className="text-slate-600">
                Êtes-vous sûr de vouloir supprimer le dossier <strong>{showDeleteModal.name}</strong> ?
              </p>
              <p className="text-sm text-slate-500">
                Pour confirmer, tapez le nom du dossier :
              </p>
              <Input
                value={deleteConfirmName}
                onChange={(e) => setDeleteConfirmName(e.target.value)}
                placeholder={showDeleteModal.name}
                className="input-modern"
              />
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
                  disabled={deleteConfirmName !== showDeleteModal.name}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Supprimer
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Create Folder Modal */}
      <CreateFolderModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSuccess={handleCreateSuccess}
      />

      {/* View Settings Modal */}
      <Dialog open={showViewSettings} onOpenChange={setShowViewSettings}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-slate-800">Paramètres d'affichage</DialogTitle>
          </DialogHeader>
          <div className="space-y-8">
            {/* Column Selection */}
            <div>
              <h4 className="text-lg font-semibold text-slate-800 mb-4">Colonnes à afficher</h4>
              <div className="grid grid-cols-2 gap-3">
                {availableColumns.map((column) => (
                  <div key={column.key} className="flex items-center space-x-3">
                    <Checkbox
                      checked={selectedColumns.includes(column.key)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setSelectedColumns([...selectedColumns, column.key]);
                        } else {
                          setSelectedColumns(selectedColumns.filter(col => col !== column.key));
                        }
                      }}
                    />
                    <span className="text-sm text-slate-700">{column.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Saved Views */}
            <div>
              <h4 className="text-lg font-semibold text-slate-800 mb-4">Vues sauvegardées</h4>
              {viewPreferences.length === 0 ? (
                <p className="text-sm text-slate-500">Aucune vue sauvegardée</p>
              ) : (
                <div className="space-y-3">
                  {viewPreferences.map((preference) => (
                    <Card key={preference.id} className="border-slate-200/50">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="font-semibold text-slate-800 truncate">{preference.name}</p>
                            <p className="text-sm text-slate-500">
                              {preference.viewType} • {preference.columns.length} colonnes
                            </p>
                          </div>
                          <div className="flex space-x-2 flex-shrink-0">
                            <Button
                              onClick={() => {
                                setViewType(preference.viewType);
                                setSelectedColumns(preference.columns);
                                setFilters(preference.filters);
                                setShowViewSettings(false);
                              }}
                              size="sm"
                              variant="outline"
                              className="px-3 py-1 rounded-lg"
                            >
                              Appliquer
                            </Button>
                            <Button
                              onClick={() => setEditingView(preference)}
                              size="sm"
                              variant="ghost"
                              className="px-3 py-1 rounded-lg"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              onClick={() => deleteViewPreference(preference.id)}
                              size="sm"
                              variant="ghost"
                              className="px-3 py-1 rounded-lg text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Folders;