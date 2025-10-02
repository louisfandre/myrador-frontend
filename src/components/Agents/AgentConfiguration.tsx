import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Switch } from '../ui/switch';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { 
  Settings, 
  Brain, 
  FileSearch, 
  Globe, 
  Code, 
  Database, 
  Zap,
  Save,
  TestTube,
  Trash2,
  Plus,
  Edit
} from 'lucide-react';

interface AgentConfiguration {
  id?: number;
  name: string;
  description: string;
  agent_type: 'market_analyst' | 'valuation_analyst' | 'financial_analyst' | 'custom';
  model: string;
  temperature: number;
  max_tokens: number;
  tools: AgentTool[];
  instructions: string;
  is_active: boolean;
  folder_id: number;
}

interface AgentTool {
  type: 'file_search' | 'web_search' | 'code_interpreter' | 'function';
  enabled: boolean;
  config?: {
    web_search_enabled?: boolean;
    file_search_enabled?: boolean;
    code_interpreter_enabled?: boolean;
    function_name?: string;
    function_description?: string;
    function_parameters?: any;
  };
}

const AVAILABLE_MODELS = [
  { value: 'gpt-4o', label: 'GPT-4o', description: 'Most capable model' },
  { value: 'gpt-4o-mini', label: 'GPT-4o Mini', description: 'Faster and cheaper' },
  { value: 'gpt-4-turbo', label: 'GPT-4 Turbo', description: 'High performance' },
  { value: 'gpt-3.5-turbo', label: 'GPT-3.5 Turbo', description: 'Fast and efficient' }
];

const AGENT_TYPES = [
  {
    value: 'market_analyst',
    label: 'Market Analyst',
    description: 'Analyzes market trends, competition, and opportunities',
    icon: Globe,
    color: 'bg-blue-500'
  },
  {
    value: 'valuation_analyst', 
    label: 'Valuation Analyst',
    description: 'Performs company valuations and financial modeling',
    icon: Database,
    color: 'bg-green-500'
  },
  {
    value: 'financial_analyst',
    label: 'Financial Analyst', 
    description: 'Analyzes financial statements and performance',
    icon: Code,
    color: 'bg-purple-500'
  },
  {
    value: 'custom',
    label: 'Custom Agent',
    description: 'Create your own specialized agent',
    icon: Brain,
    color: 'bg-orange-500'
  }
];

const DEFAULT_INSTRUCTIONS = {
  market_analyst: `Tu es un expert en analyse de marché pour les fonds d'investissement et banques d'affaires M&A.

MISSION:
Analyser les opportunités d'investissement en capital-risque avec une expertise professionnelle.

COMPÉTENCES:
- Analyse de marché (TAM, SAM, SOM)
- Analyse concurrentielle
- Identification des tendances
- Évaluation des risques marché
- Recommandations stratégiques

MÉTHODOLOGIE:
1. Analyser la taille et la croissance du marché
2. Identifier les acteurs clés et la concurrence
3. Évaluer les barrières à l'entrée
4. Analyser les tendances et disruptions
5. Fournir des recommandations actionnables

STYLE:
- Professionnel et précis
- Basé sur des données concrètes
- Adapté aux investisseurs institutionnels
- Structuré et actionnable`,

  valuation_analyst: `Tu es un expert en valorisation d'entreprises pour les fonds d'investissement.

MISSION:
Évaluer la valeur des entreprises en utilisant diverses méthodes de valorisation.

COMPÉTENCES:
- Valorisation par multiples
- DCF (Discounted Cash Flow)
- Valorisation par comparables
- Analyse de sensibilité
- Modélisation financière

MÉTHODOLOGIE:
1. Analyser les états financiers
2. Projeter les flux de trésorerie
3. Appliquer plusieurs méthodes de valorisation
4. Effectuer des analyses de sensibilité
5. Fournir une fourchette de valorisation

STYLE:
- Rigoureux et méthodique
- Basé sur des calculs précis
- Transparent sur les hypothèses
- Adapté aux professionnels de l'investissement`,

  financial_analyst: `Tu es un expert en analyse financière pour les fonds d'investissement.

MISSION:
Analyser les performances financières et la santé des entreprises.

COMPÉTENCES:
- Analyse des états financiers
- Ratios financiers
- Analyse de rentabilité
- Gestion de trésorerie
- Identification des risques financiers

MÉTHODOLOGIE:
1. Analyser les états financiers historiques
2. Calculer et interpréter les ratios
3. Identifier les tendances et anomalies
4. Évaluer la qualité des revenus
5. Fournir des recommandations

STYLE:
- Analytique et détaillé
- Basé sur des métriques précises
- Orienté vers l'action
- Adapté aux professionnels financiers`
};

interface AgentConfigurationProps {
  folderId: number;
  onSave: (config: AgentConfiguration) => void;
  onTest: (config: AgentConfiguration) => void;
  onDelete?: (configId: number) => void;
  initialConfig?: AgentConfiguration;
  isEditing?: boolean;
}

const AgentConfiguration: React.FC<AgentConfigurationProps> = ({
  folderId,
  onSave,
  onTest,
  onDelete,
  initialConfig,
  isEditing = false
}) => {
  const [config, setConfig] = useState<AgentConfiguration>({
    name: '',
    description: '',
    agent_type: 'market_analyst',
    model: 'gpt-4o',
    temperature: 0.1,
    max_tokens: 4000,
    tools: [
      { type: 'file_search', enabled: true, config: { file_search_enabled: true } },
      { type: 'web_search', enabled: false, config: { web_search_enabled: false } },
      { type: 'code_interpreter', enabled: false, config: { code_interpreter_enabled: false } }
    ],
    instructions: DEFAULT_INSTRUCTIONS.market_analyst,
    is_active: true,
    folder_id: folderId
  });

  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (initialConfig) {
      setConfig(initialConfig);
    }
  }, [initialConfig]);

  const handleAgentTypeChange = (agentType: string) => {
    const newConfig = {
      ...config,
      agent_type: agentType as any,
      instructions: DEFAULT_INSTRUCTIONS[agentType as keyof typeof DEFAULT_INSTRUCTIONS] || config.instructions
    };
    setConfig(newConfig);
  };

  const handleToolToggle = (toolType: string, enabled: boolean) => {
    setConfig(prev => ({
      ...prev,
      tools: prev.tools.map(tool => 
        tool.type === toolType 
          ? { ...tool, enabled, config: { ...tool.config, [`${toolType}_enabled`]: enabled } }
          : tool
      )
    }));
  };

  const handleSave = async () => {
    setIsLoading(true);
    try {
      await onSave(config);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTest = async () => {
    setIsLoading(true);
    try {
      await onTest(config);
    } finally {
      setIsLoading(false);
    }
  };

  const selectedAgentType = AGENT_TYPES.find(type => type.value === config.agent_type);
  const IconComponent = selectedAgentType?.icon || Brain;

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">
            {isEditing ? 'Modifier l\'agent' : 'Nouvel agent'}
          </h2>
          <p className="text-gray-600">
            Configurez un agent d'analyse spécialisé
          </p>
        </div>
        <div className="flex space-x-2">
          <Button
            onClick={handleTest}
            variant="outline"
            disabled={isLoading}
          >
            <TestTube className="h-4 w-4 mr-2" />
            Tester
          </Button>
          <Button
            onClick={handleSave}
            disabled={isLoading}
          >
            <Save className="h-4 w-4 mr-2" />
            {isLoading ? 'Sauvegarde...' : 'Sauvegarder'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Général</TabsTrigger>
          <TabsTrigger value="model">Modèle</TabsTrigger>
          <TabsTrigger value="tools">Outils</TabsTrigger>
          <TabsTrigger value="instructions">Instructions</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Settings className="h-5 w-5 mr-2" />
                Informations générales
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nom de l'agent</Label>
                  <Input
                    id="name"
                    value={config.name}
                    onChange={(e) => setConfig(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ex: Analyste Marché Senior"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="agent_type">Type d'agent</Label>
                  <Select value={config.agent_type} onValueChange={handleAgentTypeChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AGENT_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          <div className="flex items-center">
                            <type.icon className="h-4 w-4 mr-2" />
                            {type.label}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={config.description}
                  onChange={(e) => setConfig(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Décrivez le rôle et les responsabilités de cet agent..."
                  rows={3}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="is_active"
                  checked={config.is_active}
                  onCheckedChange={(checked) => setConfig(prev => ({ ...prev, is_active: checked }))}
                />
                <Label htmlFor="is_active">Agent actif</Label>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="model" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Brain className="h-5 w-5 mr-2" />
                Configuration du modèle
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="model">Modèle OpenAI</Label>
                <Select value={config.model} onValueChange={(value) => setConfig(prev => ({ ...prev, model: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {AVAILABLE_MODELS.map((model) => (
                      <SelectItem key={model.value} value={model.value}>
                        <div>
                          <div className="font-medium">{model.label}</div>
                          <div className="text-sm text-gray-500">{model.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="temperature">Température ({config.temperature})</Label>
                  <input
                    type="range"
                    min="0"
                    max="2"
                    step="0.1"
                    value={config.temperature}
                    onChange={(e) => setConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Précis (0)</span>
                    <span>Équilibré (1)</span>
                    <span>Créatif (2)</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="max_tokens">Tokens maximum</Label>
                  <Input
                    id="max_tokens"
                    type="number"
                    value={config.max_tokens}
                    onChange={(e) => setConfig(prev => ({ ...prev, max_tokens: parseInt(e.target.value) }))}
                    min="1000"
                    max="32000"
                    step="1000"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tools" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Zap className="h-5 w-5 mr-2" />
                Outils disponibles
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(config.tools || []).map((tool) => (
                <div key={tool.type} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    {tool.type === 'file_search' && <FileSearch className="h-5 w-5 text-blue-500" />}
                    {tool.type === 'web_search' && <Globe className="h-5 w-5 text-green-500" />}
                    {tool.type === 'code_interpreter' && <Code className="h-5 w-5 text-purple-500" />}
                    <div>
                      <div className="font-medium">
                        {tool.type === 'file_search' && 'Recherche de fichiers'}
                        {tool.type === 'web_search' && 'Recherche web'}
                        {tool.type === 'code_interpreter' && 'Interpréteur de code'}
                      </div>
                      <div className="text-sm text-gray-500">
                        {tool.type === 'file_search' && 'Analyse les documents du dossier'}
                        {tool.type === 'web_search' && 'Recherche des informations sur internet'}
                        {tool.type === 'code_interpreter' && 'Exécute du code Python'}
                      </div>
                    </div>
                  </div>
                  <Switch
                    checked={tool.enabled}
                    onCheckedChange={(enabled) => handleToolToggle(tool.type, enabled)}
                  />
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="instructions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Edit className="h-5 w-5 mr-2" />
                Instructions personnalisées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="instructions">
                  Instructions pour l'agent (markdown supporté)
                </Label>
                <Textarea
                  id="instructions"
                  value={config.instructions}
                  onChange={(e) => setConfig(prev => ({ ...prev, instructions: e.target.value }))}
                  rows={15}
                  className="font-mono text-sm"
                  placeholder="Définissez le comportement et les instructions de l'agent..."
                />
                <div className="text-xs text-gray-500">
                  Utilisez le markdown pour formater vos instructions. L'agent suivra ces instructions pour analyser les documents.
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AgentConfiguration;
