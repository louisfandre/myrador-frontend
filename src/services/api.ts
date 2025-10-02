import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, 
  Organization, 
  Fund, 
  FundCreate,
  Folder, 
  FolderCreate,
  Document, 
  DocumentCreate,
  DocumentUpload,
  Analysis, 
  LoginRequest,
  Token
} from '../types';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    // Use production API URL only
    const baseURL = 'https://myrador-api-5e3fe15df777.herokuapp.com/api/v1';
    
    console.log('🔧 API Base URL:', baseURL); // Debug log
    console.log('🔧 Hostname:', window.location.hostname); // Debug log
    console.log('🔧 Environment:', process.env.NODE_ENV); // Debug log
    
    this.api = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle auth errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('access_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async login(credentials: LoginRequest): Promise<Token> {
    const response: AxiosResponse<Token> = await this.api.post('/auth/login', credentials);
    return response.data;
  }

  async getCurrentUser(): Promise<User> {
    const response: AxiosResponse<User> = await this.api.get('/auth/me');
    return response.data;
  }

  // Organization endpoints
  async getMyOrganization(): Promise<Organization> {
    const response: AxiosResponse<Organization> = await this.api.get('/organizations/me');
    return response.data;
  }

  async updateOrganization(data: Partial<Organization>): Promise<Organization> {
    const response: AxiosResponse<Organization> = await this.api.put('/organizations/me', data);
    return response.data;
  }

  // Fund endpoints
  async getFunds(): Promise<Fund[]> {
    const response: AxiosResponse<Fund[]> = await this.api.get('/funds/');
    return response.data;
  }

  async getFund(id: number): Promise<Fund> {
    const response: AxiosResponse<Fund> = await this.api.get(`/funds/${id}`);
    return response.data;
  }

  async createFund(data: FundCreate): Promise<Fund> {
    // Get current user to get organization_id
    const user = await this.getCurrentUser();
    const fundData = {
      ...data,
      organization_id: user.organization_id
    };
    const response: AxiosResponse<Fund> = await this.api.post('/funds/', fundData);
    return response.data;
  }

  async updateFund(id: number, data: Partial<Fund>): Promise<Fund> {
    const response: AxiosResponse<Fund> = await this.api.put(`/funds/${id}`, data);
    return response.data;
  }

  async deleteFund(id: number): Promise<void> {
    await this.api.delete(`/funds/${id}`);
  }


  // Folder endpoints
  async getFolders(fundId?: number): Promise<Folder[]> {
    const params = fundId ? { fund_id: fundId } : {};
    const response: AxiosResponse<Folder[]> = await this.api.get('/folders/', { params });
    return response.data;
  }

  async getFolder(id: number): Promise<Folder> {
    const response: AxiosResponse<Folder> = await this.api.get(`/folders/${id}`);
    return response.data;
  }

  async createFolder(data: FolderCreate): Promise<Folder> {
    const response: AxiosResponse<Folder> = await this.api.post('/folders/', data);
    return response.data;
  }

  async updateFolder(id: number, data: Partial<Folder>): Promise<Folder> {
    const response: AxiosResponse<Folder> = await this.api.put(`/folders/${id}`, data);
    return response.data;
  }

  async deleteFolder(id: number): Promise<void> {
    await this.api.delete(`/folders/${id}`);
  }

  // Document endpoints
  async getDocuments(folderId?: number): Promise<Document[]> {
    const params = folderId ? { folder_id: folderId } : {};
    const response: AxiosResponse<Document[]> = await this.api.get('/documents/', { params });
    return response.data;
  }

  async getDocument(id: number): Promise<Document> {
    const response: AxiosResponse<Document> = await this.api.get(`/documents/${id}`);
    return response.data;
  }

  async uploadDocument(
    folderId: number,
    file: File,
    title?: string,
    description?: string,
    tags?: string
  ): Promise<Document> {
    const formData = new FormData();
    formData.append('folder_id', folderId.toString());
    formData.append('file', file);
    formData.append('file_type', file.type || 'application/octet-stream');
    formData.append('file_size', file.size.toString());
    if (title) formData.append('title', title);
    if (description) formData.append('description', description);
    if (tags) formData.append('tags', tags);

    const response: AxiosResponse<Document> = await this.api.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  async getDocumentDownloadUrl(id: number): Promise<{ download_url: string; filename: string; expires_in: number }> {
    const response: AxiosResponse<{ download_url: string; filename: string; expires_in: number }> = 
      await this.api.get(`/documents/${id}/download`);
    return response.data;
  }

  async deleteDocument(id: number): Promise<void> {
    await this.api.delete(`/documents/${id}`);
  }

  async downloadDocument(id: number): Promise<Blob> {
    const response = await this.api.get(`/documents/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async processDocument(id: number): Promise<Document> {
    const response: AxiosResponse<Document> = await this.api.post(`/documents/${id}/process`);
    return response.data;
  }

  // Analysis endpoints
  async getAnalyses(folderId?: number, analysisType?: string): Promise<Analysis[]> {
    if (folderId) {
      // Use folder-specific endpoint
      const response: AxiosResponse<Analysis[]> = await this.api.get(`/folders/${folderId}/analyses`);
      return response.data;
    } else {
      // Use general analyses endpoint
      const params: any = {};
      if (analysisType) params.analysis_type = analysisType;
      const response: AxiosResponse<Analysis[]> = await this.api.get('/analyses/', { params });
      return response.data;
    }
  }

  async getAnalysis(id: number): Promise<Analysis> {
    const response: AxiosResponse<Analysis> = await this.api.get(`/analyses/${id}`);
    return response.data;
  }

  async createAnalysis(data: Omit<Analysis, 'id' | 'status' | 'created_at' | 'updated_at' | 'completed_at' | 'folder_name' | 'source_document_name'>): Promise<Analysis> {
    const response: AxiosResponse<Analysis> = await this.api.post('/analyses/', data);
    return response.data;
  }

  async regenerateAnalysis(id: number): Promise<{ message: string }> {
    const response: AxiosResponse<{ message: string }> = await this.api.post(`/analyses/${id}/regenerate`);
    return response.data;
  }

  async deleteAnalysis(id: number): Promise<void> {
    await this.api.delete(`/analyses/${id}`);
  }

  // Document search and AI functions
  async searchDocuments(query: string, folderId?: number): Promise<Document[]> {
    const params: any = { q: query };
    if (folderId) params.folder_id = folderId;
    
    const response: AxiosResponse<Document[]> = await this.api.get('/documents/search', { params });
    return response.data;
  }

  async summarizeDocument(id: number): Promise<{ summary: string }> {
    const response: AxiosResponse<{ summary: string }> = await this.api.post(`/documents/${id}/summarize`);
    return response.data;
  }

  async askDocument(id: number, question: string): Promise<{ answer: string }> {
    const response: AxiosResponse<{ answer: string }> = await this.api.post(`/documents/${id}/ask`, { question });
    return response.data;
  }

  async analyzeFolder(id: number): Promise<{
    id: number;
    analysis: string;
    analysis_type: string;
    folder_id: number;
    title: string;
    context: string;
    documents_analyzed: number;
    created_by: string;
    created_at: string;
  }> {
    const response: AxiosResponse<{
      id: number;
      analysis: string;
      analysis_type: string;
      folder_id: number;
      title: string;
      context: string;
      documents_analyzed: number;
      created_by: string;
      created_at: string;
    }> = await this.api.post(`/folders/${id}/analyze`);
    return response.data;
  }

  // Agent Analysis methods
  async getFolderAgents(folderId: number): Promise<any[]> {
    const response = await this.api.get(`/agents/folders/${folderId}/agents`);
    return response.data;
  }

  async setupFolderAgents(folderId: number): Promise<{ message: string }> {
    const response = await this.api.post(`/agents/folders/${folderId}/setup`);
    return response.data;
  }

  async createConversation(analysisId: number, conversationData: {
    title: string;
    messages: any[];
    openai_thread_id: string;
    created_by: string;
  }): Promise<any> {
    const response = await this.api.post(`/agents/analyses/${analysisId}/conversations`, conversationData);
    return response.data;
  }

  async sendMessage(conversationId: number, messageData: {
    content: string;
    sent_by: string;
  }): Promise<any> {
    const response = await this.api.post(`/agents/conversations/${conversationId}/messages`, messageData);
    return response.data;
  }

  async getConversationMessages(conversationId: number): Promise<any[]> {
    const response = await this.api.get(`/agents/conversations/${conversationId}/messages`);
    return response.data;
  }

  // Agent Analysis endpoints
  async createAgentAnalysis(folderId: number, analysisData: {
    title: string;
    agent_type: string;
    user_context?: string;
    additional_inputs?: string;
  }): Promise<any> {
    const response = await this.api.post(`/agents/folders/${folderId}/analyses`, analysisData);
    return response.data;
  }

  async getAgentAnalyses(folderId: number, agentType?: string): Promise<any[]> {
    const params = agentType ? { agent_type: agentType } : {};
    const response = await this.api.get(`/agents/folders/${folderId}/analyses`, { params });
    return response.data;
  }

  async getAgentAnalysis(analysisId: number): Promise<any> {
    const response = await this.api.get(`/agents/analyses/${analysisId}`);
    return response.data;
  }

  async getAgents(folderId: number): Promise<any[]> {
    const response = await this.api.get(`/agents/folders/${folderId}`);
    return response.data;
  }
}

export const apiService = new ApiService();
