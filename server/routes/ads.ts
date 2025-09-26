import { Router } from 'express';
import multer from 'multer';
import supabaseAdmin from '../supabase';
import { requireAdmin } from './admin';
import { v4 as uuidv4 } from 'uuid';

const upload = multer({ storage: multer.memoryStorage(), limits: { files: 20, fileSize: 10 * 1024 * 1024 } });
const router = Router();
const BUCKET = process.env.SUPABASE_BUCKET ?? '';

// Create ad (protected) - accepts multipart/form-data
router.post('/', requireAdmin, upload.array('images', 20), async (req, res) => {
  try {
    const {
      title,
      description,
      power,
      realm,
      price,
      commission,
      category,
      treasures,
      heroes_11k,
      mythic_pieces,
      baron_jewels,
      p2p_heroes,
      army_jewels,
      guild_info,
      frame_event,
      vinculations
    } = req.body;

    // upload images
    const files = req.files as Express.Multer.File[] | undefined;
    const uploadedPaths: string[] = [];

    if (files && files.length) {
      for (const file of files) {
        const id = uuidv4();
        const ext = file.originalname.split('.').pop() || 'jpg';
        const path = `ads/${id}.${ext}`;
        const { error } = await supabaseAdmin.storage.from(BUCKET).upload(path, file.buffer, { upsert: false, contentType: file.mimetype });
        if (error) {
          console.error('Upload error', error);
          return res.status(500).json({ error: error.message });
        }
        uploadedPaths.push(path);
      }
    }

    const ad = {
      title,
      description,
      power: power ? Number(power) : null,
      realm,
      price: price ? Number(price) : null,
      commission,
      category,
      treasures: treasures ? JSON.parse(treasures) : null,
      heroes_11k: heroes_11k ? Number(heroes_11k) : null,
      mythic_pieces: mythic_pieces ? Number(mythic_pieces) : null,
      baron_jewels: baron_jewels ? Number(baron_jewels) : null,
      p2p_heroes: p2p_heroes ? Number(p2p_heroes) : null,
      army_jewels: army_jewels ? Number(army_jewels) : null,
      guild_info: guild_info ? JSON.parse(guild_info) : null,
      frame_event,
      vinculations: vinculations ? (Array.isArray(vinculations) ? vinculations : JSON.parse(vinculations)) : null,
      images: uploadedPaths,
      // private contact fields should be empty when admin posts
      guest_email: null,
      guest_phone: null,
      guest_whatsapp: null,
      guest_telegram: null,
      status: 'approved',
      created_by: req.admin?.id || null,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabaseAdmin.from('ads').insert([ad]).select('*').single();
    if (error) {
      console.error('Insert ad error', error);
      return res.status(500).json({ error: error.message });
    }

    return res.json({ ok: true, ad: data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Delete ad or account
router.delete('/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    let table: 'ads' | 'accounts' | null = null;
    let row: any = null;

    // try ads then accounts
    try {
      const { data } = await supabaseAdmin.from('ads').select('*').eq('id', id).maybeSingle();
      if (data) { row = data; table = 'ads'; }
    } catch (e) {}
    if (!row) {
      try {
        const { data } = await supabaseAdmin.from('accounts').select('*').eq('id', id).maybeSingle();
        if (data) { row = data; table = 'accounts'; }
      } catch (e) {}
    }

    if (!row) return res.status(404).json({ error: 'Item not found' });

    // delete images (best-effort)
    if (row.images && Array.isArray(row.images)) {
      for (const path of row.images) {
        const normalized = String(path).replace(/^https?:\/\/[^/]+\/storage\/v1\/object\/public\/[^/]+\//, '').replace(/^\/+/, '');
        await supabaseAdmin.storage.from(BUCKET).remove([normalized]).catch(() => {});
      }
    }

    const { error } = await supabaseAdmin.from(table as string).delete().eq('id', id);
    if (error) return res.status(500).json({ error: error.message });

    return res.json({ ok: true, table });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Update ad or account (limited fields)
router.patch('/:id', requireAdmin, async (req, res) => {
  try {
    const id = req.params.id;
    const allowed = ['title','description','price','commission','category','realm','power'];
    const payload: any = {};
    for (const k of allowed) if (k in req.body) payload[k] = req.body[k];
    if (!Object.keys(payload).length) return res.status(400).json({ error: 'No fields to update' });

    const { data, error } = await supabaseAdmin.from('ads').update(payload).eq('id', id).select('*').maybeSingle();
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, ad: data ? { ...data, _source: 'ads' } : null });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Helper: convert storage paths to signed URLs (1 day)
async function signedUrlsForImages(paths: string[] | null) {
  if (!paths || !paths.length) return [] as string[];
  const urls: string[] = [];
  for (const p of paths) {
    // If it's already a full URL, trust it
    if (typeof p === 'string' && (p.startsWith('http://') || p.startsWith('https://'))) {
      urls.push(p);
      continue;
    }

    // Normalize path: remove leading slashes
    const normalized = String(p).replace(/^\/+/, '');

    try {
      const { data } = await supabaseAdmin.storage.from(BUCKET).createSignedUrl(normalized, 60 * 60 * 24);
      if (data && (data as any).signedURL) {
        urls.push((data as any).signedURL);
        continue;
      }
    } catch (e) {
      // continue to fallback
    }

    // Fallback to public url
    const BASE = process.env.SUPABASE_URL || process.env.SUPABASE_DATABASE_URL || '';
    urls.push(`${BASE}/storage/v1/object/public/${BUCKET}/${encodeURIComponent(normalized)}`);
  }
  return urls;
}

// Helper: map arbitrary account row to our ad shape
function normalizeAd(row: any){
  const candidateImages = row?.images || row?.photos || row?.pictures || row?.image_urls || row?.image || row?.photo || [];
  const images = Array.isArray(candidateImages) ? candidateImages : (candidateImages ? [candidateImages] : []);
  return {
    id: row.id,
    title: row.title || row.name || row.account_title || '—',
    description: row.description || row.details || '',
    power: row.power || row.might || null,
    realm: row.realm || row.kingdom || row.server || null,
    price: row.price || row.amount || null,
    commission: row.commission || row.fee || null,
    category: row.category || row.tier || null,
    treasures: row.treasures ?? row.items ?? null,
    heroes_11k: row.heroes_11k ?? row.heroes11k ?? null,
    mythic_pieces: row.mythic_pieces ?? row.mythic ?? null,
    baron_jewels: row.baron_jewels ?? null,
    p2p_heroes: row.p2p_heroes ?? null,
    army_jewels: row.army_jewels ?? null,
    guild_info: row.guild_info ?? null,
    frame_event: row.frame_event ?? null,
    vinculations: row.vinculations ?? null,
    images,
    _source: row._source || 'accounts'
  };
}

// List ads (public)
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('ads').select('*');
    if (error) return res.status(500).json({ error: error.message });

    const sanitize = (ad: any) => {
      const { created_by, private_notes, seller_contact, cost_price, internal_tags, guest_email, guest_phone, guest_whatsapp, guest_telegram, ...rest } = ad || {};
      return rest;
    };

    const rows = (data || []).map((r: any) => ({ ...sanitize(r), _source: 'ads' }));
    const ads = await Promise.all(rows.map(async (ad: any) => ({
      ...ad,
      images: await signedUrlsForImages(ad.images || [])
    })));
    return res.json({ ads });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// List ads for admin (ads + accounts union)
router.get('/admin', requireAdmin, async (req, res) => {
  try {
    const rows: any[] = [];
    // 1) ads table
    try {
      const { data } = await supabaseAdmin.from('ads').select('*');
      console.log('[admin.list] fetched ads count:', Array.isArray(data) ? data.length : 0, 'for admin:', req.admin?.email);
      rows.push(...(data || []).map((r: any) => ({ ...r, _source: 'ads' })));
    } catch (e) { console.error('admin list: ads fetch error', e); }

    // 2) accounts table (normalize to ad shape)
    try {
      const { data } = await supabaseAdmin.from('accounts').select('*');
      console.log('[admin.list] fetched accounts count:', Array.isArray(data) ? data.length : 0, 'for admin:', req.admin?.email);
      if (Array.isArray(data)) {
        rows.push(...data.map((r: any) => ({ ...normalizeAd(r), _source: 'accounts' })));
      }
    } catch (e) { console.error('admin list: accounts fetch error', e); }

    const ads = await Promise.all(rows.map(async (ad: any) => ({
      ...ad,
      images: await signedUrlsForImages(ad.images || [])
    })));

    console.log('[admin.list] returning total items:', ads.length, 'for admin:', req.admin?.email);
    return res.json({ ads });
  } catch (err: any) {
    console.error('[admin.list] unexpected error', err);
    return res.status(500).json({ error: err.message });
  }
});

// Like ad (public)
router.post('/:id/like', async (req, res) => {
  try {
    const id = req.params.id;
    const { data: existing, error: fetchErr } = await supabaseAdmin.from('ads').select('id, likes').eq('id', id).maybeSingle();
    if (fetchErr) return res.status(500).json({ error: fetchErr.message });
    if (!existing) return res.status(404).json({ error: 'Ad not found' });
    const current = (existing.likes || 0) as number;
    const { data, error } = await supabaseAdmin.from('ads').update({ likes: current + 1 }).eq('id', id).select('*').single();
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, likes: data.likes });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Get ad
router.get('/:id', async (req, res) => {
  try {
    const id = req.params.id;
    const { data, error } = await supabaseAdmin.from('ads').select('*').eq('id', id).maybeSingle();
    if (error) return res.status(500).json({ error: error.message });
    if (!data) return res.status(404).json({ error: 'Not found' });

    const { created_by, private_notes, seller_contact, cost_price, internal_tags, guest_email, guest_phone, guest_whatsapp, guest_telegram, ...rest } = data as any;
    const sanitized = { ...rest, _source: 'ads' };
    sanitized.images = await signedUrlsForImages(sanitized.images || []);
    return res.json({ ad: sanitized });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Publish ad as guest (no auth)
router.post('/guest', upload.array('images', 20), async (req, res) => {
  try {
    const {
      guest_email,
      guest_phone,
      guest_whatsapp,
      guest_telegram,
      title,
      description,
      power,
      realm,
      price,
      commission,
      category,
      treasures,
      heroes_11k,
      mythic_pieces,
      baron_jewels,
      p2p_heroes,
      army_jewels,
      guild_info,
      frame_event,
      vinculations
    } = req.body as any;

    if (!guest_email || !guest_phone) {
      return res.status(400).json({ error: 'guest_email and guest_phone are required' });
    }

    const files = req.files as Express.Multer.File[] | undefined;
    const uploaded: string[] = [];

    if (files && files.length) {
      for (const file of files) {
        const id = uuidv4();
        const ext = file.originalname.split('.').pop() || 'jpg';
        const path = `ads/${id}.${ext}`;
        const { error } = await supabaseAdmin.storage.from(BUCKET).upload(path, file.buffer, { upsert: false, contentType: file.mimetype });
        if (error) return res.status(500).json({ error: error.message });
        uploaded.push(path);
      }
    }

    const payload = {
      guest_email: String(guest_email),
      guest_phone: String(guest_phone),
      guest_whatsapp: guest_whatsapp ? String(guest_whatsapp) : null,
      guest_telegram: guest_telegram ? String(guest_telegram) : null,
      title: title || null,
      description: description || null,
      power: power ? Number(power) : null,
      realm: realm || null,
      price: price ? Number(price) : null,
      commission: commission || null,
      category: category || null,
      treasures: treasures ? JSON.parse(treasures) : null,
      heroes_11k: heroes_11k ? Number(heroes_11k) : null,
      mythic_pieces: mythic_pieces ? Number(mythic_pieces) : null,
      baron_jewels: baron_jewels ? Number(baron_jewels) : null,
      p2p_heroes: p2p_heroes ? Number(p2p_heroes) : null,
      army_jewels: army_jewels ? Number(army_jewels) : null,
      guild_info: guild_info ? JSON.parse(guild_info) : null,
      frame_event: frame_event || null,
      vinculations: vinculations ? (Array.isArray(vinculations) ? vinculations : JSON.parse(vinculations)) : null,
      images: uploaded,
      status: 'pending',
      created_by: null,
      created_at: new Date().toISOString()
    };

    const { data, error } = await supabaseAdmin.from('ads').insert([payload]).select('*').single();
    if (error) return res.status(500).json({ error: error.message });

    return res.json({ ok: true, ad: data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
