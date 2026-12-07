/**
 * Küçük DOM yardımcıları.
 *
 * İçerik düğümleri HTML olarak üretildiği için, kullanıcı/admin kaynaklı metinlerin
 * kaçışlanması gerekir. Kaçışlama burada tek noktada toplanır.
 */

const ESCAPE_MAP: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

/** HTML metin/node içeriği olarak güvenli hâle getirir. */
export function escapeHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[&<>"']/g, (char) => ESCAPE_MAP[char] ?? char);
}

/** HTML öznitelik değeri için güvenli slug üretir (a-z0-9-_). */
export function slugify(value: string): string {
  const map: Record<string, string> = {
    ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', I: 'i', İ: 'i',
    ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u',
  };
  const normalized = value
    .split('')
    .map((char) => map[char] ?? char)
    .join('')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return normalized || 'sayfa';
}
