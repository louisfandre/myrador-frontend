import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Badge } from '../ui/badge';
import { Brain, Send, Loader2 } from 'lucide-react';

interface AgentAnalysisRequestProps {
  folderId: number;
  onAnalysisCreated: (analysis: any) => void;
  isLoading?: boolean;
}

const AgentAnalysisRequest: React.FC<AgentAnalysisRequestProps> = ({
  folderId,
  onAnalysisCreated,
  isLoading = false
}) => {
  const [agentType, setAgentType] = useState<'market_analyst' | 'valuation_analyst' | 'financial_analyst'>('market_analyst');
  const [title, setTitle] = useState('');
  const [context, setContext] = useState('');
  const [additionalInputs, setAdditionalInputs] = useState('');

  const agentTypes = [
    {
      value: 'market_analyst',
      label: 'Analyse de Marché',
      description: 'Analyse du marché, concurrence, SWOT, élasticité prix',
      color: 'bg-blue-100 text-blue-800'
    },
    {
      value: 'valuation_analyst',
      label: 'Valorisation',
      description: 'Calcul de valorisation par plusieurs méthodes',
      color: 'bg-green-100 text-green-800'
    },
    {
      value: 'financial_analyst',
      label: 'Analyse Financière',
      description: 'Santé financière, ratios, recommandations',
      color: 'bg-purple-100 text-purple-800'
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      alert('Veuillez saisir un titre pour l\'analyse');
      return;
    }

    try {
      // Use the production API base URL
      const baseURL = 'https://myrador-api-5e3fe15df777.herokuapp.com/api/v1';
      
      const response = await fetch(`${baseURL}/agents/folders/${folderId}/analyses`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          agent_type: agentType,
          title: title.trim(),
          user_context: context.trim() || undefined,
          additional_inputs: additionalInputs.trim() || undefined
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('API Error:', errorText);
        throw new Error('Erreur lors de la création de l\'analyse');
      }

      const analysis = await response.json();
      onAnalysisCreated(analysis);

      // Reset form
      setTitle('');
      setContext('');
      setAdditionalInputs('');
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la création de l\'analyse');
    }
  };

  const selectedAgent = agentTypes.find(agent => agent.value === agentType);

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          Nouvelle Analyse IA
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Agent Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="agent-type">Type d'agent</Label>
            <Select value={agentType} onValueChange={(value: any) => setAgentType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez un type d'agent" />
              </SelectTrigger>
              <SelectContent>
                {agentTypes.map((agent) => (
                  <SelectItem key={agent.value} value={agent.value}>
                    <div className="flex items-center gap-2">
                      <Badge className={agent.color}>
                        {agent.label}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedAgent && (
              <p className="text-sm text-gray-600">{selectedAgent.description}</p>
            )}
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Titre de l'analyse *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Analyse de marché Q1 2024"
              required
            />
          </div>

          {/* Context */}
          <div className="space-y-2">
            <Label htmlFor="context">Contexte (optionnel)</Label>
            <Textarea
              id="context"
              value={context}
              onChange={(e) => setContext(e.target.value)}
              placeholder="Fournissez un contexte spécifique pour cette analyse..."
              rows={3}
            />
          </div>

          {/* Additional Inputs */}
          <div className="space-y-2">
            <Label htmlFor="additional-inputs">Inputs supplémentaires (optionnel)</Label>
            <Textarea
              id="additional-inputs"
              value={additionalInputs}
              onChange={(e) => setAdditionalInputs(e.target.value)}
              placeholder="Informations complémentaires, hypothèses particulières..."
              rows={3}
            />
          </div>

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full"
            disabled={isLoading || !title.trim()}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Création en cours...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Lancer l'analyse
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default AgentAnalysisRequest;
