import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { 
  Settings, 
  Plus, 
  Edit, 
  Trash2, 
  Play, 
  Pause, 
  TestTube,
  Brain,
  Globe,
  Database,
  Code,
  Zap
} from 'lucide-react';
import AgentConfiguration from '../components/Agents/AgentConfiguration';

interface Agent {
  id: number;
  name: string;
  description: string;
  agent_type: 'market_analyst' | 'valuation_analyst' | 'financial_analyst' | 'custom';
  model: string;
  temperature: number;
  max_tokens: number;
  tools: any[];
  instructions: string;
  is_active: boolean;
  folder_id: number;
  created_at: string;
  updated_at?: string;
  openai_assistant_id?: string;
  openai_vector_store_id?: string;
}

const AgentManagement: React.FC = () => {
  const { folderId } = useParams<{ folderId: string }>();
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showConfig, setShowConfig] = useState(false);
  const [editingAgent, setEditingAgent] = useState<Agent | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const baseURL = 'https://myrador-api-5e3fe15df777.herokuapp.com/api/v1';

  const loadAgents = async () => {
    try {
      const response = await fetch(`${baseURL}/agents/folders/${folderId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });

      if (response.ok) {
        const agentsData = await response.json();
        setAgents(agentsData);
      } else {
        console.error('Erreur chargement agents:', response.statusText);
      }
    } catch (error) {
      console.error('Erreur chargement agents:', error);
    }
  };

  const createAgent = async (config: any) => {
    try {
      const response = await fetch(`${baseURL}/agents`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        await loadAgents();
        setShowConfig(false);
        setIsCreating(false);
        setEditingAgent(null);
      } else {
        throw new Error('Erreur lors de la création de l\'agent');
      }
    } catch (error) {
      console.error('Erreur création agent:', error);
      alert('Erreur lors de la création de l\'agent');
    }
  };

  const updateAgent = async (config: any) => {
    try {
      const response = await fetch(`${baseURL}/agents/${config.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        await loadAgents();
        setShowConfig(false);
        setEditingAgent(null);
      } else {
        throw new Error('Erreur lors de la mise à jour de l\'agent');
      }
    } catch (error) {
      console.error('Erreur mise à jour agent:', error);
      alert('Erreur lors de la mise à jour de l\'agent');
    }
  };

  const deleteAgent = async (agentId: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet agent ?')) return;

    try {
      const response = await fetch(`${baseURL}/agents/${agentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });

      if (response.ok) {
        await loadAgents();
      } else {
        throw new Error('Erreur lors de la suppression de l\'agent');
      }
    } catch (error) {
      console.error('Erreur suppression agent:', error);
      alert('Erreur lors de la suppression de l\'agent');
    }
  };

  const toggleAgentStatus = async (agentId: number, isActive: boolean) => {
    try {
      const response = await fetch(`${baseURL}/agents/${agentId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({ is_active: isActive })
      });

      if (response.ok) {
        await loadAgents();
      } else {
        throw new Error('Erreur lors de la mise à jour du statut');
      }
    } catch (error) {
      console.error('Erreur mise à jour statut:', error);
      alert('Erreur lors de la mise à jour du statut');
    }
  };

  const testAgent = async (config: any) => {
    try {
      const response = await fetch(`${baseURL}/agents/test`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify(config)
      });

      if (response.ok) {
        const result = await response.json();
        alert(`Test réussi ! Réponse: ${result.message}`);
      } else {
        throw new Error('Erreur lors du test de l\'agent');
      }
    } catch (error) {
      console.error('Erreur test agent:', error);
      alert('Erreur lors du test de l\'agent');
    }
  };

  useEffect(() => {
    if (folderId) {
      loadAgents();
    }
  }, [folderId]);

  const getAgentTypeIcon = (type: string) => {
    switch (type) {
      case 'market_analyst': return Globe;
      case 'valuation_analyst': return Database;
      case 'financial_analyst': return Code;
      default: return Brain;
    }
  };

  const getAgentTypeColor = (type: string) => {
    switch (type) {
      case 'market_analyst': return 'bg-blue-500';
      case 'valuation_analyst': return 'bg-green-500';
      case 'financial_analyst': return 'bg-purple-500';
      default: return 'bg-orange-500';
    }
  };

  if (showConfig) {
    return (
      <AgentConfiguration
        folderId={parseInt(folderId!)}
        onSave={editingAgent ? updateAgent : createAgent}
        onTest={testAgent}
        initialConfig={editingAgent || undefined}
        isEditing={!!editingAgent}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestion des Agents</h1>
            <p className="text-gray-600 mt-2">Dossier {folderId} - {agents.length} agents configurés</p>
          </div>
          <div className="flex space-x-3">
            <Button
              onClick={() => {
                setIsCreating(true);
                setEditingAgent(null);
                setShowConfig(true);
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Nouvel agent
            </Button>
          </div>
        </div>

        {/* Agents Grid */}
        {agents.length === 0 ? (
          <Card className="p-8 text-center">
            <Brain className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">Aucun agent configuré</h3>
            <p className="text-gray-600 mb-4">Créez votre premier agent d'analyse pour ce dossier.</p>
            <Button
              onClick={() => {
                setIsCreating(true);
                setEditingAgent(null);
                setShowConfig(true);
              }}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Créer un agent
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => {
              const IconComponent = getAgentTypeIcon(agent.agent_type);
              const colorClass = getAgentTypeColor(agent.agent_type);
              
              return (
                <Card key={agent.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className={`p-2 rounded-lg ${colorClass}`}>
                          <IconComponent className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{agent.name}</CardTitle>
                          <Badge variant={agent.is_active ? "default" : "secondary"}>
                            {agent.is_active ? 'Actif' : 'Inactif'}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => toggleAgentStatus(agent.id, !agent.is_active)}
                        >
                          {agent.is_active ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => {
                            setEditingAgent(agent);
                            setShowConfig(true);
                          }}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => deleteAgent(agent.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 text-sm mb-4">{agent.description}</p>
                    
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Modèle:</span>
                        <span className="font-medium">{agent.model}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Température:</span>
                        <span className="font-medium">{agent.temperature}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Tokens max:</span>
                        <span className="font-medium">{agent.max_tokens}</span>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Outils activés:</span>
                        <div className="flex space-x-1">
                          {agent.tools?.filter(tool => tool.enabled).map((tool, index) => (
                            <Zap key={index} className="h-4 w-4 text-green-500" />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => testAgent(agent)}
                          className="flex-1"
                        >
                          <TestTube className="h-4 w-4 mr-1" />
                          Tester
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingAgent(agent);
                            setShowConfig(true);
                          }}
                          className="flex-1"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Modifier
                        </Button>
                      </div>
                      
                      {agent.instructions && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                          <div className="text-xs text-gray-500 mb-2">Instructions spécialisées :</div>
                          <div className="text-xs text-gray-700 max-h-20 overflow-y-auto">
                            {agent.instructions.substring(0, 200)}
                            {agent.instructions.length > 200 && '...'}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AgentManagement;
