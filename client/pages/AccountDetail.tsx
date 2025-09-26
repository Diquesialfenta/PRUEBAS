import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

function renderTreasures(treasures: any) {
  if (!treasures) return <div className="text-muted-foreground">—</div>;
  // Array of named treasures
  if (Array.isArray(treasures)) {
    return (
      <div className="flex flex-wrap gap-2">
        {treasures.map((t: any, i: number) => (
          <div key={i} className="px-3 py-1 bg-gradient-to-r from-royal to-royal-dark text-white rounded-md text-sm shadow-sm">{String(t)}</div>
        ))}
      </div>
    );
  }
  // Object e.g. { "Cofre raro": 3 }
  if (typeof treasures === 'object') {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {Object.entries(treasures).map(([k, v]) => (
          <div key={k} className="flex items-center gap-3 p-2 bg-gradient-to-r from-background/5 to-background/10 rounded-md">
            <div className="w-9 h-9 rounded-md bg-gold text-black flex items-center justify-center font-bold">{String(v)}</div>
            <div className="text-sm font-semibold text-foreground">{k}</div>
          </div>
        ))}
      </div>
    );
  }
  return <div className="text-sm">{String(treasures)}</div>;
}

export default function AccountDetail() {
  const { id } = useParams();
  const [ad, setAd] = useState<any | null>(null);
  const [mainIndex, setMainIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  const [likes, setLikes] = useState<number>(0);
  useEffect(() => {
    if (ad) setLikes(ad.likes ?? 0);
  }, [ad]);

  const WA_NUMBER = "13479448770";
  const openWhatsApp = () => {
    const text = encodeURIComponent(`Hola, estoy interesado en la cuenta "${ad?.title || ''}" (ID: ${ad?.id || ''}). ¿Está disponible?`);
    window.open(`https://wa.me/${WA_NUMBER}?text=${text}`, "_blank");
  };

  const handleLike = async () => {
    setLikes((s) => s + 1);
    try {
      const res = await fetch(`/api/ads/${ad?.id}/like`, { method: 'POST' });
      if (res.ok) {
        const body = await res.json();
        if (body && typeof body.likes === 'number') setLikes(body.likes);
      }
    } catch (e) {
      setLikes((s) => Math.max(0, s - 1));
    }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!id) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/ads/${id}`);
        const body = await res.json();
        if (!mounted) return;
        setAd(body?.ad || null);
      } catch (e) {
        setAd(null);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto p-6">Loading...</div>
    );
  }

  if (!ad) {
    return (
      <div className="container mx-auto p-6">
        <h2 className="text-2xl font-semibold">Cuenta no encontrada</h2>
        <p className="text-muted-foreground mt-2">La cuenta solicitada no existe o fue eliminada.</p>
        <div className="mt-4">
          <Link to="/accounts">
            <Button variant="outline">Volver a Cuentas</Button>
          </Link>
        </div>
      </div>
    );
  }

  const images: string[] = Array.isArray(ad.images) && ad.images.length ? ad.images : ["/placeholder.svg"];

  return (
    <div className="container mx-auto p-6 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Image, title, stats, treasures, description */}
        <main className="lg:col-span-2">
          <div className="bg-card rounded-md p-3 shadow-md">
            <div className="rounded-md overflow-hidden bg-black">
              <img src={images[mainIndex]} alt={ad.title} className="w-full h-[360px] object-contain bg-black" onError={(e)=>{(e.currentTarget as HTMLImageElement).src = '/placeholder.svg';}} />
            </div>

            <div className="mt-3 flex items-start gap-4">
              <div className="flex-1">
                <h1 className="text-2xl md:text-3xl font-cinzel font-bold leading-tight">{ad.title}</h1>
                <div className="mt-2 text-muted-foreground text-sm">Publicado: {ad.created_at ? new Date(ad.created_at).toLocaleDateString() : '—'} • {ad.views || 0} Vistas • {ad.category || ''}</div>
              </div>

              <div className="hidden md:block w-44">
                {/* placeholder for future badges */}
              </div>
            </div>

            <div className="mt-3 flex gap-2 overflow-x-auto">
              {images.map((src, idx) => (
                <button key={idx} onClick={() => setMainIndex(idx)} className={`flex-shrink-0 rounded-md overflow-hidden border ${idx===mainIndex? 'ring-2 ring-gold': 'border-border'}`}>
                  <img src={src} alt={`thumb-${idx}`} className="w-20 h-12 object-cover" onError={(e)=>{(e.currentTarget as HTMLImageElement).src = '/placeholder.svg';}} />
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-2 bg-background/10 rounded-md">
                <div className="text-muted-foreground text-xs">Poder</div>
                <div className="font-semibold text-sm">{ad.power || '—'}</div>
              </div>
              <div className="p-2 bg-background/10 rounded-md">
                <div className="text-muted-foreground text-xs">Tropas</div>
                <div className="font-semibold text-sm">{ad.troops || '—'}</div>
              </div>
              <div className="p-2 bg-background/10 rounded-md">
                <div className="text-muted-foreground text-xs">Héroes 11K</div>
                <div className="font-semibold text-sm">{ad.heroes_11k ?? '—'}</div>
              </div>
              <div className="p-2 bg-background/10 rounded-md">
                <div className="text-muted-foreground text-xs">Joyas de Barón</div>
                <div className="font-semibold text-sm">{ad.baron_jewels ?? '—'}</div>
              </div>
            </div>

            <div className="mt-6">
              <h3 className="text-lg font-semibold">Tesoros e Ítems Especiales</h3>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 bg-background/5 rounded-md">
                  <div className="text-sm text-muted-foreground">Héroes 11K</div>
                  <div className="text-xl font-bold text-gold">{ad.heroes_11k ?? '—'}</div>
                </div>

                <div className="p-3 bg-background/5 rounded-md">
                  <div className="text-sm text-muted-foreground">Piezas Champ Míticas</div>
                  <div className="text-xl font-bold text-gold">{ad.mythic_pieces ?? '—'}</div>
                </div>

                <div className="p-3 bg-background/5 rounded-md">
                  <div className="text-sm text-muted-foreground">Joyas de Barón</div>
                  <div className="text-xl font-bold text-gold">{ad.baron_jewels ?? '—'}</div>
                </div>

                <div className="p-3 bg-background/5 rounded-md">
                  <div className="text-sm text-muted-foreground">Héroes P2P Dorados</div>
                  <div className="text-xl font-bold text-gold">{ad.p2p_heroes ?? '—'}</div>
                </div>

                <div className="p-3 bg-background/5 rounded-md sm:col-span-2">
                  <div className="text-sm text-muted-foreground">Joyas de Ejército</div>
                  <div className="text-xl font-bold text-gold">{ad.army_jewels ?? '—'}</div>
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="text-lg font-semibold">Descripción Completa</h3>
              <div className="mt-2 prose max-w-none text-foreground">{ad.description || '—'}</div>
            </div>
          </div>
        </main>

        {/* Right: Price, actions, security */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 space-y-4">
            <div className="bg-card p-4 rounded-md shadow-md border border-border text-center">
              <div className="text-sm text-muted-foreground">Precio</div>
              <div className="mt-2 text-3xl font-bold text-gold">{ad.price ? `${ad.price} USD` : '—'}</div>
              <div className="text-xs text-muted-foreground">{ad.commission || ''}</div>
            </div>

            <div className="bg-card p-4 rounded-md shadow-md border border-border">
              <div className="text-muted-foreground text-sm mb-2">Acciones</div>
              <div className="flex flex-col gap-2">
                <Button onClick={() => openWhatsApp()} className="w-full bg-gradient-to-r from-green-600 to-royal text-white shadow-md border-2 border-gold py-2 rounded-md">Contactar Intermediario</Button>
                <div className="flex gap-2">
                  <Button onClick={() => handleLike()} variant="ghost" className="flex-1 border border-border">Me Gusta ({likes})</Button>
                </div>
              </div>
            </div>

            <Card>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div className="text-sm font-semibold text-gold">Consejos de Seguridad</div>
                </div>
                <div className="mt-3 space-y-3 text-sm">
                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 bg-royal rounded-md flex items-center justify-center text-white font-bold">⚠️</div>
                    <div>
                      <div className="font-medium">Usa intermediarios oficiales</div>
                      <div className="text-muted-foreground">Verifica al intermediario antes de comprar.</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 bg-gold rounded-md flex items-center justify-center text-black font-bold">💳</div>
                    <div>
                      <div className="font-medium">No pagues fuera</div>
                      <div className="text-muted-foreground">Evita trasferencias directas al vendedor fuera de la plataforma.</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 bg-royal rounded-md flex items-center justify-center text-white font-bold">🔍</div>
                    <div>
                      <div className="font-medium">Verifica la cuenta</div>
                      <div className="text-muted-foreground">Pide pruebas y captura antes de confirmar.</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-7 h-7 bg-gold rounded-md flex items-center justify-center text-black font-bold">🔒</div>
                    <div>
                      <div className="font-medium">No compartas información personal</div>
                      <div className="text-muted-foreground">No compartas información personal o de tus otras cuentas durante la negociación.</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
        </aside>
      </div>
    </div>
  );
}
