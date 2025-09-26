import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import supabaseAdmin from '../supabase';

const router = Router();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL!;
const ADMIN_PLAIN_PASSWORD = process.env.ADMIN_PLAIN_PASSWORD!;
const ADMIN_JWT_SECRET = process.env.ADMIN_JWT_SECRET || 'change-this-secret';

// Create initial admin if not exists (call once)
router.post('/create-initial', async (req, res) => {
  try {
    if (!ADMIN_EMAIL || !ADMIN_PLAIN_PASSWORD) return res.status(400).json({ error: 'Admin credentials not configured' });

    const { data: existing } = await supabaseAdmin.from('admins').select('id').eq('email', ADMIN_EMAIL).limit(1).maybeSingle();
    if (existing) return res.json({ ok: true, message: 'Admin already exists' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(ADMIN_PLAIN_PASSWORD, salt);

    const { error } = await supabaseAdmin.from('admins').insert([{ email: ADMIN_EMAIL, password_hash: hash }]);
    if (error) return res.status(500).json({ error: error.message });

    return res.json({ ok: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'Missing credentials' });

    console.log('[admin.login] attempt for', email);
    const { data, error } = await supabaseAdmin.from('admins').select('*').eq('email', email).limit(1).maybeSingle();
    if (error) {
      console.error('[admin.login] db error', error);
      return res.status(500).json({ error: error.message });
    }
    if (!data) {
      console.log('[admin.login] not found', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const match = await bcrypt.compare(password, data.password_hash);
    if (!match) {
      console.log('[admin.login] wrong password for', email);
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: data.id, email: data.email }, ADMIN_JWT_SECRET, { expiresIn: '12h' });
    console.log('[admin.login] success for', email);
    return res.json({ token });
  } catch (err: any) {
    console.error('[admin.login] unexpected error', err);
    return res.status(500).json({ error: err.message });
  }
});

// Middleware to protect routes
export function requireAdmin(req: any, res: any, next: any) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: 'Missing authorization header' });
  const parts = auth.split(' ');
  if (parts.length !== 2) return res.status(401).json({ error: 'Invalid authorization header' });
  const token = parts[1];
  try {
    const payload = jwt.verify(token, ADMIN_JWT_SECRET) as any;
    req.admin = payload;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// Create bucket (admin only)
router.post('/create-bucket', requireAdmin, async (req, res) => {
  try {
    const BUCKET = process.env.SUPABASE_BUCKET ?? '';
    const { data, error } = await supabaseAdmin.storage.createBucket(BUCKET, { public: true });
    if (error) return res.status(500).json({ error: error.message });
    return res.json({ ok: true, data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Make bucket public (admin only)
router.post('/make-bucket-public', requireAdmin, async (req, res) => {
  try {
    const BUCKET = process.env.SUPABASE_BUCKET ?? '';

    // Try to retrieve bucket info
    let bucketInfo: any = null;
    try {
      if ((supabaseAdmin.storage as any).getBucket) {
        const { data, error } = await (supabaseAdmin.storage as any).getBucket(BUCKET);
        if (!error) bucketInfo = data;
      } else if ((supabaseAdmin.storage as any).listBuckets) {
        const { data } = await (supabaseAdmin.storage as any).listBuckets();
        bucketInfo = (data || []).find((b: any) => b.name === BUCKET) || null;
      }
    } catch (e) {
      // ignore
    }

    if (bucketInfo && bucketInfo.public) return res.json({ ok: true, message: 'Bucket already public' });

    // Try to update bucket if supported
    try {
      if ((supabaseAdmin.storage as any).updateBucket) {
        const { data, error } = await (supabaseAdmin.storage as any).updateBucket(BUCKET, { public: true });
        if (error) return res.status(500).json({ error: error.message });
        return res.json({ ok: true, data });
      }
    } catch (e: any) {
      // continue to fallback
    }

    // Fallback: try to createBucket with public flag (may error if exists)
    try {
      const { data, error } = await supabaseAdmin.storage.createBucket(BUCKET, { public: true });
      if (error) {
        if (typeof error.message === 'string' && error.message.toLowerCase().includes('already exists')) {
          return res.json({ ok: true, message: 'Bucket exists; please verify public settings in Supabase dashboard' });
        }
        return res.status(500).json({ error: error.message });
      }
      return res.json({ ok: true, data });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Seed example ads (admin only)
router.post('/seed-ads', requireAdmin, async (req, res) => {
  try {
    const BUCKET = process.env.SUPABASE_BUCKET ?? '';
    const sampleImageUrl = req.body.imageUrl || 'https://cdn.builder.io/api/v1/image/assets%2Ff526e7bb336347f88f71132dac2e8f81%2F5aef95e49ca74b93ad68cf434fcdcb4f?format=webp&width=800';

    // fetch image
    const imageResp = await fetch(sampleImageUrl);
    if (!imageResp.ok) return res.status(500).json({ error: 'Failed to fetch sample image' });
    const arrayBuf = await imageResp.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);
    const path = `ads/sample-${Date.now()}.webp`;

    // upload to storage
    const { error: uploadErr } = await supabaseAdmin.storage.from(BUCKET).upload(path, buffer, { contentType: 'image/webp', upsert: true });
    if (uploadErr) {
      console.error('uploadErr', uploadErr);
      // continue even if upload fails
    }

    // insert sample ad
    const ad = {
      title: 'Increíble Titán 750% White Stats',
      description: `20 Champ (4xLv.15) - Oracle + 3x11K\nStats: 1719-1659-1659k\nWhite Stats: 750-730-725k 94HP`,
      power: 477810856,
      realm: 'K3',
      price: 20000,
      commission: '+MM',
      category: 'Full Champ',
      treasures: { champs: 3 },
      heroes_11k: 3,
      mythic_pieces: 20,
      baron_jewels: 12,
      p2p_heroes: 33,
      army_jewels: 11,
      guild_info: { name: 'Imperial' },
      frame_event: 5,
      vinculations: ['Gmail','Facebook'],
      images: [path],
      created_by: req.admin?.id || null
    };

    const { data, error } = await supabaseAdmin.from('ads').insert([ad]).select('*').single();
    if (error) return res.status(500).json({ error: error.message });

    return res.json({ ok: true, ad: data });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

// Dev helper: Seed without auth (only available in dev)
if (process.env.NODE_ENV !== 'production') {
  router.post('/seed-ads-dev', async (req, res) => {
    try {
      const BUCKET = process.env.SUPABASE_BUCKET ?? '';
      const sampleImageUrl = req.body.imageUrl || 'https://cdn.builder.io/api/v1/image/assets%2Ff526e7bb336347f88f71132dac2e8f81%2F5aef95e49ca74b93ad68cf434fcdcb4f?format=webp&width=800';
      const imageResp = await fetch(sampleImageUrl);
      if (!imageResp.ok) return res.status(500).json({ error: 'Failed to fetch sample image' });
      const arrayBuf = await imageResp.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const path = `ads/sample-${Date.now()}.webp`;
      await supabaseAdmin.storage.from(BUCKET).upload(path, buffer, { contentType: 'image/webp', upsert: true }).catch(() => {});

      const ad = {
        title: 'Increíble Titán 750% White Stats',
        description: `20 Champ (4xLv.15) - Oracle + 3x11K\nStats: 1719-1659-1659k\nWhite Stats: 750-730-725k 94HP`,
        power: 477810856,
        realm: 'K3',
        price: 20000,
        commission: '+MM',
        category: 'Full Champ',
        treasures: { champs: 3 },
        heroes_11k: 3,
        mythic_pieces: 20,
        baron_jewels: 12,
        p2p_heroes: 33,
        army_jewels: 11,
        guild_info: { name: 'Imperial' },
        frame_event: 5,
        vinculations: ['Gmail','Facebook'],
        images: [path]
      };
      const { data, error } = await supabaseAdmin.from('ads').insert([ad]).select('*').single();
      if (error) return res.status(500).json({ error: error.message });
      return res.json({ ok: true, ad: data });
    } catch (err: any) {
      return res.status(500).json({ error: err.message });
    }
  });
}

// Create admin (protected)
router.post('/create', requireAdmin, async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Missing email or password' });

    const { data: existing, error: fetchErr } = await supabaseAdmin.from('admins').select('id').eq('email', email).limit(1).maybeSingle();
    if (fetchErr) return res.status(500).json({ error: fetchErr.message });
    if (existing) return res.status(400).json({ error: 'Admin already exists' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);

    const { error } = await supabaseAdmin.from('admins').insert([{ email, password_hash: hash }]);
    if (error) return res.status(500).json({ error: error.message });

    return res.json({ ok: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
