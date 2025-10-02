import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Send, Bot, User, Loader2 } from 'lucide-react';

interface Message {
  id: number;
  content: string;
  role: 'user' | 'assistant';
  created_at: string;
  sent_by: string;
  is_ai_generated?: boolean;
}

interface Conversation {
  id: number;
  title: string;
  messages: Message[];
  created_at: string;
}

interface ConversationModalProps {
  analysis: any;
  conversation: Conversation | null;
  isOpen: boolean;
  onClose: () => void;
  onMessageSent: (conversationId: number, content: string) => void;
}

const ConversationModal: React.FC<ConversationModalProps> = ({
  analysis,
  conversation,
  isOpen,
  onClose,
  onMessageSent
}) => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation?.messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim() || !conversation) return;

    setIsLoading(true);
    try {
      await onMessageSent(conversation.id, message.trim());
      setMessage('');
    } catch (error) {
      console.error('Erreur lors de l\'envoi du message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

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

  if (!conversation) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-lg font-semibold">
                Discussion - {conversation.title}
              </DialogTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge className={getAgentTypeColor(analysis.agent_type)}>
                  {getAgentTypeLabel(analysis.agent_type)}
                </Badge>
                <span className="text-sm text-gray-500">
                  {analysis.title}
                </span>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 flex flex-col min-h-0">
          {/* Messages */}
          <ScrollArea className="flex-1 p-4 border rounded-lg">
            <div className="space-y-4">
              {conversation.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {msg.role === 'assistant' && (
                        <Bot className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      )}
                      {msg.role === 'user' && (
                        <User className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs opacity-70">
                            {formatDate(msg.created_at)}
                          </span>
                          {msg.is_ai_generated && (
                            <Badge variant="outline" className="text-xs">
                              IA
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex items-center gap-2">
                      <Bot className="h-4 w-4" />
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span className="text-sm text-gray-600">L'agent réfléchit...</span>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </div>
          </ScrollArea>

          {/* Message Input */}
          <form onSubmit={handleSendMessage} className="mt-4 flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Posez une question sur cette analyse..."
              disabled={isLoading}
              className="flex-1"
            />
            <Button 
              type="submit" 
              disabled={!message.trim() || isLoading}
              className="px-4"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConversationModal;
