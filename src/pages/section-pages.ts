/**
 * İçerik sayfaları.
 *
 * `data/sayfa/<slug>.html` dosyalarını talep üzerine getirip ana yerleşimin
 * içerik alanına basar. Sayfa metni HTML olarak saklanır (site yöneticisi
 * tarafından yazılır), bu yüzden güvenilen içerik kabul edilir; kullanıcı
 * girdisi asla bu yola girmez.
 */
import { escapeHtml } from '../lib/dom';

export type StaticSlug =
  | 'hakkimizda'
  | 'bolum-tanitimi'
  | 'akademik-kadro'
  | 'ders-arsivi'
  | 'lablar'
  | 'staj'
  | 'mezunlar'
  | 'iletisim'
  | 'gizlilik'
  | 'kullanim-kosullari'
  | 'kvkk';

export interface StaticMeta {
  id: StaticSlug;
  title: string;
  desc: string;
  group: 'bolum' | 'ogrenci' | 'kurumsal';
}

export const STATIC_PAGES: StaticMeta[] = [
  { id: 'hakkimizda', title: 'Hakkımızda', desc: 'Bölümün kısa tarihi, misyonu ve vizyonu.', group: 'bolum' },
  { id: 'bolum-tanitimi', title: 'Bölüm Tanıtımı', desc: 'Makine mühendisliği nedir, neler öğrenilir, kariyer yolları.', group: 'bolum' },
  { id: 'akademik-kadro', title: 'Akademik Kadro', desc: 'Öğretim üyeleri, araştırma alanları ve iletişim bilgileri.', group: 'bolum' },
  { id: 'lablar', title: 'Laboratuvarlar', desc: 'Bölüm laboratuvarları, makine parkuru ve kullanım esasları.', group: 'bolum' },
  { id: 'ders-arsivi', title: 'Ders Arşivi', desc: 'Dönemlere göre dersler, kaynaklar ve geçmiş sınavlar.', group: 'ogrenci' },
  { id: 'staj', title: 'Staj Rehberi', desc: 'Staj süreci, belgeler, teslim tarihleri ve sık sorulan sorular.', group: 'ogrenci' },
  { id: 'mezunlar', title: 'Mezunlar', desc: 'Mezun profilleri, kariyer yolları ve iletişim ağı.', group: 'ogrenci' },
  { id: 'iletisim', title: 'İletişim', desc: 'Bölüm adresi, telefon, e-posta ve ulaşım bilgileri.', group: 'kurumsal' },
  { id: 'gizlilik', title: 'Gizlilik Politikası', desc: 'Hangi verilerin işlendiği ve nasıl korunduğu.', group: 'kurumsal' },
  { id: 'kullanim-kosullari', title: 'Kullanım Koşulları', desc: 'Siteyi kullanırken geçerli olan kurallar.', group: 'kurumsal' },
  { id: 'kvkk', title: 'KVKK Aydınlatma Metni', desc: 'Kişisel verilerin korunması kanunu kapsamında bilgilendirme.', group: 'kurumsal' },
];

const cache = new Map<StaticSlug, string>();

function pageUrl(slug: StaticSlug): string {
  // Use import.meta.env.BASE_URL with type assertion for Vite
  const base = (import.meta as any).env?.BASE_URL || '/';
  return `${base.replace(/\/$/, '')}/data/sayfa/${slug}.html`;
}

/** Sayfa html'ini getirir (bir kez indirip önbelleğe alır). */
export async function loadStaticPage(slug: StaticSlug): Promise<string> {
  const cached = cache.get(slug);
  if (cached) return cached;
  try {
    const res = await fetch(pageUrl(slug), { cache: 'force-cache' });
    if (!res.ok) throw new Error(`${res.status}`);
    const html = await res.text();
    cache.set(slug, html);
    return html;
  } catch {
    return `<div class="notice"><strong>İçerik yüklenemedi.</strong> Bu sayfa henüz yayımlanmamış olabilir. Daha sonra tekrar deneyin.</div>`;
  }
}

/** `data/sayfa/<slug>.html` içeriğini monte eder. */
export async function mountStaticPage(slug: StaticSlug, target: HTMLElement): Promise<void> {
  target.dataset.state = 'loading';
  target.innerHTML = `<p class="muted">Yükleniyor…</p>`;
  const html = await loadStaticPage(slug);
  // İçerik yalnızca site deposundan gelir; yine de sayfa dışına script sızmasın.
  target.innerHTML = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  target.dataset.state = 'ready';
}

/** Liste görünümü için kart ızgarası üretir (menü / dizin sayfalarında kullanılır). */
export function renderPageDirectory(pages: StaticMeta[]): string {
  return `<div class="grid cards-3">${pages
    .map(
      (p) => `<a class="card link-card" href="#/${p.id}">
        <span class="card-kicker">${p.group === 'bolum' ? 'Bölüm' : p.group === 'ogrenci' ? 'Öğrenci' : 'Kurumsal'}</span>
        <h3>${escapeHtml(p.title)}</h3>
        <p class="muted">${escapeHtml(p.desc)}</p>
        <span class="card-arrow">Sayfayı aç →</span>
      </a>`,
    )
    .join('')}</div>`;
}