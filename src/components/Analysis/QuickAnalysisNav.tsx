import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { 
  Brain, 
  TrendingUp, 
  DollarSign, 
  BarChart3, 
  Play,
  Clock,
  CheckCircle
} from 'lucide-react';

interface Agent {
  id: number;
  name: string;
  agent_type: string;
  status?: string;
  is_active?: boolean;
}

interface QuickAnalysisNavProps {
  folderId: number;
  folderName: string;
  agents: Agent[];
  onRunAnalysis: (agentType: string) => void;
  isRunningAnalysis: boolean;
}

const QuickAnalysisNav: React.FC<QuickAnalysisNavProps> = ({
  folderId,
  folderName,
  agents,
  onRunAnalysis,
  isRunningAnalysis
}) => {
  const getAgentIcon = (agentType: string) => {
    switch (agentType) {
      case 'market_analyst':
        return <TrendingUp className="h-5 w-5" />;
      case 'valuation_analyst':
        return <DollarSign className="h-5 w-5" />;
      case 'financial_analyst':
        return <BarChart3 className="h-5 w-5" />;
      default:
        return <Brain className="h-5 w-5" />;
    }
  };

  const getAgentLabel = (agentType: string) => {
    switch (agentType) {
      case 'market_analyst':
        return 'Analyse de Marché';
      case 'valuation_analyst':
        return 'Valorisation';
      case 'financial_analyst':
        return 'Analyse Financière';
      default:
        return 'Analyse';
    }
  };

  const getAgentDescription = (agentType: string) => {
    switch (agentType) {
      case 'market_analyst':
        return 'Analyse du marché, concurrence, SWOT, élasticité-prix';
      case 'valuation_analyst':
        return 'Valorisation par multiples, DCF, actifs nets';
      case 'financial_analyst':
        return 'Ratios financiers, santé de l\'entreprise, recommandations';
      default:
        return 'Analyse personnalisée';
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analyses IA</h2>
          <p className="text-gray-600">Dossier: {folderName}</p>
        </div>
        <Link to={`/folders/${folderId}/agents`}>
          <Button variant="outline">
            <Brain className="h-4 w-4 mr-2" />
            Gérer les agents
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {agents.map((agent) => (
          <Card key={agent.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center space-x-2">
                {getAgentIcon(agent.agent_type)}
                <span className="text-lg">{getAgentLabel(agent.agent_type)}</span>
                <Badge 
                  variant={agent.is_active ? "default" : "secondary"}
                  className="ml-auto"
                >
                  {agent.is_active ? (
                    <CheckCircle className="h-3 w-3 mr-1" />
                  ) : (
                    <Clock className="h-3 w-3 mr-1" />
                  )}
                  {agent.is_active ? 'Actif' : 'Inactif'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 mb-4">
                {getAgentDescription(agent.agent_type)}
              </p>
              
              <div className="space-y-2">
                <Button
                  onClick={() => onRunAnalysis(agent.agent_type)}
                  disabled={!agent.is_active || isRunningAnalysis}
                  className="w-full"
                  size="sm"
                >
                  {isRunningAnalysis ? (
                    <>
                      <Clock className="h-4 w-4 mr-2 animate-spin" />
                      Analyse en cours...
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Lancer l'analyse
                    </>
                  )}
                </Button>
                
                <Link to={`/folders/${folderId}/agents`}>
                  <Button variant="outline" size="sm" className="w-full">
                    Configurer
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {agents.length === 0 && (
        <Card className="text-center py-8">
          <CardContent>
            <Brain className="h-12 w-12 mx-auto text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Aucun agent configuré
            </h3>
            <p className="text-gray-600 mb-4">
              Configurez des agents d'analyse pour commencer à analyser vos documents.
            </p>
            <Link to={`/folders/${folderId}/agents`}>
              <Button>
                <Brain className="h-4 w-4 mr-2" />
                Configurer les agents
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default QuickAnalysisNav;
