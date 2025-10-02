import React, { useState, useEffect } from 'react';
import { X, Building2, Globe, Linkedin, Tag, MapPin, DollarSign, FileText, User, Calendar } from 'lucide-react';
import { apiService } from '../../services/api';
import { FolderCreate, Fund } from '../../types';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { SectorSelect } from '../ui/sector-select';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  fundId?: number; // ID du fond pour pré-remplir le formulaire
}

const CreateFolderModal: React.FC<CreateFolderModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  fundId
}) => {
  const [formData, setFormData] = useState<FolderCreate>({
    name: '',
    description: '',
    status: 'active' as const,
    company_name: '',
    company_website: '',
    company_linkedin: '',
    company_description: '',
    deal_stage: '',
    target_investment: '',
    sector: '',
    geography: '',
    fund_id: 0
  });
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    if (isOpen) {
      fetchFunds();
    }
  }, [isOpen]);

  // Pré-remplir le formulaire avec le fundId si fourni
  useEffect(() => {
    if (fundId && isOpen) {
      setFormData(prev => ({
        ...prev,
        fund_id: fundId
      }));
    }
  }, [fundId, isOpen]);

  const fetchFunds = async () => {
    try {
      const data = await apiService.getFunds();
      setFunds(data);
      // Ne pré-remplir que si aucun fundId n'est fourni
      if (data.length > 0 && !fundId) {
        setFormData(prev => ({ ...prev, fund_id: data[0].id }));
      }
    } catch (error) {
      console.error('Error fetching funds:', error);
    }
  };

  const handleInputChange = (field: keyof FolderCreate, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom du dossier est requis';
    }
    if (!formData.fund_id || formData.fund_id === 0) {
      newErrors.fund_id = 'Le fonds est requis';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      await apiService.createFolder(formData);
      onSuccess();
      onClose();
      setFormData({
        name: '',
        description: '',
        status: 'active' as const,
        company_name: '',
        company_website: '',
        company_linkedin: '',
        company_description: '',
        deal_stage: '',
        target_investment: '',
        sector: '',
        geography: '',
        fund_id: funds.length > 0 ? funds[0].id : 0
      });
      setErrors({});
    } catch (error) {
      console.error('Error creating folder:', error);
    } finally {
      setLoading(false);
    }
  };

  const dealStages = [
    'Initial Review',
    'Due Diligence', 
    'Term Sheet',
    'Negotiation',
    'Legal Documentation',
    'Closing'
  ];

  const statusOptions = [
    { value: 'active', label: 'Actif', color: 'text-emerald-600' },
    { value: 'on_hold', label: 'En attente', color: 'text-amber-600' },
    { value: 'closed', label: 'Fermé', color: 'text-slate-600' },
    { value: 'rejected', label: 'Rejeté', color: 'text-red-600' }
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="pb-6">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-2xl font-bold text-slate-800">
              Créer un nouveau dossier
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="h-8 w-8 hover:bg-slate-100 rounded-xl"
            >
              <X className="h-5 w-5" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Informations de base */}
          <Card className="card-modern">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-slate-800 flex items-center">
                <FileText className="h-5 w-5 mr-2 text-blue-600" />
                Informations de base
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-semibold text-slate-700">
                    Nom du dossier *
                  </Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="Ex: TechCorp Series A"
                    className="input-modern"
                    required
                  />
                  {errors.name && (
                    <p className="text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fund_id" className="text-sm font-semibold text-slate-700">
                    Fonds *
                    {fundId && (
                      <span className="ml-2 text-xs text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                        Pré-sélectionné
                      </span>
                    )}
                  </Label>
                  <Select
                    value={formData.fund_id?.toString() || ''}
                    onValueChange={(value) => handleInputChange('fund_id', parseInt(value))}
                  >
                    <SelectTrigger className="input-modern">
                      <SelectValue placeholder="Sélectionner un fonds" />
                    </SelectTrigger>
                    <SelectContent>
                      {funds.map((fund) => (
                        <SelectItem key={fund.id} value={fund.id.toString()}>
                          <div className="flex items-center justify-between w-full">
                            <span>{fund.name}</span>
                            {fund.id === fundId && (
                              <span className="text-xs text-blue-600 ml-2">(actuel)</span>
                            )}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.fund_id && (
                    <p className="text-sm text-red-600">{errors.fund_id}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-sm font-semibold text-slate-700">
                  Description
                </Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleInputChange('description', e.target.value)}
                  placeholder="Description du dossier d'investissement..."
                  className="input-modern min-h-[100px] resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Informations de l'entreprise */}
          <Card className="card-modern">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-slate-800 flex items-center">
                <Building2 className="h-5 w-5 mr-2 text-emerald-600" />
                Informations de l'entreprise
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="company_name" className="text-sm font-semibold text-slate-700">
                    Nom de l'entreprise
                  </Label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="company_name"
                      value={formData.company_name}
                      onChange={(e) => handleInputChange('company_name', e.target.value)}
                      placeholder="Nom de l'entreprise"
                      className="input-modern pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="sector" className="text-sm font-semibold text-slate-700">
                    Secteur d'activité
                  </Label>
                  <SectorSelect
                    value={formData.sector}
                    onValueChange={(value) => handleInputChange('sector', value)}
                    placeholder="Sélectionner un secteur..."
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company_website" className="text-sm font-semibold text-slate-700">
                    Site web
                  </Label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="company_website"
                      value={formData.company_website}
                      onChange={(e) => handleInputChange('company_website', e.target.value)}
                      placeholder="https://example.com"
                      className="input-modern pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="geography" className="text-sm font-semibold text-slate-700">
                    Géographie
                  </Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="geography"
                      value={formData.geography}
                      onChange={(e) => handleInputChange('geography', e.target.value)}
                      placeholder="Ex: France, Europe, Global"
                      className="input-modern pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="company_linkedin" className="text-sm font-semibold text-slate-700">
                    LinkedIn
                  </Label>
                  <div className="relative">
                    <Linkedin className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="company_linkedin"
                      value={formData.company_linkedin}
                      onChange={(e) => handleInputChange('company_linkedin', e.target.value)}
                      placeholder="https://linkedin.com/company"
                      className="input-modern pl-10"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target_investment" className="text-sm font-semibold text-slate-700">
                    Montant d'investissement cible
                  </Label>
                  <div className="relative">
                    <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      id="target_investment"
                      value={formData.target_investment}
                      onChange={(e) => handleInputChange('target_investment', e.target.value)}
                      placeholder="Ex: 2M€ - 5M€"
                      className="input-modern pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="company_description" className="text-sm font-semibold text-slate-700">
                  Description de l'entreprise
                </Label>
                <Textarea
                  id="company_description"
                  value={formData.company_description}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => handleInputChange('company_description', e.target.value)}
                  placeholder="Description de l'entreprise et de son activité..."
                  className="input-modern min-h-[100px] resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Informations du deal */}
          <Card className="card-modern">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-semibold text-slate-800 flex items-center">
                <Calendar className="h-5 w-5 mr-2 text-purple-600" />
                Informations du deal
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="deal_stage" className="text-sm font-semibold text-slate-700">
                    Étape du deal
                  </Label>
                  <Select
                    value={formData.deal_stage}
                    onValueChange={(value) => handleInputChange('deal_stage', value)}
                  >
                    <SelectTrigger className="input-modern">
                      <SelectValue placeholder="Sélectionner une étape" />
                    </SelectTrigger>
                    <SelectContent>
                      {dealStages.map((stage) => (
                        <SelectItem key={stage} value={stage}>
                          {stage}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="status" className="text-sm font-semibold text-slate-700">
                    Statut du dossier
                  </Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => handleInputChange('status', value as any)}
                  >
                    <SelectTrigger className="input-modern">
                      <SelectValue placeholder="Sélectionner un statut" />
                    </SelectTrigger>
                    <SelectContent>
                      {statusOptions.map((status) => (
                        <SelectItem key={status.value} value={status.value}>
                          <div className="flex items-center">
                            <span className={`w-2 h-2 rounded-full mr-2 ${
                              status.value === 'active' ? 'bg-emerald-500' :
                              status.value === 'on_hold' ? 'bg-amber-500' :
                              status.value === 'closed' ? 'bg-slate-500' :
                              'bg-red-500'
                            }`} />
                            <span className={status.color}>{status.label}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-4 pt-6 border-t border-slate-200">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="px-8 py-3 rounded-xl border-slate-200 hover:bg-slate-50"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                  <span>Création...</span>
                </div>
              ) : (
                'Créer le dossier'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateFolderModal;