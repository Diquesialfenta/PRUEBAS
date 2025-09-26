import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { supabaseClient } from '@/lib/supabase-client';

export default function AdminPanel(){
  const [ads, setAds] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [debugOpen, setDebugOpen] = useState(false);
  const [lastErrorMsg, setLastErrorMsg] = useState<string | null>(null);
  const nav = useNavigate();

  useEffect(() => {
    const t = async () => {
      try {
        setLoading(true);
        // 1) API (admin)
        try {
          console.log('[AdminPanel] fetching /api/ads/admin');
          const res = await apiFetch('/ads/admin');
          console.log('[AdminPanel] /api/ads/admin response:', res);
          if (Array.isArray(res?.ads) && res.ads.length) { setAds(res.ads); return; }
        } catch (e) {
          try { console.error('AdminPanel /api/ads error:', JSON.stringify(e)); } catch (_) { console.error('AdminPanel /api/ads error:', e); }
          try { setLastErrorMsg(typeof e === 'string' ? e : JSON.stringify(e)); } catch { setLastErrorMsg(String(e)); }
        }
        // 2) Supabase 'ads'
        try {
          console.log('[AdminPanel] fetching supabaseClient.from("ads")');
          const { data, error } = await supabaseClient.from('ads').select('*');
          console.log('[AdminPanel] supabase ads result:', { dataLength: Array.isArray(data) ? data.length : 0, error });
          if (error) {
            try { console.error('AdminPanel supabase ads error:', error, Object.getOwnPropertyNames(error || {}), 'message:', error?.message); } catch(_) { console.error('AdminPanel supabase ads error:', error); }
          }
          if (!error && Array.isArray(data) && data.length) { setAds(data.map(d => ({...d, _source:'ads'}))); return; }
        } catch (e) { try { console.error('AdminPanel supabase ads:', e, Object.getOwnPropertyNames(e || {})); } catch (_) { console.error('AdminPanel supabase ads:', e); } }

        // Try direct fetch with token (bypass apiFetch) for debugging
        try {
          const token = localStorage.getItem('admin_token');
          if (token) {
            console.log('[AdminPanel] trying direct fetch /api/ads/admin with token');
            const raw = await fetch('/api/ads/admin', { method: 'GET', headers: { Authorization: `Bearer ${token}` }, credentials: 'same-origin' });
            console.log('[AdminPanel] direct fetch status', raw.status);
            const txt = await raw.text();
            let parsed: any = {};
            try { parsed = txt ? JSON.parse(txt) : {}; } catch (e) { parsed = { raw: txt }; }
            console.log('[AdminPanel] direct fetch body', parsed);
            if (raw.ok && Array.isArray(parsed?.ads) && parsed.ads.length) { setAds(parsed.ads); return; }
          } else {
            console.log('[AdminPanel] no admin_token in localStorage for direct fetch');
          }
        } catch (e) { console.error('AdminPanel direct fetch failed', e); }

        // 3) Fallback: accounts
        try {
          console.log('[AdminPanel] fetching supabaseClient.from("accounts") fallback');
          const { data, error } = await supabaseClient.from('accounts').select('*');
          console.log('[AdminPanel] supabase accounts result:', { dataLength: Array.isArray(data) ? data.length : 0, error });
          if (!error && Array.isArray(data) && data.length) { setAds(data.map(d => ({ ...d, _source: 'accounts' }))); return; }
        } catch (e) { console.error('AdminPanel supabase accounts fetch error', e); }

        // End: no data
        console.log('[AdminPanel] no ads found from API or Supabase');
      } finally { setLoading(false); }
    };
    t();
  }, []);

  const createDemoAd = async () => {
    try {
      setSeeding(true);
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='450'>
        <defs>
          <linearGradient id='g' x1='0' x2='1'>
            <stop offset='0%' stop-color='#3b82f6'/>
            <stop offset='100%' stop-color='#8b5cf6'/>
          </linearGradient>
        </defs>
        <rect width='100%' height='100%' fill='url(#g)'/>
        <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='white' font-size='40' font-family='Inter'>ESSENCIAL Demo</text>
      </svg>`;
      const file = new File([new Blob([svg], { type: 'image/svg+xml' })], 'demo.svg', { type: 'image/svg+xml' });
      const fd = new FormData();
      fd.append('title', 'Cuenta Demo Emperor');
      fd.append('description', 'Cuenta de demostración creada automáticamente para verificar el flujo.');
      fd.append('power', '150000000');
      fd.append('realm', '999');
      fd.append('price', '999');
      fd.append('commission', 'Incluida');
      fd.append('category', 'Emperor');
      fd.append('treasures', JSON.stringify({ raw: 'Caja legendaria, cofre raro' }));
      fd.append('heroes_11k', '2');
      fd.append('mythic_pieces', '6');
      fd.append('baron_jewels', '3');
      fd.append('p2p_heroes', '8');
      fd.append('army_jewels', '10');
      fd.append('guild_info', JSON.stringify({ realm: '999' }));
      fd.append('frame_event', '5');
      fd.append('vinculations', JSON.stringify(['Gmail','Facebook']));
      fd.append('images', file, file.name);

      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/ads', { method: 'POST', body: fd, headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      const body = await res.json();
      if (!res.ok) throw body;
      setAds(prev => [body.ad, ...prev]);
      alert('Anuncio de ejemplo creado');
    } catch (err:any) {
      alert(err?.error || 'No se pudo crear el anuncio de ejemplo');
    } finally {
      setSeeding(false);
    }
  };

  if (!localStorage.getItem('admin_token')){
    nav('/admin/login');
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-cinzel text-3xl font-extrabold text-gold text-shadow tracking-wide">Admin Panel</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="bg-card/60 border-royal ring-1 ring-royal/30">
            <CardHeader>
              <div className="flex justify-between items-center gap-2">
                <CardTitle className="font-cinzel text-royal">Create New Ad</CardTitle>
                <Button size="sm" variant="secondary" onClick={createDemoAd} disabled={seeding}>
                  {seeding ? 'Creando...' : 'Crear anuncio de ejemplo'}
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <AdForm onCreated={(ad) => setAds(prev => [ad, ...prev])} />
            </CardContent>
          </Card>

          <div className="mt-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xl font-semibold text-gem">Existing Ads</h2>
              <div className="text-sm text-muted-foreground">Items: {ads.length}</div>
            </div>

            <div className="space-y-4">
              {ads.map(a => (
                <Card key={a.id} className="p-3 bg-card/50">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">{a.title}</div>
                      <div className="text-xs text-muted-foreground">Source: {a._source || 'ads'}</div>
                      <div className="text-sm text-muted-foreground">{a.price ? `$${a.price}` : '—'}</div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={async () => {
                        const newPrice = prompt('Nuevo precio USD (deja vacío para no cambiar):', a.price ?? '');
                        const newTitle = prompt('Nuevo título (deja vacío para no cambiar):', a.title ?? '');
                        const payload: any = {};
                        if (newPrice !== null && newPrice !== '') payload.price = Number(newPrice);
                        if (newTitle !== null && newTitle !== '') payload.title = newTitle;
                        if (!Object.keys(payload).length) return;
                        try {
                          const res = await apiFetch(`/ads/${a.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
                          if (res?.ad) setAds(prev => prev.map(x => x.id === a.id ? res.ad : x));
                          alert('Actualizado');
                        } catch(e){
                          try { console.error('Update failed', JSON.stringify(e)); } catch(_) { console.error('Update failed', e); }
                          alert('Update failed');
                        }
                      }}>Edit</Button>
                      <Button variant="outline" size="sm" onClick={async () => {
                        if (!confirm('Delete this ad?')) return;
                        try {
                          await apiFetch(`/ads/${a.id}`, { method: 'DELETE' });
                          setAds(prev => prev.filter(x => x.id !== a.id));
                        } catch(e){
                          try { console.error('Delete failed', JSON.stringify(e)); } catch(_) { console.error('Delete failed', e); }
                          alert('Delete failed');
                        }
                      }}>Delete</Button>
                    </div>
                  </div>
                </Card>
              ))}

              {ads.length === 0 && (
                <Card className="text-center py-12">
                  <CardContent>
                    <div className="text-muted-foreground mb-4">No ads available</div>
                    <Button onClick={() => setDebugOpen(s => !s)} variant="ghost">{debugOpen ? 'Hide Debug' : 'Show Debug'}</Button>
                    {debugOpen && (
                      <div className="mt-4 text-xs text-left bg-background/20 p-3 rounded">
                        <div>Last error: {lastErrorMsg || 'none'}</div>
                        <pre className="whitespace-pre-wrap mt-2 text-[11px]">{JSON.stringify(ads, null, 2)}</pre>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>

        <aside>
          <Card className="bg-card/60 border-royal ring-1 ring-royal/30">
            <CardHeader>
              <CardTitle className="font-cinzel text-royal">Admin Info</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm">Logged as: <strong>{localStorage.getItem('admin_email') || 'admin'}</strong></div>
              <div className="mt-3">
                <Button onClick={() => { localStorage.removeItem('admin_token'); localStorage.removeItem('admin_email'); nav('/admin/login'); }}>Logout</Button>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}

function AdForm({ onCreated }: { onCreated?: (ad: any) => void }){
  const [title,setTitle] = useState('');
  const [description,setDescription] = useState('');
  const [power,setPower] = useState('');
  const [realm,setRealm] = useState('');
  const [price,setPrice] = useState('');
  const [commission,setCommission] = useState('');
  const [category,setCategory] = useState('');
  const [treasures,setTreasures] = useState('');
  const [heroes11k,setHeroes11k] = useState('');
  const [mythicPieces,setMythicPieces] = useState('');
  const [baronJewels,setBaronJewels] = useState('');
  const [p2pHeroes,setP2PHeroes] = useState('');
  const [armyJewels,setArmyJewels] = useState('');
  const [guildRealm,setGuildRealm] = useState('');
  const [frameEvent,setFrameEvent] = useState('');
  const [vinculations,setVinculations] = useState<string[]>([]);
  const [images,setImages] = useState<File[]>([]);
  const [submitting,setSubmitting] = useState(false);

  const toggleVinc = (name: string) => {
    setVinculations(prev => prev.includes(name) ? prev.filter(p => p !== name) : [...prev, name]);
  };

  const submit = async (e: any) => {
    e.preventDefault();
    if (!images.length) {
      alert('Agrega al menos una imagen');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      fd.append('power', power);
      fd.append('realm', realm);
      fd.append('price', price);
      fd.append('commission', commission);
      fd.append('category', category);

      // details
      fd.append('treasures', JSON.stringify({ raw: treasures }));
      fd.append('heroes_11k', heroes11k);
      fd.append('mythic_pieces', mythicPieces);
      fd.append('baron_jewels', baronJewels);
      fd.append('p2p_heroes', p2pHeroes);
      fd.append('army_jewels', armyJewels);

      // guild info
      fd.append('guild_info', JSON.stringify({ realm: guildRealm }));
      fd.append('frame_event', frameEvent);

      // vinculations
      fd.append('vinculations', JSON.stringify(vinculations));

      if (images.length) images.forEach(f => fd.append('images', f, f.name));

      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/ads', { method: 'POST', body: fd, headers: token ? { Authorization: `Bearer ${token}` } : undefined });
      const body = await res.json();
      if (!res.ok) throw body;
      onCreated?.(body.ad);
      alert('Ad created');
      // reset
      setTitle(''); setDescription(''); setPower(''); setRealm(''); setPrice(''); setCommission(''); setCategory(''); setImages([]);
      setTreasures(''); setHeroes11k(''); setMythicPieces(''); setBaronJewels(''); setP2PHeroes(''); setArmyJewels(''); setGuildRealm(''); setFrameEvent(''); setVinculations([]);
    } catch (err:any){
      alert(err?.error || 'Create failed');
    } finally { setSubmitting(false); }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <div>
        <label className="text-sm">Título del Anuncio *</label>
        <Input value={title} onChange={e => setTitle(e.target.value)} required />
      </div>
      <div>
        <label className="text-sm">Descripción *</label>
        <textarea value={description} onChange={e => setDescription(e.target.value)} required className="w-full rounded-md border p-2 bg-background text-foreground" rows={5} />
        <div className="text-xs text-muted-foreground">Aviso: No incluyas datos personales, nombres de cuentas, gremios o información de contacto.</div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-sm">Poder (M)</label>
          <Input value={power} onChange={e => setPower(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Reino</label>
          <Input value={realm} onChange={e => setRealm(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-sm">Precio (USD) *</label>
          <Input value={price} onChange={e => setPrice(e.target.value)} required />
        </div>
        <div>
          <label className="text-sm">Comisión</label>
          <Select value={commission} onValueChange={(v) => setCommission(v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona comisión" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Incluida">Incluida</SelectItem>
              <SelectItem value="+MM">+MM</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <label className="text-sm">Categoría</label>
        <Select value={category} onValueChange={(v) => setCategory(v)}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Selecciona una categoría" />
          </SelectTrigger>
          <SelectContent>
            {[
              'Emperor','Full Champ','Semi Champ','Low Might','Full Mythic','Semi RL','Rally Trap','Filler T5','Filler T4','Hyper','Guild'
            ].map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="text-sm">Tesoros e Ítems Especiales (descripción)</label>
          <Input value={treasures} onChange={e => setTreasures(e.target.value)} placeholder="Ej: Caja legendaria, cofre raro..." />
        </div>
        <div>
          <label className="text-sm">Héroes 11K</label>
          <Select value={heroes11k} onValueChange={(v) => setHeroes11k(v)}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecciona cantidad" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">0</SelectItem>
              <SelectItem value="1">1</SelectItem>
              <SelectItem value="2">2</SelectItem>
              <SelectItem value="3">3</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <label className="text-sm">Piezas Champ Míticas</label>
          <Input value={mythicPieces} onChange={e => setMythicPieces(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Joyas de Barón</label>
          <Input value={baronJewels} onChange={e => setBaronJewels(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Héroes P2P Dorados</label>
          <Input value={p2pHeroes} onChange={e => setP2PHeroes(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 mt-2">
        <div>
          <label className="text-sm">Joyas de Ejército</label>
          <Input value={armyJewels} onChange={e => setArmyJewels(e.target.value)} />
        </div>
        <div>
          <label className="text-sm">Reino del Gremio (si aplica)</label>
          <Input value={guildRealm} onChange={e => setGuildRealm(e.target.value)} />
        </div>
      </div>

      <div className="mt-2">
        <label className="text-sm">Marco de Evento (si aplica)</label>
        <Input value={frameEvent} onChange={e => setFrameEvent(e.target.value)} placeholder="5" />
      </div>

      <div className="mt-2">
        <label className="text-sm">Vinculaciones activas</label>
        <div className="grid grid-cols-2 gap-2 mt-1">
          {['Gmail','Google Play','Facebook','Game Center','Huawei AppGallery','Amazon','WeChat','Steam','IGG Account'].map((v) => (
            <label key={v} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={vinculations.includes(v)} onChange={() => toggleVinc(v)} />
              <span>{v}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <label className="text-sm">Imágenes (máx 20)</label>
        <input type="file" multiple accept="image/*" onChange={(e) => setImages(Array.from(e.target.files || []))} />
        <div className="text-xs text-muted-foreground">Haz clic en una imagen previsualizada para marcarla como principal (no implementado en la demo).</div>
      </div>

      <div>
        <Button type="submit" disabled={submitting}>{submitting ? 'Uploading...' : 'Publicar anuncio'}</Button>
      </div>
    </form>
  );
}
