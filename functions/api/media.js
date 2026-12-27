import { validSession } from './_auth.js';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const CATEGORIES = new Set(['homepage', 'wedding', 'prewedding', 'films', 'events', 'portraits']);

async function ensureTable(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS gallery_media (
    id TEXT PRIMARY KEY,
    object_key TEXT NOT NULL UNIQUE,
    source_url TEXT NOT NULL DEFAULT '',
    title TEXT NOT NULL DEFAULT '',
    alt TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'wedding',
    content_type TEXT NOT NULL,
    size INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`).run();
  // Upgrade databases created by earlier versions of the admin panel.
  try { await env.DB.prepare("ALTER TABLE gallery_media ADD COLUMN source_url TEXT NOT NULL DEFAULT ''").run(); } catch (error) { /* Column already exists. */ }
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS gallery_settings (id INTEGER PRIMARY KEY CHECK (id = 1), legacy_seeded INTEGER NOT NULL DEFAULT 0, seed_version INTEGER NOT NULL DEFAULT 0)`).run();
  try { await env.DB.prepare('ALTER TABLE gallery_settings ADD COLUMN seed_version INTEGER NOT NULL DEFAULT 0').run(); } catch (error) { /* Column already exists. */ }
}

const BUNDLED_PHOTOS = [
  ['bundle-home','/assets/hero-engagement.webp','Engagement story','homepage','Homepage engagement photograph'],
  ['bundle-wedding-01','/assets/wedding-01-the-moments.webp','The Moments','wedding','Wedding photography — The Moments'],
  ['bundle-wedding-02','/assets/wedding-02-happy-wedding.webp','Happy Wedding','wedding','Wedding photography — Happy Wedding'],
  ['bundle-wedding-03','/assets/wedding-03-wedding-story.webp','A Wedding Story','wedding','Wedding photography — wedding story'],
  ['bundle-prewedding-01','/assets/prewedding-01-intimate-story.webp','Through Every Little Moment','prewedding','Pre-wedding photography — intimate story'],
  ['bundle-prewedding-02','/assets/prewedding-02-beach-story.webp','You and Me by the Sea','prewedding','Pre-wedding photography — beach story'],
  ['bundle-events-01','/assets/events-01-ceremony.webp','A Day to Remember','events','Event photography — ceremony'],
  ['bundle-events-02','/assets/events-02-celebration.webp','Beautiful Gatherings','events','Event photography — celebration'],
  ['bundle-portrait-01','/assets/portrait-01-outdoor.webp','Timeless Beauty','portraits','Portrait photography — outdoor portrait'],
  ['bundle-portrait-02','/assets/portrait-02-elegant.webp','A Beauty Beyond Words','portraits','Portrait photography — elegant portrait'],
  ['bundle-portrait-03','/assets/portrait-03-collection.webp','The Portrait Collection','portraits','Portrait photography — collection'],
  ['bundle-portrait-04','/assets/portrait-04-being-her.webp','The Art of Being Her','portraits','Portrait photography — The Art of Being Her']
];

async function seedBundledPhotos(env) {
  const setting = await env.DB.prepare('SELECT seed_version FROM gallery_settings WHERE id = 1').first();
  if (Number(setting?.seed_version || 0) >= 2) return;
  // Clear the previous gallery as requested, including old R2 uploads, before seeding the new supplied portfolio.
  const { results: previous = [] } = await env.DB.prepare('SELECT object_key, source_url FROM gallery_media').all();
  if (env.MEDIA) {
    for (const row of previous) { if (!row.source_url && row.object_key) await env.MEDIA.delete(row.object_key); }
  }
  await env.DB.prepare('DELETE FROM gallery_media').run();
  for (const [id,url,title,category,alt] of BUNDLED_PHOTOS) {
    await env.DB.prepare(`INSERT OR REPLACE INTO gallery_media (id, object_key, source_url, title, alt, category, content_type, size) VALUES (?, ?, ?, ?, ?, ?, 'image/webp', 0)`)
      .bind(id, `bundled-${id}`, url, title, alt, category).run();
  }
  await env.DB.prepare('INSERT INTO gallery_settings (id, legacy_seeded, seed_version) VALUES (1, 1, 2) ON CONFLICT(id) DO UPDATE SET legacy_seeded = 1, seed_version = 2').run();
}

async function isAdmin(request, env) {
  return !!(env.ADMIN_SESSION_SECRET && await validSession(request, env.ADMIN_SESSION_SECRET));
}

function publicItem(row) {
  return { id: row.id, url: row.source_url || `/media/${encodeURIComponent(row.object_key)}`, title: row.title, alt: row.alt, category: row.category, createdAt: row.created_at, isLegacy: !!row.source_url };
}

export async function onRequestGet({ env }) {
  if (!env.DB) return Response.json({ error: 'Database is not configured.' }, { status: 503 });
  await ensureTable(env);
  await seedBundledPhotos(env);
  const { results = [] } = await env.DB.prepare('SELECT id, object_key, source_url, title, alt, category, created_at FROM gallery_media ORDER BY created_at DESC').all();
  return Response.json({ items: results.map(publicItem) }, { headers: { 'Cache-Control': 'no-store' } });
}

export async function onRequestPost({ request, env }) {
  if (!await isAdmin(request, env)) return Response.json({ error: 'Please sign in again.' }, { status: 401 });
  if (!env.DB || !env.MEDIA) return Response.json({ error: 'D1 or R2 is not configured.' }, { status: 503 });
  await ensureTable(env);
  let form;
  try { form = await request.formData(); } catch { return Response.json({ error: 'Please choose image files to upload.' }, { status: 400 }); }
  const files = form.getAll('files').filter(value => value && typeof value === 'object' && typeof value.arrayBuffer === 'function');
  if (!files.length) return Response.json({ error: 'Choose at least one image.' }, { status: 400 });
  if (files.length > 20) return Response.json({ error: 'Upload up to 20 images at a time.' }, { status: 400 });
  const categoryValue = String(form.get('category') || 'wedding').toLowerCase();
  const category = CATEGORIES.has(categoryValue) ? categoryValue : 'wedding';
  const title = String(form.get('title') || '').trim().slice(0, 120);
  for (const file of files) {
    if (!ALLOWED_TYPES.has(file.type)) return Response.json({ error: `${file.name || 'A file'} is not a supported image. Use JPG, PNG, WEBP, GIF or AVIF.` }, { status: 415 });
    if (!file.size || file.size > MAX_FILE_SIZE) return Response.json({ error: `${file.name || 'An image'} must be smaller than 10 MB.` }, { status: 413 });
  }
  const uploaded = [];
  try {
    for (const file of files) {
      const extension = ({ 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif', 'image/avif': 'avif' })[file.type];
      const id = crypto.randomUUID();
      const key = `${id}.${extension}`;
      const alt = (file.name || title || 'Vismaya Photography portfolio image').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').slice(0, 180);
      await env.MEDIA.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: file.type, cacheControl: 'public, max-age=31536000, immutable' }, customMetadata: { title, alt, category } });
      try {
        await env.DB.prepare('INSERT INTO gallery_media (id, object_key, title, alt, category, content_type, size) VALUES (?, ?, ?, ?, ?, ?, ?)').bind(id, key, title || alt, alt, category, file.type, file.size).run();
      } catch (error) {
        await env.MEDIA.delete(key);
        throw error;
      }
      uploaded.push({ id, url: `/media/${encodeURIComponent(key)}`, title: title || alt, alt, category });
    }
  } catch (error) {
    // Roll back this batch so the admin never sees a half-finished upload batch.
    for (const item of uploaded) {
      const row = await env.DB.prepare('SELECT object_key FROM gallery_media WHERE id = ?').bind(item.id).first();
      if (row?.object_key) await env.MEDIA.delete(row.object_key);
      await env.DB.prepare('DELETE FROM gallery_media WHERE id = ?').bind(item.id).run();
    }
    return Response.json({ error: 'This upload batch could not be completed. Please retry these photos.' }, { status: 500 });
  }
  return Response.json({ ok: true, items: uploaded });
}

export async function onRequestDelete({ request, env }) {
  if (!await isAdmin(request, env)) return Response.json({ error: 'Please sign in again.' }, { status: 401 });
  if (!env.DB || !env.MEDIA) return Response.json({ error: 'D1 or R2 is not configured.' }, { status: 503 });
  await ensureTable(env);
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  const ids = Array.isArray(body.ids) ? [...new Set(body.ids.filter(id => typeof id === 'string' && id).slice(0, 100))] : (typeof body.id === 'string' && body.id ? [body.id] : []);
  if (!ids.length) return Response.json({ error: 'Select at least one photo to delete.' }, { status: 400 });
  const deleted = [];
  for (const id of ids) {
    const row = await env.DB.prepare('SELECT object_key, source_url FROM gallery_media WHERE id = ?').bind(id).first();
    if (!row) continue;
    // External starter photos are removed from the gallery record only; R2 uploads are deleted from storage too.
    if (!row.source_url && row.object_key) await env.MEDIA.delete(row.object_key);
    await env.DB.prepare('DELETE FROM gallery_media WHERE id = ?').bind(id).run();
    deleted.push(id);
  }
  return Response.json({ ok: true, deleted: deleted.length, ids: deleted });
}

export async function onRequestPatch({ request, env }) {
  if (!await isAdmin(request, env)) return Response.json({ error: 'Please sign in again.' }, { status: 401 });
  if (!env.DB) return Response.json({ error: 'Database is not configured.' }, { status: 503 });
  await ensureTable(env);
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: 'Invalid request.' }, { status: 400 }); }
  if (typeof body.id !== 'string' || !body.id) return Response.json({ error: 'Image ID is required.' }, { status: 400 });
  const title = typeof body.title === 'string' ? body.title.trim().slice(0, 120) : '';
  const categoryValue = typeof body.category === 'string' ? body.category.toLowerCase() : '';
  if (!CATEGORIES.has(categoryValue)) return Response.json({ error: 'Choose a valid category.' }, { status: 400 });
  const result = await env.DB.prepare('UPDATE gallery_media SET title = ?, category = ? WHERE id = ?').bind(title, categoryValue, body.id).run();
  if (!result.meta?.changes) return Response.json({ error: 'Image not found.' }, { status: 404 });
  return Response.json({ ok: true });
}
