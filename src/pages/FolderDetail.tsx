import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Edit, 
  Trash2, 
  Globe, 
  Linkedin, 
  MapPin, 
  DollarSign,
  Calendar,
  AlertCircle,
  FileText,
  BarChart3,
  Building2,
  Clock,
  Loader2,
  Bot,
  Sparkles,
  FileSearch,
  ChevronRight,
  Save,
  MessageSquare,
  BookOpen,
  Brain,
  Eye,
  Search
} from 'lucide-react';
import { apiService } from '../services/api';
import { Folder, Document, Analysis } from '../types';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import ReactMarkdown from 'react-markdown';
import QuickAnalysisSection from '../components/Analysis/QuickAnalysisSection';

const FolderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [folder, setFolder] = useState<Folder | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmName, setDeleteConfirmName] = useState('');
  
  // AI Analysis states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<Document | null>(null);
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [isAsking, setIsAsking] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [showSummaryModal, setShowSummaryModal] = useState(false);
  const [summary, setSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [showFolderAnalysisModal, setShowFolderAnalysisModal] = useState(false);
  const [isAnalyzingFolder, setIsAnalyzingFolder] = useState(false);
  const [analysisType, setAnalysisType] = useState('comprehensive');
  const [currentAnalysis, setCurrentAnalysis] = useState<any>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [folderAnalysis, setFolderAnalysis] = useState('');
  const [showAnalysisResultsModal, setShowAnalysisResultsModal] = useState(false);
  const [showContextModal, setShowContextModal] = useState(false);

  const fetchData = useCallback(async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const [folderData, documentsData, analysesData] = await Promise.all([
        apiService.getFolder(parseInt(id)),
        apiService.getDocuments(parseInt(id)),
        apiService.getAnalyses(parseInt(id))
      ]);
      
      setFolder(folderData);
      setDocuments(Array.isArray(documentsData) ? documentsData : []);
      setAnalyses(Array.isArray(analysesData) ? analysesData : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchData();
    fetchSavedAnalyses();
  }, [fetchData, navigate]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const handleDelete = async () => {
    if (!folder || deleteConfirmName !== folder.name) return;
    
    try {
      await apiService.deleteFolder(folder.id);
      navigate('/folders');
    } catch (error) {
      console.error('Error deleting folder:', error);
    }
  };

  // AI Analysis functions
  const fetchSavedAnalyses = async () => {
    if (!id) return;
    try {
      const data = await apiService.getAnalyses(parseInt(id!));
      setAnalyses(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error fetching saved analyses:', error);
      setAnalyses([]);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    
    setIsSearching(true);
    try {
      const data = await apiService.searchDocuments(searchQuery, parseInt(id!));
      setSearchResults(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Error searching documents:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleProcessDocument = async (documentId: number) => {
    try {
      await apiService.processDocument(documentId);
      await fetchData(); // Refresh documents
    } catch (error) {
      console.error('Error processing document:', error);
    }
  };

  const handleSummarizeDocument = async (document: Document) => {
    setSelectedDocument(document);
    setIsSummarizing(true);
    setSummary('');
    
    try {
      const data = await apiService.summarizeDocument(document.id);
      setSummary(data.summary);
      setShowSummaryModal(true);
    } catch (error) {
      console.error('Error summarizing document:', error);
    } finally {
      setIsSummarizing(false);
    }
  };

  const handleAskQuestion = (document: Document) => {
    setSelectedDocument(document);
    setQuestion('');
    setAnswer('');
    setShowQuestionModal(true);
  };

  const handleSubmitQuestion = async () => {
    if (!selectedDocument || !question.trim()) return;
    
    setIsAsking(true);
    try {
      const data = await apiService.askDocument(selectedDocument.id, question);
      setAnswer(data.answer);
    } catch (error) {
      console.error('Error asking question:', error);
    } finally {
      setIsAsking(false);
    }
  };

  const handleAnalyzeFolder = () => {
    setShowFolderAnalysisModal(true);
  };

  const performAnalysis = async () => {
    if (!id || isAnalyzingFolder) return;
    
    // Créer un objet d'analyse en cours
    const analysisInProgress = {
      id: `temp-${Date.now()}`,
      title: `Analyse ${analysisType} - ${folder?.name || 'Dossier'}`,
      analysis_type: analysisType,
      content: '',
      status: 'processing',
      created_at: new Date().toISOString(),
      isInProgress: true
    };
    
    setCurrentAnalysis(analysisInProgress);
    setIsAnalyzingFolder(true);
    setAnalysisProgress(0);
    
    // Simuler une progression
    const progressInterval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 10;
      });
    }, 500);
    
    try {
      const data = await apiService.analyzeFolder(parseInt(id!));
      console.log('Analysis completed:', data);
      
      // Mettre à jour l'analyse avec le résultat
      const completedAnalysis = {
        ...analysisInProgress,
        id: data.id,
        content: data.analysis,
        status: 'completed',
        isInProgress: false,
        created_at: data.created_at
      };
      
      setCurrentAnalysis(completedAnalysis);
      setFolderAnalysis(data.analysis);
      setShowAnalysisResultsModal(true);
      setShowContextModal(false);
      
      // Rafraîchir la liste des analyses sauvegardées
      await fetchSavedAnalyses();
      
    } catch (error) {
      console.error('Error analyzing folder:', error);
      setCurrentAnalysis({
        ...analysisInProgress,
        status: 'error',
        isInProgress: false
      });
      alert('Erreur lors de l\'analyse. Veuillez réessayer.');
    } finally {
      clearInterval(progressInterval);
      setAnalysisProgress(100);
      setIsAnalyzingFolder(false);
      
      // Nettoyer l'analyse en cours après 3 secondes
      setTimeout(() => {
        setCurrentAnalysis(null);
        setAnalysisProgress(0);
      }, 3000);
    }
  };

  const handleContextSubmit = () => {
    setShowContextModal(false);
    performAnalysis();
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'draft': { label: 'Brouillon', color: 'bg-gray-100 text-gray-800' },
      'in_review': { label: 'En révision', color: 'bg-yellow-100 text-yellow-800' },
      'approved': { label: 'Approuvé', color: 'bg-green-100 text-green-800' },
      'rejected': { label: 'Rejeté', color: 'bg-red-100 text-red-800' },
      'processing': { label: 'Traitement', color: 'bg-blue-100 text-blue-800' },
      'processed': { label: 'Traité', color: 'bg-green-100 text-green-800' },
      'error': { label: 'Erreur', color: 'bg-red-100 text-red-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || { label: status, color: 'bg-gray-100 text-gray-800' };
    
    return (
      <Badge className={`badge-modern ${config.color}`}>
        {config.label}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-slate-600">Chargement du dossier...</p>
        </div>
      </div>
    );
  }

  if (!folder) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-slate-800 mb-2">Dossier non trouvé</h2>
          <p className="text-slate-600 mb-4">Le dossier demandé n'existe pas ou a été supprimé.</p>
          <Button onClick={() => navigate('/folders')} className="bg-blue-600 hover:bg-blue-700">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour aux dossiers
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="space-y-4">
          {/* Header */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="flex items-center gap-4">
                <Button
                  onClick={() => navigate('/folders')}
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Retour
                </Button>
                <div>
                  <h1 className="text-2xl font-bold text-slate-800 truncate">{folder.name}</h1>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge variant="outline" className="text-xs">
                      {folder.status || 'Non spécifié'}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {folder.deal_stage || 'Non spécifié'}
                    </Badge>
                    {folder.sector && (
                      <Badge variant="outline" className="text-xs">
                        {folder.sector}
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                >
                  <Link to={`/folders/${folder.id}/edit`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Modifier
                  </Link>
                </Button>
                <Button
                  onClick={() => setShowDeleteModal(true)}
                  variant="outline"
                  size="sm"
                  className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Supprimer
                </Button>
              </div>
            </div>
          </div>

          {/* Quick Analysis Section */}
          <QuickAnalysisSection folderId={parseInt(id!)} />

          {/* Main Content */}
          <div className="grid grid-cols-1 xl:grid-cols-4 gap-4">
            {/* Left Column - Main Content */}
            <div className="xl:col-span-3 space-y-4">
              {/* Basic Information */}
              <Card className="card-modern">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold text-slate-800 flex items-center">
                    <FileText className="h-5 w-5 mr-2 text-blue-600" />
                    Informations du dossier
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {folder.description && (
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Description</h4>
                      <p className="text-slate-600 leading-relaxed">{folder.description}</p>
                    </div>
                  )}
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Fonds</h4>
                      <div className="flex items-center">
                        <Building2 className="h-4 w-4 text-slate-400 mr-2" />
                        <span className="text-slate-600">{folder.fund_name || 'Non spécifié'}</span>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Date de création</h4>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 text-slate-400 mr-2" />
                        <span className="text-slate-600">{formatDate(folder.created_at)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Company Information */}
              {folder.company_name && (
                <Card className="card-modern">
                  <CardHeader>
                    <CardTitle className="text-xl font-semibold text-slate-800 flex items-center">
                      <Building2 className="h-5 w-5 mr-2 text-emerald-600" />
                      Informations de l'entreprise
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-2">Nom de l'entreprise</h4>
                        <div className="flex items-center">
                          <Building2 className="h-4 w-4 text-slate-400 mr-2" />
                          <span className="text-slate-600">{folder.company_name}</span>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-2">Secteur</h4>
                        <div className="flex items-center">
                          <MapPin className="h-4 w-4 text-slate-400 mr-2" />
                          <span className="text-slate-600">{folder.sector || 'Non spécifié'}</span>
                        </div>
                      </div>
                    </div>
                    
                    {folder.company_description && (
                      <div>
                        <h4 className="text-sm font-semibold text-slate-700 mb-2">Description de l'entreprise</h4>
                        <p className="text-slate-600 leading-relaxed">{folder.company_description}</p>
                      </div>
                    )}
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {folder.company_website && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-700 mb-2">Site web</h4>
                          <div className="flex items-center">
                            <Globe className="h-4 w-4 text-slate-400 mr-2" />
                            <a 
                              href={folder.company_website} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline"
                            >
                              {folder.company_website}
                            </a>
                          </div>
                        </div>
                      )}
                      {folder.company_linkedin && (
                        <div>
                          <h4 className="text-sm font-semibold text-slate-700 mb-2">LinkedIn</h4>
                          <div className="flex items-center">
                            <Linkedin className="h-4 w-4 text-slate-400 mr-2" />
                            <a 
                              href={folder.company_linkedin} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline"
                            >
                              Profil LinkedIn
                            </a>
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Investment Information */}
              <Card className="card-modern">
                <CardHeader>
                  <CardTitle className="text-xl font-semibold text-slate-800 flex items-center">
                    <DollarSign className="h-5 w-5 mr-2 text-purple-600" />
                    Informations d'investissement
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Statut</h4>
                      <Badge variant="outline" className="text-xs">
                        {folder.status || 'Non spécifié'}
                      </Badge>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Étape du deal</h4>
                      <Badge variant="outline" className="text-xs">
                        {folder.deal_stage || 'Non spécifié'}
                      </Badge>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Investissement cible</h4>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 text-slate-400 mr-2" />
                        <span className="text-slate-600">
                          {folder.target_investment ? `${folder.target_investment.toLocaleString()} €` : 'Non spécifié'}
                        </span>
                      </div>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Géographie</h4>
                      <div className="flex items-center">
                        <MapPin className="h-4 w-4 text-slate-400 mr-2" />
                        <span className="text-slate-600">{folder.geography || 'Non spécifié'}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Documents for Analysis */}
              {(documents || []).length > 0 && (
                <Card className="card-modern">
                  <CardHeader>
                    <CardTitle className="text-xl font-semibold text-slate-800 flex items-center">
                      <FileSearch className="h-5 w-5 mr-2 text-indigo-600" />
                      Documents pour analyse
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {(documents || []).slice(0, 5).map((document) => (
                        <div key={document.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <FileText className="h-4 w-4 text-slate-400" />
                            <div>
                              <p className="text-sm font-medium text-slate-800">{document.name}</p>
                              <div className="text-xs text-slate-500 flex items-center gap-2">
                                {getStatusBadge(document.status)}
                                {document.file_type && <span>• {document.file_type}</span>}
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-1">
                            {document.status === 'processed' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleSummarizeDocument(document)}
                                  disabled={isSummarizing}
                                >
                                  {isSummarizing ? <Loader2 className="h-3 w-3 animate-spin" /> : <BookOpen className="h-3 w-3" />}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleAskQuestion(document)}
                                >
                                  <MessageSquare className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                            {document.status === 'processing' && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleProcessDocument(document.id)}
                              >
                                <Brain className="h-3 w-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                    {(documents || []).length > 5 && (
                      <Button
                        asChild
                        variant="outline"
                        className="w-full"
                      >
                        <Link to={`/folders/${folder.id}/documents`}>
                          Voir tous les documents ({(documents || []).length})
                        </Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Right Column - Stats and Actions */}
            <div className="space-y-4">
              {/* Quick Stats */}
              <Card className="card-modern">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-slate-800">Statistiques</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <FileText className="h-5 w-5 text-blue-600 mr-3" />
                      <span className="text-slate-600">Documents</span>
                    </div>
                    <Badge className="bg-blue-100 text-blue-800">
                      {(documents || []).length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <BarChart3 className="h-5 w-5 text-emerald-600 mr-3" />
                      <span className="text-slate-600">Analyses</span>
                    </div>
                    <Badge className="bg-emerald-100 text-emerald-800">
                      {analyses.length}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Clock className="h-5 w-5 text-amber-600 mr-3" />
                      <span className="text-slate-600">Dernière mise à jour</span>
                    </div>
                    <span className="text-sm text-slate-500">
                      {folder.updated_at ? formatDate(folder.updated_at) : 'Jamais'}
                    </span>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="card-modern">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-semibold text-slate-800">Actions rapides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    asChild
                    className="w-full justify-start bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700"
                  >
                    <Link to={`/folders/${folder.id}/documents`}>
                      <FileText className="h-4 w-4 mr-2" />
                      Gérer les documents
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    className="w-full justify-start border-slate-200 hover:bg-slate-50"
                  >
                    <Link to={`/folders/${folder.id}/analyses`}>
                      <Brain className="h-4 w-4 mr-2" />
                      Analyses IA
                    </Link>
                  </Button>
                </CardContent>
              </Card>


            </div>
          </div>

          {/* Delete Modal */}
          <Dialog open={showDeleteModal} onOpenChange={setShowDeleteModal}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="text-xl font-semibold text-slate-800">Supprimer le dossier</DialogTitle>
              </DialogHeader>
              <div className="space-y-6">
                <p className="text-slate-600">
                  Êtes-vous sûr de vouloir supprimer ce dossier ? Cette action est irréversible.
                </p>
                <div>
                  <Label htmlFor="confirm-name" className="text-sm font-medium text-slate-700">
                    Tapez le nom du dossier pour confirmer : <strong>{folder.name}</strong>
                  </Label>
                  <Input
                    id="confirm-name"
                    value={deleteConfirmName}
                    onChange={(e) => setDeleteConfirmName(e.target.value)}
                    placeholder={folder.name}
                    className="input-modern"
                  />
                </div>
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
                    disabled={deleteConfirmName !== folder.name}
                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Supprimer
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

        </div>
      </div>
    </div>
  );
};

export default FolderDetail;
