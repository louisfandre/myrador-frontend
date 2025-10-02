import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  X, 
  Building2, 
  Globe, 
  Linkedin, 
  MapPin, 
  Tag, 
  DollarSign,
  FileText,
  Calendar
} from 'lucide-react';
import { apiService } from '../services/api';
import { Folder, Fund } from '../types';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { SectorSelect } from '../components/ui/sector-select';

const FolderEdit: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [folder, setFolder] = useState<Folder | null>(null);
  const [funds, setFunds] = useState<Fund[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    status: 'active' as 'active' | 'closed' | 'on_hold' | 'rejected',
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

  useEffect(() => {
    if (id) {
      fetchData();
    }
  }, [id]);

  const fetchData = async () => {
    try {
      const [folderData, fundsData] = await Promise.all([
        apiService.getFolder(parseInt(id!)),
        apiService.getFunds()
      ]);
      
      setFolder(folderData);
      setFunds(fundsData);
      
      setFormData({
        name: folderData.name || '',
        description: folderData.description || '',
        status: folderData.status || 'active',
        company_name: folderData.company_name || '',
        company_website: folderData.company_website || '',
        company_linkedin: folderData.company_linkedin || '',
        company_description: folderData.company_description || '',
        deal_stage: folderData.deal_stage || '',
        target_investment: folderData.target_investment || '',
        sector: folderData.sector || '',
        geography: folderData.geography || '',
        fund_id: folderData.fund_id || 0
      });
    } catch (error) {
      console.error('Error fetching data:', error);
      navigate('/folders');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string | number) => {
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

    setSaving(true);
    try {
      await apiService.updateFolder(parseInt(id!), formData);
      navigate(`/folders/${id}`);
    } catch (error) {
      console.error('Error updating folder:', error);
    } finally {
      setSaving(false);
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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!folder) {
    return (
      <div className="text-center py-16">
        <h3 className="text-lg font-semibold text-slate-800 mb-2">Dossier non trouvé</h3>
        <p className="text-slate-500 mb-6">Le dossier que vous recherchez n'existe pas.</p>
        <Button asChild>
          <Link to="/folders">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux dossiers
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-center space-x-4">
          <Button
            asChild
            variant="outline"
            className="px-4 py-2 rounded-xl border-slate-200 hover:bg-slate-50"
          >
            <Link to={`/folders/${id}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour
            </Link>
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="text-3xl font-bold text-slate-800 mb-2">Modifier le dossier</h1>
            <p className="text-slate-600">{folder.name}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <Button
            asChild
            variant="outline"
            className="px-6 py-3 rounded-xl border-slate-200 hover:bg-slate-50"
          >
            <Link to={`/folders/${id}`}>
              <X className="h-5 w-5 mr-2" />
              Annuler
            </Link>
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={saving}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {saving ? (
              <div className="flex items-center space-x-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                <span>Sauvegarde...</span>
              </div>
            ) : (
              <>
                <Save className="h-5 w-5 mr-2" />
                Sauvegarder
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Form */}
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
                </Label>
                <Select
                  value={formData.fund_id.toString()}
                  onValueChange={(value) => handleInputChange('fund_id', parseInt(value))}
                >
                  <SelectTrigger className="input-modern">
                    <SelectValue placeholder="Sélectionner un fonds" />
                  </SelectTrigger>
                  <SelectContent>
                    {(funds || []).map((fund) => (
                      <SelectItem key={fund.id} value={fund.id.toString()}>
                        {fund.name}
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
                onChange={(e) => handleInputChange('description', e.target.value)}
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
                onChange={(e) => handleInputChange('company_description', e.target.value)}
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
      </form>
    </div>
  );
};

export default FolderEdit;