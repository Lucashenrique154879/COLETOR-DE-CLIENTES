export type LeadStatus = 'novo' | 'contactado' | 'em_negociacao' | 'fechado' | 'nao_qualificado';

export interface AiLeadInsight {
  score: number; // 0-100
  opportunityType: string;
  estimatedValue: string;
  keyPainPoints: string[];
  pitchAngle: string;
  recommendedNextStep: string;
  followUpMessages?: {
    step1: string;
    step2: string;
    step3: string;
  };
}

export interface Lead {
  id: string;
  name: string;
  category: string;
  phone: string;
  rawPhone: string;
  address: string;
  city: string;
  state?: string;
  rating: number;
  reviewCount: number;
  website?: string;
  hasWebsite: boolean;
  mapUrl?: string;
  status: LeadStatus;
  notes?: string;
  capturedAt: string;
  lastContactedAt?: string;
  customMessage?: string;
  tags?: string[];
  owner?: string;
  aiInsight?: AiLeadInsight;
}

export interface MessageTemplate {
  id: string;
  title: string;
  category: string;
  content: string;
  isDefault?: boolean;
}

export interface ExtractionStats {
  totalLeads: number;
  newLeadsToday: number;
  withoutWebsite: number;
  contactedCount: number;
  convertedCount: number;
}

export interface GenerateMessageRequest {
  lead: Partial<Lead>;
  objective: string;
  tone: 'persuasivo' | 'consultativo' | 'direto' | 'amigavel';
  customInstructions?: string;
}

export interface QueueItem {
  id: string;
  leadId: string;
  leadName: string;
  phone: string;
  message: string;
  status: 'pending' | 'sending' | 'sent' | 'failed' | 'skipped';
  error?: string;
  sentAt?: string;
}
