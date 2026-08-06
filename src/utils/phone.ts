export const BRAZIL_COUNTRY_CODE = '55';

export function sanitizePhone(phone?: string | null): string {
  return (phone || '').replace(/\D/g, '');
}

export function withBrazilCountryCode(phone?: string | null): string {
  const digits = sanitizePhone(phone);
  if (!digits) return '';
  return digits.startsWith(BRAZIL_COUNTRY_CODE) ? digits : `${BRAZIL_COUNTRY_CODE}${digits}`;
}

export function formatPhone(phone?: string | null): string {
  const digits = sanitizePhone(phone);
  if (!digits) return '';

  if (digits.length === 11) {
    return `+55 ${digits.substring(0, 2)} ${digits.substring(2, 7)}-${digits.substring(7)}`;
  }

  if (digits.length === 10) {
    return `+55 ${digits.substring(0, 2)} ${digits.substring(2, 6)}-${digits.substring(6)}`;
  }

  if (digits.startsWith(BRAZIL_COUNTRY_CODE) && digits.length >= 12) {
    const ddd = digits.substring(2, 4);
    const num = digits.substring(4);
    const local =
      num.length === 9
        ? `${num.substring(0, 5)}-${num.substring(5)}`
        : `${num.substring(0, 4)}-${num.substring(4)}`;
    return `+55 ${ddd} ${local}`;
  }

  return phone || '';
}
