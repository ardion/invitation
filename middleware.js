/* Pratinjau link per template untuk WhatsApp dan aplikasi chat lain.
   Bot pratinjau tidak menjalankan JS, jadi untuk bot saja halaman /<slug> dijawab dengan HTML kecil
   berisi og:image template pasangan itu (assets/img/og/<template>.jpg, 1200x630, tanpa nama pasangan).
   Pengunjung biasa langsung diteruskan ke demo.html (fungsi tidak mengembalikan apa pun). */
const BOT = 'WhatsApp|facebookexternalhit|Facebot|Twitterbot|TelegramBot|Slackbot|Discordbot|LinkedInBot|Line/|Pinterest|SkypeUriPreview|Applebot|redditbot|Iframely|vkShare|Viber';
const API = 'https://script.google.com/macros/s/AKfycbx9F16LKruDAd7KWyfXepehrStgmGmqptTCfXCDKffVVkEmVQfFB4kSX211uiULTrKrDw/exec';
/* shortcut: daftar ini ditulis tangan; tambahkan id template baru setelah membuat assets/img/og/<id>.jpg */
const OG = ['kayon-wana', 'pawiwahan-prada', 'tirai-keraton', 'garden-party', 'taman-istana', 'senja-pantai', 'nur-hidayah', 'galeri-cermin', 'lukis-delima', 'potret-terang', 'potret-malam', 'bingkai-abu', 'edisi-kita', 'taman-merak'];

export const config = { matcher: ['/:slug([a-z0-9-]+)', '/demo.html'] };

export default async function middleware(req) {
  if (!new RegExp(BOT, 'i').test(req.headers.get('user-agent') || '')) return;
  const url = new URL(req.url), slug = url.pathname.slice(1).toLowerCase();
  let tpl = '';
  /* link demo: demo.html?t=<id> (bagian #<id> tidak pernah sampai ke server) */
  if (slug === 'demo.html') tpl = (url.searchParams.get('t') || '').toLowerCase();
  else try {
    const r = await fetch(API + '?a=pasangan&slug=' + encodeURIComponent(slug), { signal: AbortSignal.timeout(4000) });
    const d = await r.json();
    tpl = (d && d.ok && d.row && String(d.row.template || '').trim().toLowerCase()) || '';
  } catch (e) { /* sheet lambat atau mati: pakai gambar umum */ }
  /* ?v= dinaikkan bila gambar og diganti, supaya WhatsApp tidak memakai gambar lama dari cache */
  const img = url.origin + (OG.includes(tpl) ? '/assets/img/og/' + tpl + '.jpg' : '/assets/img/og.jpg') + '?v=3';
  const title = 'Undangan Pernikahan', desc = 'Dengan penuh sukacita, kami mengundang Anda. Ketuk untuk membuka undangan.';
  const html = '<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>' + title + '</title>' +
    '<meta name="description" content="' + desc + '">' +
    '<meta property="og:type" content="website"><meta property="og:url" content="' + url.href + '">' +
    '<meta property="og:title" content="' + title + '"><meta property="og:description" content="' + desc + '">' +
    '<meta property="og:image" content="' + img + '"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">' +
    '<meta name="twitter:card" content="summary_large_image"><meta name="robots" content="noindex"></head><body></body></html>';
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
