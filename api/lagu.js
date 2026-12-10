/* Lagu latar dari Google Drive.
   Drive menolak (403) permintaan <audio> dari situs lain, jadi berkas diambil di server lalu diteruskan.
   Hanya menerima ID berkas Drive, bukan URL bebas, supaya tidak jadi proksi terbuka.
   Header Range diteruskan supaya browser bisa melompat posisi dan iPhone mau memutar. */
export async function GET(req) {
  const id = new URL(req.url).searchParams.get('id') || '';
  if (!/^[\w-]{20,}$/.test(id)) return new Response('id tidak valid', { status: 400 });

  const headers = {};
  const range = req.headers.get('range');
  if (range) headers.Range = range;
  const r = await fetch('https://drive.usercontent.google.com/download?export=download&confirm=t&id=' + id, { headers });

  const type = r.headers.get('content-type') || '';
  if (!r.ok || type.startsWith('text/')) return new Response('lagu tidak bisa diambil', { status: 502 });

  const out = new Headers({ 'Content-Type': type, 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=86400, s-maxage=604800' });
  for (const k of ['content-length', 'content-range']) if (r.headers.get(k)) out.set(k, r.headers.get(k));
  return new Response(r.body, { status: r.status, headers: out });
}
