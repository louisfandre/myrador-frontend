import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { MessageCircle, RefreshCw, Download } from 'lucide-react';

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
  conversations?: any[];
}

interface AgentAnalysisModalProps {
  analysis: AgentAnalysis | null;
  isOpen: boolean;
  onClose: () => void;
  onChat: (analysis: AgentAnalysis) => void;
  onRegenerate?: (analysis: AgentAnalysis) => void;
}

const AgentAnalysisModal: React.FC<AgentAnalysisModalProps> = ({
  analysis,
  isOpen,
  onClose,
  onChat,
  onRegenerate
}) => {
  const [activeTab, setActiveTab] = useState<'content' | 'insights' | 'recommendations'>('content');

  if (!analysis) return null;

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
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([analysis.content], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${analysis.title}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <DialogTitle className="text-xl font-semibold">{analysis.title}</DialogTitle>
              <div className="flex items-center gap-2">
                <Badge className={getAgentTypeColor(analysis.agent_type)}>
                  {getAgentTypeLabel(analysis.agent_type)}
                </Badge>
                <span className="text-sm text-gray-500">
                  {formatDate(analysis.created_at)}
                </span>
                {analysis.confidence_score && (
                  <Badge variant="outline">
                    Confiance: {analysis.confidence_score}
                  </Badge>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownload}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                Télécharger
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
                  variant="outline"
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
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b mb-4">
            <button
              className={`px-4 py-2 text-sm font-medium ${
                activeTab === 'content'
                  ? 'border-b-2 border-blue-500 text-blue-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
              onClick={() => setActiveTab('content')}
            >
              Contenu
            </button>
            {analysis.key_insights && analysis.key_insights.length > 0 && (
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTab === 'insights'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('insights')}
              >
                Points Clés
              </button>
            )}
            {analysis.recommendations && analysis.recommendations.length > 0 && (
              <button
                className={`px-4 py-2 text-sm font-medium ${
                  activeTab === 'recommendations'
                    ? 'border-b-2 border-blue-500 text-blue-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('recommendations')}
              >
                Recommandations
              </button>
            )}
          </div>

          {/* Content */}
          <div className="overflow-y-auto max-h-96">
            {activeTab === 'content' && (
              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap text-sm leading-relaxed">
                  {analysis.content}
                </div>
              </div>
            )}

            {activeTab === 'insights' && analysis.key_insights && (
              <div className="space-y-3">
                {analysis.key_insights.map((insight, index) => (
                  <div key={index} className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm">{insight}</p>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'recommendations' && analysis.recommendations && (
              <div className="space-y-3">
                {analysis.recommendations.map((recommendation, index) => (
                  <div key={index} className="p-3 bg-green-50 rounded-lg">
                    <p className="text-sm">{recommendation}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AgentAnalysisModal;
