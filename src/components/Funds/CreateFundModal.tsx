import React, { useState } from 'react';
import { Building2, DollarSign, Calendar, Tag, FileText } from 'lucide-react';
import { apiService } from '../../services/api';
import { FundCreate } from '../../types';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';

interface CreateFundModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CreateFundModal: React.FC<CreateFundModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<FundCreate>({
    name: '',
    description: '',
    fund_type: '',
    target_size: undefined,
    currency: 'EUR',
    vintage_year: undefined,
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const fundTypes = [
    'Venture Capital',
    'Private Equity',
    'Growth',
    'Seed',
    'Series A',
    'Series B',
    'Series C',
    'Debt Fund',
    'Real Estate',
    'Infrastructure',
    'Other'
  ];

  const currencies = [
    { value: 'EUR', label: 'EUR (€)' },
    { value: 'USD', label: 'USD ($)' },
    { value: 'GBP', label: 'GBP (£)' },
    { value: 'CHF', label: 'CHF (CHF)' },
    { value: 'CAD', label: 'CAD (C$)' },
  ];

  const currentYear = new Date().getFullYear();
  const vintageYears = Array.from({ length: 20 }, (_, i) => currentYear - i);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Le nom du fonds est requis';
    }

    if (formData.target_size !== undefined && formData.target_size < 0) {
      newErrors.target_size = 'La taille cible doit être positive';
    }

    if (formData.vintage_year !== undefined && (formData.vintage_year < 1990 || formData.vintage_year > currentYear)) {
      newErrors.vintage_year = `L'année doit être entre 1990 et ${currentYear}`;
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
      await apiService.createFund(formData);
      onSuccess();
      onClose();
      setFormData({
        name: '',
        description: '',
        fund_type: '',
        target_size: undefined,
        currency: 'EUR',
        vintage_year: undefined,
      });
      setErrors({});
    } catch (error) {
      console.error('Error creating fund:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof FundCreate, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-slate-800 flex items-center">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mr-3">
              <Building2 className="h-5 w-5 text-white" />
            </div>
            Créer un nouveau fonds
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column */}
            <div className="space-y-6">
              {/* Fund Name */}
              <Card className="card-modern">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-slate-800 flex items-center">
                    <Building2 className="h-5 w-5 mr-2 text-blue-600" />
                    Informations générales
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-sm font-medium text-slate-700">
                      Nom du fonds *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Ex: Myrador Fund I"
                      className="rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    />
                    {errors.name && (
                      <p className="text-sm text-red-600">{errors.name}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-sm font-medium text-slate-700">
                      Description
                    </Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Décrivez l'objectif et la stratégie du fonds..."
                      rows={3}
                      className="rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fund_type" className="text-sm font-medium text-slate-700">
                      Type de fonds
                    </Label>
                    <Select value={formData.fund_type} onValueChange={(value) => handleInputChange('fund_type', value)}>
                      <SelectTrigger className="rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500">
                        <SelectValue placeholder="Sélectionner un type" />
                      </SelectTrigger>
                      <SelectContent>
                        {fundTypes.map((type) => (
                          <SelectItem key={type} value={type}>
                            {type}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>

              {/* Financial Information */}
              <Card className="card-modern">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-slate-800 flex items-center">
                    <DollarSign className="h-5 w-5 mr-2 text-emerald-600" />
                    Informations financières
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="target_size" className="text-sm font-medium text-slate-700">
                        Taille cible (€)
                      </Label>
                      <Input
                        id="target_size"
                        type="number"
                        value={formData.target_size || ''}
                        onChange={(e) => handleInputChange('target_size', e.target.value ? Number(e.target.value) : undefined)}
                        placeholder="Ex: 100000000"
                        className="rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500"
                      />
                      {errors.target_size && (
                        <p className="text-sm text-red-600">{errors.target_size}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="currency" className="text-sm font-medium text-slate-700">
                        Devise *
                      </Label>
                      <Select value={formData.currency} onValueChange={(value) => handleInputChange('currency', value)}>
                        <SelectTrigger className="rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {currencies.map((currency) => (
                            <SelectItem key={currency.value} value={currency.value}>
                              {currency.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vintage_year" className="text-sm font-medium text-slate-700">
                      Année de vintage
                    </Label>
                    <Select 
                      value={formData.vintage_year?.toString() || ''} 
                      onValueChange={(value) => handleInputChange('vintage_year', value ? Number(value) : undefined)}
                    >
                      <SelectTrigger className="rounded-xl border-slate-200 focus:border-blue-500 focus:ring-blue-500">
                        <SelectValue placeholder="Sélectionner une année" />
                      </SelectTrigger>
                      <SelectContent>
                        {vintageYears.map((year) => (
                          <SelectItem key={year} value={year.toString()}>
                            {year}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.vintage_year && (
                      <p className="text-sm text-red-600">{errors.vintage_year}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Right Column - Preview */}
            <div className="space-y-6">
              <Card className="card-modern">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-slate-800 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-purple-600" />
                    Aperçu du fonds
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                        <Building2 className="h-6 w-6 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold text-slate-800 text-lg">
                          {formData.name || 'Nom du fonds'}
                        </h3>
                        {formData.fund_type && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {formData.fund_type}
                          </span>
                        )}
                      </div>
                    </div>

                    {formData.description && (
                      <p className="text-sm text-slate-600 line-clamp-3">
                        {formData.description}
                      </p>
                    )}

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200">
                      <div className="space-y-1">
                        <div className="flex items-center text-xs text-slate-500">
                          <DollarSign className="h-3 w-3 mr-1" />
                          Taille cible
                        </div>
                        <p className="font-semibold text-slate-800 text-sm">
                          {formData.target_size 
                            ? new Intl.NumberFormat('fr-FR', {
                                style: 'currency',
                                currency: formData.currency,
                              }).format(formData.target_size)
                            : 'Non spécifiée'
                          }
                        </p>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center text-xs text-slate-500">
                          <Calendar className="h-3 w-3 mr-1" />
                          Année
                        </div>
                        <p className="font-semibold text-slate-800 text-sm">
                          {formData.vintage_year || 'Non spécifiée'}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Help Card */}
              <Card className="card-modern bg-gradient-to-br from-blue-50 to-purple-50 border-blue-200">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Tag className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-slate-800 text-sm mb-1">
                        Conseils pour créer un fonds
                      </h4>
                      <ul className="text-xs text-slate-600 space-y-1">
                        <li>• Choisissez un nom clair et mémorable</li>
                        <li>• Définissez bien votre stratégie d'investissement</li>
                        <li>• Précisez la taille cible réaliste</li>
                        <li>• L'année de vintage correspond à l'année de lancement</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end space-x-3 pt-6 border-t border-slate-200">
            <Button
              type="button"
              onClick={onClose}
              variant="outline"
              className="px-6 py-2 rounded-xl border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              Annuler
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 px-6 py-2 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {loading ? 'Création...' : 'Créer le fonds'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateFundModal;
