import { withBrazilCountryCode } from './phone';

export const WHATSAPP_WEB_URL = 'https://web.whatsapp.com';

export function buildWhatsAppWebUrl(phone?: string | null, text?: string | null): string {
  const phoneWithCode = withBrazilCountryCode(phone);
  if (!phoneWithCode) return WHATSAPP_WEB_URL;
  return `${WHATSAPP_WEB_URL}/send?phone=${phoneWithCode}&text=${encodeURIComponent(text || '')}`;
}

export function openWhatsAppWeb(phone?: string | null, text?: string | null): void {
  window.open(buildWhatsAppWebUrl(phone, text), '_blank');
}
