import { Lead } from '../types';

/** Placeholders supported inside message templates, e.g. {{nome}} */
export const TEMPLATE_VARIABLES = ['nome', 'categoria', 'cidade', 'nota', 'avaliacoes', 'site'] as const;

export function formatTemplateMessage(template: string, lead: Lead): string {
  const values: Record<(typeof TEMPLATE_VARIABLES)[number], string> = {
    nome: lead.name,
    categoria: lead.category,
    cidade: lead.city || 'sua região',
    nota: lead.rating ? lead.rating.toString() : '4.8',
    avaliacoes: lead.reviewCount ? lead.reviewCount.toString() : '20',
    site: lead.website || 'Sem site oficial'
  };

  return TEMPLATE_VARIABLES.reduce(
    (message, variable) => message.replace(new RegExp(`\\{\\{${variable}\\}\\}`, 'g'), values[variable]),
    template
  );
}
