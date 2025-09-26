import "dotenv/config";
import express from "express";
import cors from "cors";
import { handleDemo } from "./routes/demo";
import adminRoutes from "./routes/admin";
import adsRoutes from "./routes/ads";
import supabaseAdmin from "./supabase";
import bcrypt from "bcryptjs";
import type { PostgrestError } from "@supabase/supabase-js";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // Admin routes
  app.use('/api/admin', adminRoutes);

  // Ads routes
  app.use('/api/ads', adsRoutes);

  // Expose safe runtime config for the client
  app.get('/env.js', (_req, res) => {
    const url = process.env.SUPABASE_URL || process.env.SUPABASE_DATABASE_URL || '';
    const anon = process.env.SUPABASE_ANON_KEY || '';
    const bucket = process.env.SUPABASE_BUCKET || '';
    const apiBase = process.env.API_BASE || '';
    const useNetlify = process.env.USE_NETLIFY || '';
    const js = [
      `window.__SUPABASE_URL=${JSON.stringify(url)};`,
      `window.__SUPABASE_ANON_KEY=${JSON.stringify(anon)};`,
      `window.__SUPABASE_BUCKET=${JSON.stringify(bucket)};`,
      `window.__API_BASE=${JSON.stringify(apiBase)};`,
      `window.__USE_NETLIFY=${JSON.stringify(useNetlify)};`,
    ].join('\n');
    res.type('application/javascript').send(js);
  });

  // Debug routes (non-blocking)
  import('./routes/debug').then((m) => {
    try { app.use('/api/debug', m.default); } catch(_) {}
  }).catch(() => {});

  // Ensure storage bucket exists and is public
  (async () => {
    const BUCKET = process.env.SUPABASE_BUCKET ?? '';
    try {
      // Try to list the bucket and make public if needed
      let bucketInfo: any = null;
      try {
        if ((supabaseAdmin.storage as any).getBucket) {
          const { data, error } = await (supabaseAdmin.storage as any).getBucket(BUCKET);
          if (!error) bucketInfo = data;
        } else if ((supabaseAdmin.storage as any).listBuckets) {
          const { data } = await (supabaseAdmin.storage as any).listBuckets();
          bucketInfo = (data || []).find((b: any) => b.name === BUCKET) || null;
        }
      } catch {}
      if (!bucketInfo) {
        await supabaseAdmin.storage.createBucket(BUCKET, { public: true }).catch(() => {});
      } else if (!bucketInfo.public && (supabaseAdmin.storage as any).updateBucket) {
        await (supabaseAdmin.storage as any).updateBucket(BUCKET, { public: true }).catch(() => {});
      }
    } catch {}
  })();

  // Seed admins from env list and single ADMIN_EMAIL
  (async () => {
    try {
      const seedList: { email: string; password: string }[] = [];
      const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
      const ADMIN_PLAIN_PASSWORD = process.env.ADMIN_PLAIN_PASSWORD;
      if (ADMIN_EMAIL && ADMIN_PLAIN_PASSWORD) seedList.push({ email: ADMIN_EMAIL, password: ADMIN_PLAIN_PASSWORD });
      if (process.env.ADMIN_SEED) {
        try {
          const parsed = JSON.parse(process.env.ADMIN_SEED);
          if (Array.isArray(parsed)) {
            for (const it of parsed) {
              if (it?.email && it?.password) seedList.push({ email: String(it.email), password: String(it.password) });
            }
          }
        } catch {}
      }

      const allowEmails = new Set(seedList.map(s => s.email));

      for (const { email, password } of seedList) {
        const { data: existing } = await supabaseAdmin.from('admins').select('*').eq('email', email).limit(1).maybeSingle();
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);
        if (!existing) {
          await supabaseAdmin.from('admins').insert([{ email, password_hash: hash }]);
        } else {
          await supabaseAdmin.from('admins').update({ password_hash: hash }).eq('id', (existing as any).id);
        }
      }

      if (process.env.ADMIN_PRUNE === 'true') {
        try {
          const { data: all } = await supabaseAdmin.from('admins').select('id,email');
          const toDelete = (all || []).filter((row: any) => !allowEmails.has(String(row.email)));
          if (toDelete.length) {
            await supabaseAdmin.from('admins').delete().in('id', toDelete.map((r: any) => r.id));
          }
        } catch {}
      }
    } catch {}
  })();

  return app;
}
