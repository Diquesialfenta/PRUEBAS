export async function apiFetch(path: string, opts: RequestInit = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('admin_token') : null;
  const headers: Record<string, string> = { ...(opts.headers as Record<string, string> || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;

  // Prefer runtime/vite configured API base when provided
  const runtimeBase = (typeof window !== 'undefined' ? (window as any).__API_BASE : undefined) as string | undefined;
  const viteEnv: any = (typeof import.meta !== 'undefined' && (import.meta as any).env) ? (import.meta as any).env : undefined;
  const viteBase = (viteEnv ? viteEnv.VITE_API_BASE : undefined) as string | undefined;
  const useNetlify = (typeof window !== 'undefined' ? (window as any).__USE_NETLIFY : undefined) ?? (viteEnv ? viteEnv.VITE_USE_NETLIFY : undefined);

  const basesRaw = [runtimeBase, viteBase, '', (useNetlify ? '/.netlify/functions' : undefined), (typeof window !== 'undefined' ? window.location.origin : '')].filter(Boolean) as string[];
  const bases = Array.from(new Set(basesRaw)); // de-dupe

  const normalizePath = (p: string) => (p.startsWith('/') ? p : `/${p}`);

  let lastError: any = null;
  for (const base of bases) {
    const p = normalizePath(path);
    const url = base
      ? (() => {
          try {
            return new URL(`/api${p}`, base).toString();
          } catch {
            const b = String(base).replace(/\/$/, '');
            return `${b}/api${p}`;
          }
        })()
      : `/api${p}`;
    try {
      const res = await fetch(url, { credentials: 'same-origin', ...opts, headers });
      const text = await res.text();
      let body: any = {};
      try { body = text ? JSON.parse(text) : {}; } catch { body = { raw: text }; }
      if (!res.ok) {
        const errorMessage = body?.error?.message || body?.error || body?.message || (typeof body === 'string' ? body : 'Unknown error');
        if (res.status === 401 || res.status === 403) {
          // Auth errors are definitive, don't try other bases
          throw new Error(`HTTP ${res.status} - ${errorMessage}`);
        }
        // 404/5xx: try next base
        lastError = new Error(`HTTP ${res.status} - ${errorMessage}`);
        continue;
      }
      return body;
    } catch (err: any) {
      // Log concise message once; avoid noisy [object Object]
      const msg = err?.message || String(err);
      try { console.warn('apiFetch attempt failed', msg); } catch {}
      lastError = err instanceof Error ? err : new Error(String(err));
    }
  }

  throw lastError || new Error('Network error');
}
