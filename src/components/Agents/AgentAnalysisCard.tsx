import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { MessageCircle, Eye, RefreshCw } from 'lucide-react';

interface AgentAnalysis {
  id: number;
  title: string;
  agent_type: 'market_analyst' | 'valuation_analyst' | 'financial_analyst';
  content: string;
  summary?: string;
  created_at: string;
  agent_name?: string;
}

interface AgentAnalysisCardProps {
  analysis: AgentAnalysis;
  onView: (analysis: AgentAnalysis) => void;
  onChat: (analysis: AgentAnalysis) => void;
  onRegenerate?: (analysis: AgentAnalysis) => void;
}

const AgentAnalysisCard: React.FC<AgentAnalysisCardProps> = ({
  analysis,
  onView,
  onChat,
  onRegenerate
}) => {
  const getAgentTypeLabel = (type: string) => {
    switch (type) {
      case 'market_analyst':
        return 'Analyse de Marché';
      case 'valuation_analyst':
        return 'Valorisation';
      case 'financial_analyst':
        return 'Analyse Financière';
      default:
        return type;
    }
  };

  const getAgentTypeColor = (type: string) => {
    switch (type) {
      case 'market_analyst':
        return 'bg-blue-100 text-blue-800';
      case 'valuation_analyst':
        return 'bg-green-100 text-green-800';
      case 'financial_analyst':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="text-lg font-semibold">{analysis.title}</CardTitle>
            <div className="flex items-center gap-2">
              <Badge className={getAgentTypeColor(analysis.agent_type)}>
                {getAgentTypeLabel(analysis.agent_type)}
              </Badge>
              <span className="text-sm text-gray-500">
                {formatDate(analysis.created_at)}
              </span>
            </div>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="pt-0">
        <div className="space-y-3">
          {analysis.summary && (
            <p className="text-sm text-gray-600 line-clamp-3">
              {analysis.summary}
            </p>
          )}
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onView(analysis)}
              className="flex items-center gap-2"
            >
              <Eye className="h-4 w-4" />
              Voir l'analyse
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => onChat(analysis)}
              className="flex items-center gap-2"
            >
              <MessageCircle className="h-4 w-4" />
              Discuter
            </Button>
            
            {onRegenerate && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onRegenerate(analysis)}
                className="flex items-center gap-2"
              >
                <RefreshCw className="h-4 w-4" />
                Régénérer
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AgentAnalysisCard;
