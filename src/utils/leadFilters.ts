import { Lead } from '../types';

export const ALL_OPTION = 'todos';

export interface LeadFilters {
  search?: string;
  status?: string;
  category?: string;
  city?: string;
  cityMatch?: 'exact' | 'includes';
  hasWebsite?: boolean;
}

export function matchesSearchTerm(lead: Lead, search?: string): boolean {
  if (!search) return true;
  const term = search.toLowerCase();
  return (
    lead.name.toLowerCase().includes(term) ||
    lead.category.toLowerCase().includes(term) ||
    lead.phone.includes(search) ||
    lead.address.toLowerCase().includes(term) ||
    lead.city.toLowerCase().includes(term)
  );
}

export function filterLeads(leads: Lead[], filters: LeadFilters): Lead[] {
  const { search, status, category, city, cityMatch = 'exact', hasWebsite } = filters;

  return leads.filter((lead) => {
    if (!matchesSearchTerm(lead, search)) return false;
    if (status && status !== ALL_OPTION && lead.status !== status) return false;
    if (category && lead.category.toLowerCase() !== category.toLowerCase()) return false;

    if (city) {
      const leadCity = lead.city.toLowerCase();
      const target = city.toLowerCase();
      if (cityMatch === 'exact' ? leadCity !== target : !leadCity.includes(target)) return false;
    }

    if (hasWebsite !== undefined && lead.hasWebsite !== hasWebsite) return false;

    return true;
  });
}

export function sortLeadsByCaptureDate(leads: Lead[]): Lead[] {
  return [...leads].sort((a, b) => new Date(b.capturedAt).getTime() - new Date(a.capturedAt).getTime());
}

export function uniqueSortedValues(leads: Lead[], pick: (lead: Lead) => string | undefined): string[] {
  const values = new Set<string>();
  leads.forEach((lead) => {
    const value = pick(lead);
    if (value) values.add(value);
  });
  return Array.from(values).sort();
}
