import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Grid3X3,
  List,
  Crown
} from "lucide-react";
import AccountCard from "@/components/AccountCard";
import { apiFetch } from "@/lib/api";
import { supabaseClient, SUPABASE_URL, ADS_BUCKET } from "@/lib/supabase-client";

// No example accounts — production data should come from an API or database
const categories = ["Emperor", "Full Champ", "Semi Champ", "Low Might", "Full Mythic", "Semi RL", "Rally Trap", "Filler T5", "Filler T4", "Hyper", "Guild"];
const intermediaries = ["TrustedGaming", "EliteTraders", "SafeGaming", "QuickSale", "BuildTrade", "NewTrade", "StartGaming", "FreshStart", "GrowthGaming", "BeginnerHelp"];
const sortOptions = [
  { value: "dateDesc", label: "Newest First" },
  { value: "dateAsc", label: "Oldest First" },
  { value: "priceAsc", label: "Price: Low to High" },
  { value: "priceDesc", label: "Price: High to Low" },
  { value: "powerAsc", label: "Power: Low to High" },
  { value: "powerDesc", label: "Power: High to Low" },
];

export default function AccountsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State for filters
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState("dateDesc");
  const [commissionFilter, setCommissionFilter] = useState<string>('ALL');
  const [heroes11kFilter, setHeroes11kFilter] = useState<string>('ALL');
  const [mythicMin, setMythicMin] = useState<string>('');
  const [mythicMax, setMythicMax] = useState<string>('');
  const [baronMin, setBaronMin] = useState<string>('');
  const [baronMax, setBaronMax] = useState<string>('');
  const [p2pMin, setP2PMin] = useState<string>('');
  const [p2pMax, setP2PMax] = useState<string>('');
  const [armyMin, setArmyMin] = useState<string>('');
  const [armyMax, setArmyMax] = useState<string>('');
  const [frameEventEq, setFrameEventEq] = useState<string>('');
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [accounts, setAccounts] = useState<any[]>([]);

  // Advanced filters
  const [selectedCategory, setSelectedCategory] = useState<string>(() => searchParams.get('category') ?? 'ALL');
  const [priceMin, setPriceMin] = useState<string>('');
  const [priceMax, setPriceMax] = useState<string>('');
  const [powerMin, setPowerMin] = useState<string>('');
  const [powerMax, setPowerMax] = useState<string>('');
  const [realmFilter, setRealmFilter] = useState<string>('');

  // Fetch accounts from API (plain fetch) then fallback to Supabase
  useEffect(() => {
    let mounted = true;
    (async () => {
      const set = (rows: any[]) => { if (mounted) setAccounts(rows); };
      // Helper to normalize image paths
      const mapImages = (arr: any[]) => (arr || []).map((p: string) => {
        if (!p) return null as any;
        if (p.startsWith('http://') || p.startsWith('https://')) return p;
        const normalized = String(p).replace(/^\/+/, '');
        return `${SUPABASE_URL}/storage/v1/object/public/${ADS_BUCKET}/${normalized}`;
      }).filter(Boolean);

      // 1) Try our API
      try {
        const res = await fetch('/api/ads', { credentials: 'same-origin' });
        const body = await res.json().catch(() => ({}));
        const list = Array.isArray(body?.ads) ? body.ads : [];
        if (list.length) { set(list); return; }
        if (body?.error) console.error('API /api/ads returned error:', body.error);
      } catch (err) {
        try { console.error('Fetch /api/ads failed:', err, Object.getOwnPropertyNames(err || {})); } catch (_) { console.error('Fetch /api/ads failed:', err); }
      }

      // 2) Try Supabase 'ads'
      try {
        const { data, error } = await supabaseClient.from('ads').select('*');
        if (error) {
          try { console.error('Supabase ads select error:', error, 'keys:', Object.getOwnPropertyNames(error || {}), 'string:', String(error?.message || error)); } catch (_) { console.error('Supabase ads select error:', error); }
        }
        if (!error && Array.isArray(data) && data.length) {
          const rows = data.map((ad: any) => ({ ...ad, images: mapImages(ad.images) }));
          set(rows);
          return;
        }
      } catch (err) {
        try { console.error('Supabase ads fetch failed:', err, Object.getOwnPropertyNames(err || {})); } catch (_) { console.error('Supabase ads fetch failed:', err); }
      }

      // 3) Fallback: Supabase 'accounts' table (map to ads shape)
      try {
        const { data, error } = await supabaseClient.from('accounts').select('*');
        if (error) {
          try { console.error('Supabase accounts select error:', error, 'keys:', Object.getOwnPropertyNames(error || {}), 'string:', String(error?.message || error)); } catch (_) { console.error('Supabase accounts select error:', error); }
        }
        if (!error && Array.isArray(data) && data.length) {
          const rows = data.map((row: any) => {
            const candidate = Array.isArray(row.images) ? row.images : (row.image_urls || row.photos || row.pictures || (row.image ? [row.image] : []));
            return {
              id: row.id,
              title: row.title || row.name || row.account_title || '—',
              category: row.category || row.tier || '—',
              power: row.power || row.might || '—',
              realm: row.realm || row.kingdom || row.server || '—',
              price: row.price || row.amount || '—',
              images: mapImages(candidate || [])
            };
          });
          set(rows);
          return;
        }
      } catch (err) {
        try { console.error('Supabase accounts fetch failed:', err, Object.getOwnPropertyNames(err || {})); } catch (_) { console.error('Supabase accounts fetch failed:', err); }
      }

      set([]);
    })();
    return () => { mounted = false; };
  }, []);

  const filteredAccounts = useMemo(() => {
    let list = accounts.slice();
    const params = Object.fromEntries(searchParams.entries());
    // apply category filter if present
    if (params.category && params.category !== 'ALL') {
      list = list.filter(a => (a.category || '') === params.category);
    }

    // price range
    const pMin = Number(priceMin || 0);
    const pMax = Number(priceMax || Infinity);
    if (!isNaN(pMin) || !isNaN(pMax)) {
      list = list.filter(a => {
        const price = Number(a.price || 0);
        if (priceMin && price < pMin) return false;
        if (priceMax && price > pMax) return false;
        return true;
      });
    }

    // power range (M)
    const powMin = Number(powerMin || 0);
    const powMax = Number(powerMax || Infinity);
    if (!isNaN(powMin) || !isNaN(powMax)) {
      list = list.filter(a => {
        const power = Number(a.power || 0);
        if (powerMin && power < powMin) return false;
        if (powerMax && power > powMax) return false;
        return true;
      });
    }

    // realm filter
    if (realmFilter) {
      list = list.filter(a => String(a.realm || '').toLowerCase().includes(realmFilter.toLowerCase()));
    }

    // commission
    if (commissionFilter !== 'ALL') {
      list = list.filter(a => (a.commission || '') === commissionFilter);
    }
    // heroes 11k exact match when selected
    if (heroes11kFilter !== 'ALL') {
      const h = Number(heroes11kFilter);
      list = list.filter(a => Number(a.heroes_11k || 0) === h);
    }
    // mythic pieces range
    const mMin = Number(mythicMin || 0);
    const mMax = Number(mythicMax || Infinity);
    if (mythicMin || mythicMax) {
      list = list.filter(a => {
        const v = Number(a.mythic_pieces || 0);
        if (mythicMin && v < mMin) return false;
        if (mythicMax && v > mMax) return false;
        return true;
      });
    }
    // baron jewels range
    const bMin = Number(baronMin || 0);
    const bMax = Number(baronMax || Infinity);
    if (baronMin || baronMax) {
      list = list.filter(a => {
        const v = Number(a.baron_jewels || 0);
        if (baronMin && v < bMin) return false;
        if (baronMax && v > bMax) return false;
        return true;
      });
    }
    // p2p heroes range
    const ppMin = Number(p2pMin || 0);
    const ppMax = Number(p2pMax || Infinity);
    if (p2pMin || p2pMax) {
      list = list.filter(a => {
        const v = Number(a.p2p_heroes || 0);
        if (p2pMin && v < ppMin) return false;
        if (p2pMax && v > ppMax) return false;
        return true;
      });
    }
    // army jewels range
    const arMin = Number(armyMin || 0);
    const arMax = Number(armyMax || Infinity);
    if (armyMin || armyMax) {
      list = list.filter(a => {
        const v = Number(a.army_jewels || 0);
        if (armyMin && v < arMin) return false;
        if (armyMax && v > arMax) return false;
        return true;
      });
    }
    // frame event exact (string or number)
    if (frameEventEq) {
      const fe = String(frameEventEq).trim();
      list = list.filter(a => String(a.frame_event || '').trim() === fe);
    }

    if (!searchQuery) return list;
    const q = searchQuery.toLowerCase();
    return list.filter((a) =>
      (a.title || '').toLowerCase().includes(q) || (a.category || '').toLowerCase().includes(q) || (String(a.power || '') || '').toLowerCase().includes(q)
    );
  }, [searchQuery, accounts, searchParams, priceMin, priceMax, powerMin, powerMax, realmFilter, selectedCategory, commissionFilter, heroes11kFilter, mythicMin, mythicMax, baronMin, baronMax, p2pMin, p2pMax, armyMin, armyMax, frameEventEq]);

  const clearFilters = () => {
    setSearchQuery("");
    setSearchParams({});
  };

  const activeFiltersCount = 0;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-cinzel mb-2">All Accounts</h1>
        <p className="text-muted-foreground">
          Browse and filter Lords Mobile accounts by category, power, realm, and more.
        </p>
        <div className="mt-4 max-w-xl">
          <Input placeholder="Buscar por título, categoría o poder" value={searchQuery} onChange={(e)=> setSearchQuery(e.target.value)} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Filters */}
        <aside className="lg:col-span-1">
          <div className="p-4 border border-border rounded-md bg-card">
            <h3 className="text-lg font-semibold mb-4">Filtros</h3>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Ordenar por</div>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-full mt-2">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Rango de precio (USD)</div>
              <div className="flex gap-2 mt-2">
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Min" value={priceMin} onChange={(e) => setPriceMin(e.target.value)} />
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Max" value={priceMax} onChange={(e) => setPriceMax(e.target.value)} />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Comisión</div>
              <Select value={commissionFilter} onValueChange={setCommissionFilter}>
                <SelectTrigger className="w-full mt-2">
                  <SelectValue placeholder="Todas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todas</SelectItem>
                  <SelectItem value="Incluida">Incluida</SelectItem>
                  <SelectItem value="+MM">+MM</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Héroes 11K</div>
              <Select value={heroes11kFilter} onValueChange={setHeroes11kFilter}>
                <SelectTrigger className="w-full mt-2">
                  <SelectValue placeholder="Todos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">Todos</SelectItem>
                  <SelectItem value="0">0</SelectItem>
                  <SelectItem value="1">1</SelectItem>
                  <SelectItem value="2">2</SelectItem>
                  <SelectItem value="3">3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Piezas Champ Míticas</div>
              <div className="flex gap-2 mt-2">
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Min" value={mythicMin} onChange={(e) => setMythicMin(e.target.value)} />
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Max" value={mythicMax} onChange={(e) => setMythicMax(e.target.value)} />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Joyas de Barón</div>
              <div className="flex gap-2 mt-2">
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Min" value={baronMin} onChange={(e) => setBaronMin(e.target.value)} />
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Max" value={baronMax} onChange={(e) => setBaronMax(e.target.value)} />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Héroes P2P Dorados</div>
              <div className="flex gap-2 mt-2">
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Min" value={p2pMin} onChange={(e) => setP2PMin(e.target.value)} />
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Max" value={p2pMax} onChange={(e) => setP2PMax(e.target.value)} />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Joyas de Ejército</div>
              <div className="flex gap-2 mt-2">
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Min" value={armyMin} onChange={(e) => setArmyMin(e.target.value)} />
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Max" value={armyMax} onChange={(e) => setArmyMax(e.target.value)} />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Marco de Evento (exacto)</div>
              <input className="w-full rounded-md border p-2 bg-background text-foreground mt-2" placeholder="5" value={frameEventEq} onChange={(e) => setFrameEventEq(e.target.value)} />
            </div>


            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Rango de poder (en millones)</div>
              <div className="flex gap-2 mt-2">
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Min" value={powerMin} onChange={(e) => setPowerMin(e.target.value)} />
                <input className="w-1/2 rounded-md border p-2 bg-background text-foreground" placeholder="Max" value={powerMax} onChange={(e) => setPowerMax(e.target.value)} />
              </div>
            </div>

            <div className="mb-4">
              <div className="text-xs text-muted-foreground">Estado del reino</div>
              <input className="w-full rounded-md border p-2 bg-background text-foreground mt-2" placeholder="Reino" value={realmFilter} onChange={(e) => setRealmFilter(e.target.value)} />
            </div>

            <div className="flex gap-2 mt-4">
              <Button className="flex-1" onClick={() => { /* filters are reactive */ }}>Aplicar filtros</Button>
              <Button variant="outline" className="flex-1" onClick={() => {
                setSearchQuery('');
                setPriceMin(''); setPriceMax('');
                setPowerMin(''); setPowerMax('');
                setRealmFilter('');
                setSelectedCategory('ALL');
                setCommissionFilter('ALL');
                setHeroes11kFilter('ALL');
                setMythicMin(''); setMythicMax('');
                setBaronMin(''); setBaronMax('');
                setP2PMin(''); setP2PMax('');
                setArmyMin(''); setArmyMax('');
                setFrameEventEq('');
                setSearchParams({});
              }}>Limpiar filtros</Button>
            </div>
          </div>

          <div className="mt-6 p-4 border border-border rounded-md bg-card">
            <h3 className="text-lg font-semibold mb-3">Categorías</h3>
            <ul className="space-y-2 text-sm">
              {[
                'Emperor','Full Champ','Semi Champ','Low Might','Full Mythic','Semi RL','Rally Trap','Filler T5','Filler T4','Hyper','Guild'
              ].map((c, idx) => (
                <li key={c}>
                  <button className="w-full text-left flex items-center justify-between py-2 px-2 rounded hover:bg-background/5" onClick={() => { setSelectedCategory(c); setSearchParams({ category: c }); }}>
                    <span>{c}</span>
                    <span className="text-muted-foreground">›</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>

        {/* Main results area */}
        <main className="lg:col-span-3">
          <div className="mb-6">
            <p className="text-muted-foreground">Mostrando {filteredAccounts.length} de {accounts.length} cuentas</p>
          </div>

          {/* Accounts Grid/List */}
          {filteredAccounts.length > 0 ? (
            <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6" : "space-y-4"}>
              {filteredAccounts.map((a) => {
                const images: string[] = Array.isArray(a.images) && a.images.length ? a.images : ["/placeholder.svg"];
                const price = typeof a.price === 'number' ? String(a.price) : (a.price || '—');
                const power = typeof a.power === 'number' ? String(a.power) : (a.power || '—');
                const realm = a.realm || '—';
                const category = a.category || '—';
                return (
                  <AccountCard
                    key={a.id}
                    id={a.id}
                    title={a.title || '—'}
                    category={category}
                    power={power}
                    realm={realm}
                    price={price}
                    priceType="USD"
                    images={images}
                    className={viewMode === "list" ? "flex flex-row max-w-none" : ""}
                  />
                );
              })}
            </div>
          ) : (
            <Card className="text-center py-12">
              <CardContent>
                <Crown className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No se encontraron cuentas</h3>
                <p className="text-muted-foreground mb-4">Intenta otra búsqueda o vuelve más tarde.</p>
                <Button onClick={clearFilters}>Limpiar búsqueda</Button>
              </CardContent>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
