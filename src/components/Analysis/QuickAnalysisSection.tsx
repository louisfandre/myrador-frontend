import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Brain, 
  BarChart3, 
  TrendingUp, 
  Calculator, 
  Play, 
  Clock,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { apiService } from '../../services/api';

interface Agent {
  id: number;
  name: string;
  agent_type: string;
  status?: string;
  is_active?: boolean;
}

interface Analysis {
  id: number;
  title: string;
  agent_type: string;
  status: string;
  created_at: string;
  result?: string;
}

interface QuickAnalysisSectionProps {
  folderId: number;
}

const QuickAnalysisSection: React.FC<QuickAnalysisSectionProps> = ({ folderId }) => {
  const navigate = useNavigate();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [recentAnalyses, setRecentAnalyses] = useState<Analysis[]>([]);
  const [isRunningAnalysis, setIsRunningAnalysis] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [folderId]);

  const loadData = async () => {
    try {
      const [agentsData, analysesData] = await Promise.all([
        apiService.getAgents(folderId),
        apiService.getAgentAnalyses(folderId)
      ]);
      
      setAgents(agentsData || []);
      setRecentAnalyses((analysesData || []).slice(0, 3)); // Dernières 3 analyses
    } catch (error) {
      console.error('Erreur chargement données:', error);
    } finally {
      setLoading(false);
    }
  };

  const getAgentTypeIcon = (agentType: string) => {
    switch (agentType) {
      case 'market_analyst': return TrendingUp;
      case 'valuation_analyst': return Calculator;
      case 'financial_analyst': return BarChart3;
      default: return Brain;
    }
  };

  const getAgentTypeColor = (agentType: string) => {
    switch (agentType) {
      case 'market_analyst': return 'bg-blue-500';
      case 'valuation_analyst': return 'bg-green-500';
      case 'financial_analyst': return 'bg-purple-500';
      default: return 'bg-orange-500';
    }
  };

  const getAgentTypeLabel = (agentType: string) => {
    switch (agentType) {
      case 'market_analyst': return 'Analyse de marché';
      case 'valuation_analyst': return 'Valorisation';
      case 'financial_analyst': return 'Analyse financière';
      default: return 'Analyse personnalisée';
    }
  };

  const handleRunAnalysis = async (agentType: string) => {
    setIsRunningAnalysis(true);
    try {
      const analysisData = {
        title: `Analyse ${getAgentTypeLabel(agentType)} - ${new Date().toLocaleString()}`,
        agent_type: agentType,
        user_context: "Analyse complète du dossier",
        additional_inputs: ""
      };

      await apiService.createAgentAnalysis(folderId, analysisData);
      
      // Recharger les analyses
      await loadData();
      
      // Naviguer vers la page des analyses
      navigate(`/folders/${folderId}/analyses`);
      
    } catch (error) {
      console.error('Erreur lors de l\'analyse:', error);
      alert('Erreur lors de la création de l\'analyse. Veuillez réessayer.');
    } finally {
      setIsRunningAnalysis(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Card className="card-modern">
        <CardContent className="p-6">
          <div className="flex items-center justify-center">
            <Clock className="h-5 w-5 animate-spin mr-2" />
            <span>Chargement des agents...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="card-modern">
      <CardHeader>
        <CardTitle className="text-xl font-semibold text-slate-800 flex items-center">
          <Sparkles className="h-5 w-5 mr-2 text-purple-600" />
          Analyses rapides
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Agents disponibles */}
        <div>
          <h4 className="text-sm font-semibold text-slate-700 mb-3">Agents disponibles</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {agents.filter(agent => agent.is_active).map((agent) => {
              const IconComponent = getAgentTypeIcon(agent.agent_type);
              const colorClass = getAgentTypeColor(agent.agent_type);
              
              return (
                <div
                  key={agent.id}
                  className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${colorClass}`}>
                      <IconComponent className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-800">
                        {getAgentTypeLabel(agent.agent_type)}
                      </div>
                      <div className="text-xs text-slate-500">{agent.name}</div>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleRunAnalysis(agent.agent_type)}
                    disabled={isRunningAnalysis}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isRunningAnalysis ? (
                      <Clock className="h-3 w-3 animate-spin" />
                    ) : (
                      <Play className="h-3 w-3" />
                    )}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Analyses récentes */}
        {recentAnalyses.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-semibold text-slate-700">Analyses récentes</h4>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(`/folders/${folderId}/analyses`)}
                className="text-blue-600 hover:text-blue-700"
              >
                Voir toutes
                <ArrowRight className="h-3 w-3 ml-1" />
              </Button>
            </div>
            <div className="space-y-2">
              {recentAnalyses.map((analysis) => {
                const agentType = analysis.agent_type;
                const IconComponent = getAgentTypeIcon(agentType);
                const colorClass = getAgentTypeColor(agentType);
                
                return (
                  <div
                    key={analysis.id}
                    className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/folders/${folderId}/analyses`)}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`p-2 rounded-lg ${colorClass}`}>
                        <IconComponent className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-slate-800 truncate">
                          {analysis.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          {formatDate(analysis.created_at)}
                        </div>
                      </div>
                    </div>
                    <Badge 
                      variant={analysis.status === 'completed' ? 'default' : 'secondary'}
                      className="text-xs"
                    >
                      {analysis.status === 'completed' ? 'Terminée' : 'En cours'}
                    </Badge>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Message si aucun agent */}
        {agents.length === 0 && (
          <div className="text-center py-6">
            <Brain className="h-12 w-12 text-slate-400 mx-auto mb-3" />
            <h4 className="text-sm font-semibold text-slate-700 mb-2">Aucun agent configuré</h4>
            <p className="text-xs text-slate-500 mb-4">
              Configurez des agents d'analyse pour ce dossier
            </p>
            <Button
              size="sm"
              onClick={() => navigate(`/folders/${folderId}/agents`)}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Configurer les agents
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default QuickAnalysisSection;
