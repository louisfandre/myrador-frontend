// API Types
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_superuser: boolean;
  organization_id: number;
  created_at: string;
  updated_at?: string;
}

export interface Organization {
  id: number;
  name: string;
  subdomain: string;
  description?: string;
  website?: string;
  logo_url?: string;
  is_active: boolean;
  custom_domain?: string;
  created_at: string;
  updated_at?: string;
  user_count?: number;
  fund_count?: number;
}

export interface Fund {
  id: number;
  name: string;
  description?: string;
  fund_type?: string;
  target_size?: number;
  currency: string;
  vintage_year?: number;
  organization_id: number;
  created_at: string;
  updated_at?: string;
  folder_count?: number;
}

// Fund creation and update types
export interface FundCreate {
  name: string;
  description?: string;
  fund_type?: string;
  target_size?: number;
  currency: string;
  vintage_year?: number;
}

export interface FundUpdate {
  name?: string;
  description?: string;
  fund_type?: string;
  target_size?: number;
  currency?: string;
  vintage_year?: number;
}

export interface Document {
  id: number;
  name: string;
  file_type: string;
  file_size: number;
  upload_date: string;
  uploaded_by: string;
  folder_id: number;
  folder_name?: string;
  status: 'processed' | 'processing' | 'error';
  vector_store_id?: string;
  error_message?: string;
}

export interface DocumentUpload {
  folder_id: number;
  file: File;
  file_type: string;
  file_size: number;
}

export interface DocumentCreate {
  name: string;
  file_type: string;
  file_size: number;
  folder_id: number;
  uploaded_by: string;
}

export interface Folder {
  id: number;
  name: string;
  description?: string;
  status: 'active' | 'closed' | 'on_hold' | 'rejected';
  company_name?: string;
  company_website?: string;
  company_linkedin?: string;
  company_description?: string;
  deal_stage?: string;
  target_investment?: string;
  sector?: string;
  geography?: string;
  fund_id: number;
  created_at: string;
  updated_at?: string;
  document_count?: number;
  analysis_count?: number;
  fund_name?: string;
  owner_id?: number;
  owner_name?: string;
}

// Folder creation and update types
export interface FolderCreate {
  name: string;
  description?: string;
  status: 'active' | 'closed' | 'on_hold' | 'rejected';
  company_name?: string;
  company_website?: string;
  company_linkedin?: string;
  company_description?: string;
  deal_stage?: string;
  target_investment?: string;
  sector?: string;
  geography?: string;
  fund_id: number;
}

export interface FolderUpdate {
  name?: string;
  description?: string;
  status?: 'active' | 'closed' | 'on_hold' | 'rejected';
  company_name?: string;
  company_website?: string;
  company_linkedin?: string;
  company_description?: string;
  deal_stage?: string;
  target_investment?: string;
  sector?: string;
  geography?: string;
  fund_id?: number;
}

// View preferences types
export interface ViewPreference {
  id: string;
  name: string;
  viewType: 'grid' | 'table' | 'kanban';
  columns: string[];
  filters: Record<string, any>;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

// Filter types
export interface FolderFilters {
  search?: string;
  status?: string[];
  sector?: string[];
  fund_id?: number[];
  deal_stage?: string[];
  geography?: string[];
  date_from?: string;
  date_to?: string;
}


export interface Analysis {
  id: number;
  title: string;
  analysis_type: 'market_analysis' | 'financial_analysis' | 'valuation' | 'competitive_analysis' | 'risk_assessment' | 'executive_summary' | 'custom';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  content?: string;
  summary?: string;
  key_insights?: Array<{ text: string; category: string }>;
  recommendations?: Array<{ text: string; priority: string }>;
  confidence_score?: string;
  source_document_id?: number;
  openai_assistant_id?: string;
  openai_thread_id?: string;
  openai_run_id?: string;
  folder_id: number;
  created_at: string;
  updated_at?: string;
  completed_at?: string;
  folder_name?: string;
  source_document_name?: string;
}

export interface CompanyMetadata {
  id: number;
  company_name: string;
  legal_name?: string;
  website?: string;
  linkedin_url?: string;
  industry?: string;
  sector?: string;
  sub_sector?: string;
  founded_year?: number;
  employee_count?: string;
  revenue_range?: string;
  headquarters?: string;
  countries_operating?: string[];
  last_funding_round?: string;
  total_funding?: number;
  valuation?: number;
  currency: string;
  ceo_name?: string;
  ceo_linkedin?: string;
  cto_name?: string;
  cto_linkedin?: string;
  founders?: Array<{ name: string; linkedin?: string }>;
  contact_email?: string;
  contact_phone?: string;
  description?: string;
  business_model?: string;
  key_metrics?: Record<string, any>;
  competitors?: string[];
  investors?: Array<{ name: string; type: string }>;
  folder_id: number;
  created_at: string;
  updated_at?: string;
  folder_name?: string;
}

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface Token {
  access_token: string;
  token_type: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  per_page: number;
  pages: number;
}
