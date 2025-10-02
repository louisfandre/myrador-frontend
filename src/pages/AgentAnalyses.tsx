import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Loader2, Brain, MessageCircle, Settings, Plus, Cog, ArrowLeft } from 'lucide-react';
import AgentAnalysisCard from '../components/Agents/AgentAnalysisCard';
import AgentAnalysisModal from '../components/Agents/AgentAnalysisModal';
import ConversationModal from '../components/Agents/ConversationModal';
import AgentAnalysisRequest from '../components/Agents/AgentAnalysisRequest';
import QuickAnalysisNav from '../components/Analysis/QuickAnalysisNav';
import Breadcrumb from '../components/Layout/Breadcrumb';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Input } from '../components/ui/input';
import { Link } from 'react-router-dom';
import { apiService } from '../services/api';

interface AgentAnalysis {
  id: number;
  title: string;
  agent_type: 'market_analyst' | 'valuation_analyst' | 'financial_analyst';
  content: string;
  summary?: string;
  key_insights?: string[];
  recommendations?: string[];
  confidence_score?: string;
  created_at: string;
  agent_name?: string;
  folder_id: number;
  openai_thread_id?: string;
  openai_run_id?: string;
  conversations?: Conversation[];
}

interface Conversation {
  id: number;
  title: string;
  messages: Message[];
  created_at: string;
}

interface Message {
  id: number;
  content: string;
  role: 'user' | 'assistant';
  created_at: string;
  sent_by: string;
  is_ai_generated?: boolean;
}

interface Agent {
  id: number;
  name: string;
  agent_type: string;
  status: string;
  openai_assistant_id: string;
  openai_vector_store_id: string;
  folder_id: number;
  created_at: string;
}

const AgentAnalyses: React.FC = () => {
  const { folderId } = useParams<{ folderId: string }>();
  const [analyses, setAnalyses] = useState<AgentAnalysis[]>([]);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConfiguring, setIsConfiguring] = useState(false);
  const [isRunningAnalysis, setIsRunningAnalysis] = useState(false);
  const [selectedAnalysis, setSelectedAnalysis] = useState<AgentAnalysis | null>(null);
  const [isAnalysisModalOpen, setIsAnalysisModalOpen] = useState(false);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [isConversationModalOpen, setIsConversationModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [agentTypeFilter, setAgentTypeFilter] = useState<string>('all');
  const [filteredAnalyses, setFilteredAnalyses] = useState<AgentAnalysis[]>([]);

  const baseURL = 'https://myrador-api-5e3fe15df777.herokuapp.com/api/v1';

  const loadAgents = async () => {
    try {
      const agentsData = await apiService.getAgents(parseInt(folderId || '0'));
      setAgents(agentsData);
      console.log('✅ Agents chargés:', agentsData.length);
    } catch (error) {
      console.error('❌ Erreur chargement agents:', error);
      setAgents([]);
    }
  };

  const loadAnalyses = async () => {
    try {
      const data = await apiService.getAgentAnalyses(parseInt(folderId || '0'));
      setAnalyses(data);
      console.log('✅ Analyses chargées:', data.length);
    } catch (error) {
      console.error('❌ Erreur chargement analyses:', error);
      setAnalyses([]);
    }
  };

  const setupAgents = async () => {
    try {
      setIsConfiguring(true);
      const response = await fetch(`${baseURL}/agents/folders/${folderId}/setup`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });

      if (response.ok) {
        alert('Configuration des agents lancée ! Rechargement en cours...');
        // Attendre 3 secondes puis recharger
        setTimeout(async () => {
          await loadAgents();
          await loadAnalyses();
          setIsConfiguring(false);
        }, 3000);
      } else {
        throw new Error('Erreur lors de la configuration des agents');
      }
    } catch (error) {
      console.error('❌ Erreur configuration agents:', error);
      alert('Erreur lors de la configuration des agents');
      setIsConfiguring(false);
    }
  };

  const filterAnalyses = () => {
    if (agentTypeFilter === 'all') {
      setFilteredAnalyses(analyses);
    } else {
      setFilteredAnalyses(analyses.filter(analysis => analysis.agent_type === agentTypeFilter));
    }
  };

  useEffect(() => {
    if (folderId) {
      const loadData = async () => {
        setIsLoading(true);
        await loadAgents();
        await loadAnalyses();
        setIsLoading(false);
      };
      loadData();
    }
  }, [folderId]);

  useEffect(() => {
    filterAnalyses();
  }, [analyses, agentTypeFilter]);

  const handleAnalysisClick = (analysis: AgentAnalysis) => {
    setSelectedAnalysis(analysis);
    setIsAnalysisModalOpen(true);
  };

  const handleConversationClick = (conversation: Conversation | null) => {
    if (conversation) {
      setSelectedConversation(conversation);
      setIsConversationModalOpen(true);
    } else {
      alert("Pas de conversation existante pour cette analyse.");
    }
  };

  const sendMessage = async (conversationId: number, message: string) => {
    try {
      const response = await fetch(`${baseURL}/agents/analyses/${conversationId}/conversations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({ message: message })
      });

      if (response.ok) {
        loadAnalyses();
      } else {
        throw new Error('Erreur lors de l\'envoi du message');
      }
    } catch (error) {
      console.error('❌ Erreur envoi message:', error);
      alert('Erreur lors de l\'envoi du message');
    }
  };

  const handleAnalysisCreated = (newAnalysis: AgentAnalysis) => {
    setAnalyses(prev => [...prev, newAnalysis]);
    setIsRequestModalOpen(false);
    setSelectedAnalysis(newAnalysis);
    setIsAnalysisModalOpen(true);
  };

  const handleRunAnalysis = async (agentType: string) => {
    setIsRunningAnalysis(true);
    try {
      // Créer une vraie analyse avec l'API
      const analysisData = {
        title: `Analyse ${agentType} - ${new Date().toLocaleString()}`,
        agent_type: agentType,
        user_context: "Analyse complète du dossier",
        additional_inputs: ""
      };

      const newAnalysis = await apiService.createAgentAnalysis(
        parseInt(folderId || '0'), 
        analysisData
      );
      
      // Ajouter l'analyse à la liste
      setAnalyses(prev => [newAnalysis, ...prev]);
      setSelectedAnalysis(newAnalysis);
      setIsAnalysisModalOpen(true);
      
      // Recharger les analyses pour avoir les résultats mis à jour
      setTimeout(() => {
        loadAnalyses();
      }, 2000);
      
    } catch (error) {
      console.error('Erreur lors de l\'analyse:', error);
      // Afficher un message d'erreur à l'utilisateur
      alert('Erreur lors de la création de l\'analyse. Veuillez réessayer.');
    } finally {
      setIsRunningAnalysis(false);
    }
  };

  if (!folderId) {
    return <div className="p-6 text-center">Dossier non spécifié.</div>;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
          <p className="text-lg">Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb Navigation */}
        <Breadcrumb 
          items={[
            { label: 'Tableau de bord', path: '/' },
            { label: 'Dossiers', path: '/folders' },
            { label: `Dossier ${folderId}`, path: `/folders/${folderId}` },
            { label: 'Analyses IA', path: `/folders/${folderId}/analyses` }
          ]}
        />

        {/* Quick Analysis Navigation */}
        <QuickAnalysisNav
          folderId={parseInt(folderId)}
          folderName={`Dossier ${folderId}`}
          agents={agents}
          onRunAnalysis={handleRunAnalysis}
          isRunningAnalysis={isRunningAnalysis}
        />

        {/* Header */}
        <div className="flex items-center justify-between mb-8 mt-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Analyses réalisées</h1>
            <p className="text-gray-600 mt-2">{analyses.length} analyses disponibles</p>
          </div>
          <div className="flex space-x-3">
            <Link to={`/folders/${folderId}/agents`}>
              <Button variant="outline">
                <Cog className="h-4 w-4 mr-2" />
                Gérer les agents
              </Button>
            </Link>
            <Button 
              onClick={() => loadAgents()} 
              variant="outline"
              disabled={isConfiguring}
            >
              <Settings className="h-4 w-4 mr-2" />
              Recharger les agents
            </Button>
            <Button 
              onClick={setupAgents} 
              disabled={isConfiguring}
              className="bg-green-600 hover:bg-green-700"
            >
              {isConfiguring ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Settings className="h-4 w-4 mr-2" />
              )}
              {isConfiguring ? 'Configuration...' : 'Configurer les agents'}
            </Button>
            <Button 
              onClick={() => setIsRequestModalOpen(true)} 
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle analyse
            </Button>
          </div>
        </div>

        {/* Agents Status */}
        {agents.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="h-5 w-5 mr-2 text-green-600" />
                Agents configurés ({agents.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {agents.map((agent) => (
                  <div key={agent.id} className="p-3 bg-gray-50 rounded-lg">
                    <h4 className="font-medium text-gray-900">{agent.name}</h4>
                    <p className="text-sm text-gray-600 capitalize">{agent.agent_type.replace('_', ' ')}</p>
                    <p className="text-xs text-green-600 mt-1">✓ {agent.status}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Analyses */}
        <Tabs defaultValue="all" className="w-full">
          <div className="flex items-center justify-between mb-4">
            <TabsList>
              <TabsTrigger value="all" onClick={() => setAgentTypeFilter('all')}>
                Toutes ({analyses.length})
              </TabsTrigger>
              <TabsTrigger value="market_analyst" onClick={() => setAgentTypeFilter('market_analyst')}>
                Market Analyst
              </TabsTrigger>
              <TabsTrigger value="valuation_analyst" onClick={() => setAgentTypeFilter('valuation_analyst')}>
                Valuation Analyst
              </TabsTrigger>
              <TabsTrigger value="financial_analyst" onClick={() => setAgentTypeFilter('financial_analyst')}>
                Financial Analyst
              </TabsTrigger>
            </TabsList>
            <Input
              placeholder="Rechercher des analyses..."
              className="max-w-sm"
            />
          </div>

          <TabsContent value="all">
            {filteredAnalyses.length === 0 ? (
              <Card className="p-8 text-center">
                <Brain className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucune analyse trouvée</h3>
                <p className="text-gray-600 mb-4">Lancez votre première analyse IA pour ce dossier.</p>
                <Button onClick={() => setIsRequestModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Créer une analyse
                </Button>
              </Card>
            ) : (
              <div className="grid gap-6">
                {filteredAnalyses.map((analysis) => (
                  <AgentAnalysisCard
                    key={analysis.id}
                    analysis={analysis}
                    onView={() => handleAnalysisClick(analysis)}
                    onChat={() => handleConversationClick(analysis.conversations?.[0] || null)}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {['market_analyst', 'valuation_analyst', 'financial_analyst'].map((agentType) => (
            <TabsContent key={agentType} value={agentType}>
              {filteredAnalyses.length === 0 ? (
                <Card className="p-8 text-center">
                  <Brain className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    Aucune analyse {agentType.replace('_', ' ')} trouvée
                  </h3>
                  <p className="text-gray-600 mb-4">Lancez une analyse {agentType.replace('_', ' ')} pour ce dossier.</p>
                  <Button onClick={() => setIsRequestModalOpen(true)} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Créer une analyse
                  </Button>
                </Card>
              ) : (
                <div className="grid gap-6">
                  {filteredAnalyses.map((analysis) => (
                    <AgentAnalysisCard
                      key={analysis.id}
                      analysis={analysis}
                      onView={() => handleAnalysisClick(analysis)}
                      onChat={() => handleConversationClick(analysis.conversations?.[0] || null)}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>

        {/* Modals */}
        {isRequestModalOpen && (
          <AgentAnalysisRequest
            onAnalysisCreated={handleAnalysisCreated}
            folderId={parseInt(folderId!)}
          />
        )}

        {selectedAnalysis && (
          <AgentAnalysisModal
            isOpen={isAnalysisModalOpen}
            onClose={() => {
              setIsAnalysisModalOpen(false);
              setSelectedAnalysis(null);
            }}
            analysis={selectedAnalysis}
            onChat={() => handleConversationClick(selectedAnalysis.conversations?.[0] || null)}
          />
        )}

        {selectedConversation && (
          <ConversationModal
            isOpen={isConversationModalOpen}
            onClose={() => {
              setIsConversationModalOpen(false);
              setSelectedConversation(null);
            }}
            analysis={selectedAnalysis}
            conversation={selectedConversation}
            onMessageSent={(conversationId, content) => sendMessage(conversationId, content)}
          />
        )}
      </div>
    </div>
  );
};

export default AgentAnalyses;