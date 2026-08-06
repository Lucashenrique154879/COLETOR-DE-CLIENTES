import { Lead, LeadStatus } from '../types';
import { formatPhone, sanitizePhone } from './phone';

export interface LeadInput {
  id?: string;
  name: string;
  category?: string;
  phone?: string;
  rawPhone?: string;
  address?: string;
  city?: string;
  state?: string;
  rating?: number | string;
  reviewCount?: number | string;
  website?: string;
  mapUrl?: string;
  status?: LeadStatus;
  notes?: string;
  tags?: string[];
}

export interface BuildLeadOptions {
  idPrefix?: string;
  address?: string;
  notes?: string;
  tags?: string[];
  rating?: number;
  reviewCount?: number;
  phoneFallback?: string;
  status?: LeadStatus;
}

const LEAD_DEFAULTS = {
  category: 'Comércio Local',
  address: 'Endereço no Google Maps',
  city: 'São Paulo',
  state: 'SP',
  rating: 4.5,
  reviewCount: 20,
  notes: '',
  tags: ['Google Maps'],
  status: 'novo' as LeadStatus
};

export function createLeadId(prefix = 'lead'): string {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

export function hasValidWebsite(website?: string | null): boolean {
  return !!(website && website.trim().length > 3);
}

function toFloat(value: number | string | undefined, fallback: number): number {
  if (typeof value === 'number') return Number.isNaN(value) ? fallback : value;
  const parsed = parseFloat(String(value ?? ''));
  return Number.isNaN(parsed) || parsed === 0 ? fallback : parsed;
}

function toInt(value: number | string | undefined, fallback: number): number {
  if (typeof value === 'number') return Number.isNaN(value) ? fallback : value;
  const parsed = parseInt(String(value ?? ''), 10);
  return Number.isNaN(parsed) || parsed === 0 ? fallback : parsed;
}

/**
 * Builds a complete Lead from partial/untyped input, applying shared defaults.
 * Used by the API endpoints (extension, batch import, simulator) and the manual form.
 */
export function buildLead(input: LeadInput, options: BuildLeadOptions = {}): Lead {
  const rawPhone = sanitizePhone(input.phone) || sanitizePhone(input.rawPhone);
  const formattedPhone = formatPhone(input.phone);

  return {
    id: input.id || createLeadId(options.idPrefix),
    name: input.name,
    category: input.category || LEAD_DEFAULTS.category,
    phone: formattedPhone || input.phone || options.phoneFallback || '',
    rawPhone,
    address: input.address || options.address || LEAD_DEFAULTS.address,
    city: input.city || LEAD_DEFAULTS.city,
    state: input.state || LEAD_DEFAULTS.state,
    rating: toFloat(input.rating, options.rating ?? LEAD_DEFAULTS.rating),
    reviewCount: toInt(input.reviewCount, options.reviewCount ?? LEAD_DEFAULTS.reviewCount),
    website: input.website || '',
    hasWebsite: hasValidWebsite(input.website),
    mapUrl: input.mapUrl || '',
    status: input.status || options.status || LEAD_DEFAULTS.status,
    notes: input.notes || options.notes || LEAD_DEFAULTS.notes,
    capturedAt: new Date().toISOString(),
    tags: input.tags || options.tags || LEAD_DEFAULTS.tags
  };
}

/**
 * Finds an existing lead matching the same phone number or the same name
 * (optionally restricted to the same city).
 */
export function findDuplicateLeadIndex(
  leads: Lead[],
  input: { name?: string; phone?: string; city?: string },
  options: { matchCity?: boolean } = {}
): number {
  const rawPhone = sanitizePhone(input.phone);
  const name = (input.name || '').toLowerCase();

  return leads.findIndex((lead) => {
    if (rawPhone && lead.rawPhone === rawPhone) return true;
    if (lead.name.toLowerCase() !== name) return false;
    return options.matchCity ? lead.city === (input.city || '') : true;
  });
}
