import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Calculator,
  Zap,
  Sword,
  TrendingUp,
  Package,
  Gift,
  Building,
  Heart,
  Target,
  MessageCircle,
  Download,
  Plus,
  Minus,
} from "lucide-react";

interface CalculatorItem {
  id: string;
  name: string;
  cost: number;
  quantity: number;
}

interface CalculatorSection {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  items: CalculatorItem[];
}

const gemsCalculatorData: CalculatorSection[] = [
  {
    id: "speedups",
    name: "Aceleradores",
    icon: Zap,
    items: [
      { id: "speed_60m", name: "Speed 60 minutes", cost: 130, quantity: 0 },
      { id: "speed_3h", name: "Speed 3 Hours", cost: 300, quantity: 0 },
      { id: "speed_8h", name: "Speed 8 Hours", cost: 650, quantity: 0 },
      { id: "speed_15h", name: "Speed 15 Hours", cost: 1000, quantity: 0 },
      { id: "speed_24h", name: "Speed 24 Hours", cost: 1500, quantity: 0 },
      { id: "speed_3d", name: "Speed 3 Days", cost: 4400, quantity: 0 },
      { id: "speed_7d", name: "Speed 7 Days", cost: 10000, quantity: 0 },
      { id: "speed_30d", name: "Speed 30 Days", cost: 40000, quantity: 0 },
    ],
  },
  {
    id: "combat",
    name: "Combate",
    icon: Sword,
    items: [
      { id: "braveheart", name: "Braveheart", cost: 2000, quantity: 0 },
      { id: "random_relocator", name: "Random Relocator", cost: 500, quantity: 0 },
      { id: "relocator", name: "Relocator", cost: 1500, quantity: 0 },
      { id: "royal_pass", name: "Royal Pass", cost: 100000, quantity: 0 },
      { id: "winged_boots_25", name: "Winged Boots 25%", cost: 500, quantity: 0 },
      { id: "winged_boots_50", name: "Winged Boots 50%", cost: 900, quantity: 0 },
      { id: "atk_boost_20_12h", name: "Attack Boost 20% 12h", cost: 250, quantity: 0 },
      { id: "atk_boost_20_24h", name: "Attack Boost 20% 24h", cost: 400, quantity: 0 },
      { id: "army_def_20_12h", name: "Army Defence Boost 20% 12h", cost: 250, quantity: 0 },
      { id: "army_def_20_24h", name: "Army Defence Boost 20% 24h", cost: 400, quantity: 0 },
      { id: "army_size_20_4h", name: "Army Size Boost 20% 4h", cost: 2400, quantity: 0 },
      { id: "army_size_50_4h", name: "Army Size Boost 50% 4h", cost: 5000, quantity: 0 },
      { id: "shield_8h", name: "Shield 8 Hours", cost: 500, quantity: 0 },
      { id: "shield_24h", name: "Shield 24 Hours", cost: 1000, quantity: 0 },
      { id: "shield_3d", name: "Shield 3 Days", cost: 3500, quantity: 0 },
      { id: "shield_7d", name: "Shield 7 Days", cost: 10000, quantity: 0 },
      { id: "shield_14d", name: "Shield 14 Days", cost: 25000, quantity: 0 },
      { id: "anti_scout_24h", name: "Anti-Scout 24h", cost: 600, quantity: 0 },
      { id: "anti_scout_3d", name: "Anti-Scout 3d", cost: 1200, quantity: 0 },
      { id: "anti_scout_7d", name: "Anti-Scout 7d", cost: 3000, quantity: 0 },
    ],
  },
  {
    id: "boosts",
    name: "Potenciadores",
    icon: TrendingUp,
    items: [
      { id: "player_exp_25_24h", name: "25% Player EXP Boost 24h", cost: 2500, quantity: 0 },
      { id: "talent_reset", name: "Talent Reset", cost: 1000, quantity: 0 },
      { id: "talent_tome", name: "Talent Tome", cost: 1200, quantity: 0 },
      { id: "quest_admin", name: "Quest Scroll (Admin)", cost: 800, quantity: 0 },
      { id: "quest_guild", name: "Quest Scroll (Guild)", cost: 1000, quantity: 0 },
      { id: "vip_500", name: "500 VIP Points", cost: 500, quantity: 0 },
      { id: "vip_1000", name: "1000 VIP Points", cost: 1000, quantity: 0 },
      { id: "vip_5000", name: "5000 VIP Points", cost: 5000, quantity: 0 },
      { id: "lucky_tokens_10", name: "10 Lucky Tokens", cost: 6600, quantity: 0 },
      { id: "lucky_tokens_100", name: "100 Lucky Tokens", cost: 60000, quantity: 0 },
      { id: "holy_stars_1000", name: "1000 Holy Stars", cost: 2200, quantity: 0 },
      { id: "holy_stars_10000", name: "10000 Holy Stars", cost: 20000, quantity: 0 },
    ],
  },
  {
    id: "resources",
    name: "Recursos",
    icon: Package,
    items: [
      { id: "gather_50_24h", name: "Gather Boost 50% 24h", cost: 600, quantity: 0 },
      { id: "gather_50_7d", name: "Gather Boost 50% 7d", cost: 3360, quantity: 0 },
      { id: "reduce_upkeep_50_24h", name: "Reduce Upkeep 50% 24h", cost: 2000, quantity: 0 },
      { id: "reduce_upkeep_50_7d", name: "Reduce Upkeep 50% 7d", cost: 11200, quantity: 0 },
      { id: "food_20m", name: "Food 20 Million", cost: 10000, quantity: 0 },
      { id: "food_60m", name: "Food 60 Million", cost: 28000, quantity: 0 },
      { id: "stone_5m", name: "Stone 5 Million", cost: 10000, quantity: 0 },
      { id: "stone_15m", name: "Stone 15 Million", cost: 28000, quantity: 0 },
      { id: "wood_5m", name: "Wood 5 Million", cost: 10000, quantity: 0 },
      { id: "wood_15m", name: "Wood 15 Million", cost: 28000, quantity: 0 },
      { id: "ore_5m", name: "Ore 5 Million", cost: 10000, quantity: 0 },
      { id: "ore_15m", name: "Ore 15 Million", cost: 28000, quantity: 0 },
      { id: "gold_2m", name: "Gold 2 Million", cost: 10000, quantity: 0 },
      { id: "gold_6m", name: "Gold 6 Million", cost: 28000, quantity: 0 },
    ],
  },
  {
    id: "chests",
    name: "Cofres",
    icon: Gift,
    items: [
      { id: "mat_chest_rare", name: "Rare Material Chest", cost: 1500, quantity: 0 },
      { id: "mat_chest_epic", name: "Epic Material Chest", cost: 3000, quantity: 0 },
      { id: "mat_chest_legendary", name: "Legendary Material Chest", cost: 3000, quantity: 0 },
      { id: "jewel_chest_rare", name: "Rare Jewel Chest", cost: 3000, quantity: 0 },
      { id: "jewel_chest_epic", name: "Epic Jewel Chest", cost: 6000, quantity: 0 },
      { id: "jewel_chest_legendary", name: "Legendary Jewel Chest", cost: 6000, quantity: 0 },
      { id: "chisel_i", name: "Chisel I", cost: 400, quantity: 0 },
      { id: "chisel_ii", name: "Chisel II", cost: 1000, quantity: 0 },
      { id: "chisel_iii", name: "Chisel III", cost: 2000, quantity: 0 },
      { id: "chisel_iv", name: "Chisel IV", cost: 3000, quantity: 0 },
      { id: "chisel_v", name: "Chisel V", cost: 4000, quantity: 0 },
    ],
  },
  {
    id: "buildings",
    name: "Edificios",
    icon: Building,
    items: [
      { id: "archaic_tome", name: "Archaic Tome", cost: 900, quantity: 0 },
      { id: "gold_hammer", name: "Gold Hammer", cost: 2000, quantity: 0 },
      { id: "war_tomes", name: "War Tomes", cost: 15, quantity: 0 },
      { id: "steel_cuffs", name: "Steel Cuffs", cost: 15, quantity: 0 },
      { id: "soul_crystal", name: "Soul Crystal", cost: 15, quantity: 0 },
      { id: "crystal_pickaxe", name: "Crystal Pickaxe", cost: 20, quantity: 0 },
      { id: "finish_demolition", name: "Finish Demolition", cost: 20, quantity: 0 },
    ],
  },
  {
    id: "familiar",
    name: "Familiares",
    icon: Heart,
    items: [
      { id: "bright_talent_orb", name: "Bright Talent Orb", cost: 3000, quantity: 0 },
      { id: "brilliant_talent_orb", name: "Brilliant Talent Orb", cost: 7500, quantity: 0 },
      { id: "merge_60m", name: "Merge 60 Minutes", cost: 260, quantity: 0 },
      { id: "merge_3h", name: "Merge 3 Hours", cost: 600, quantity: 0 },
      { id: "merge_8h", name: "Merge 8 Hours", cost: 1300, quantity: 0 },
      { id: "merge_24h", name: "Merge 24 Hours", cost: 3000, quantity: 0 },
      { id: "merge_3d", name: "Merge 3 Days", cost: 8800, quantity: 0 },
      { id: "merge_7d", name: "Merge 7 Days", cost: 20000, quantity: 0 },
      { id: "anima_2m", name: "2m Anima", cost: 10000, quantity: 0 },
      { id: "anima_6m", name: "6m Anima", cost: 28000, quantity: 0 },
      { id: "ancient_core", name: "Ancient Core", cost: 1000, quantity: 0 },
      { id: "chaos_core", name: "Chaos Core", cost: 7500, quantity: 0 },
      { id: "pact_merge_boost_10_1h", name: "10% Pact Merging Boost 1 hour", cost: 1000, quantity: 0 },
    ],
  },
  {
    id: "monster_hunt",
    name: "Cacería",
    icon: Target,
    items: [
      { id: "mh_atk_25", name: "Monster Hunt ATK Boost 25%", cost: 1000, quantity: 0 },
      { id: "energy_5000", name: "5000 Energy", cost: 1125, quantity: 0 },
      { id: "energy_10000", name: "10000 Energy", cost: 2000, quantity: 0 },
      { id: "energy_20000", name: "20000 Energy", cost: 3500, quantity: 0 },
      { id: "energy_50000", name: "50000 Energy", cost: 7500, quantity: 0 },
    ],
  },
];

export default function GemsCalculatorPage() {
  const [sections, setSections] = useState<CalculatorSection[]>(gemsCalculatorData);
  const [troopsQuote, setTroopsQuote] = useState<{ totalGems: number; troops: { name: string; quantity: number }[] } | null>(null);
  const STORAGE_NEW_KEY = "essencial.troopsQuote";
  const STORAGE_OLD_KEY = "lordsTrade.troopsQuote";

  useEffect(() => {
    const load = () => {
      try {
        const rawNew = localStorage.getItem(STORAGE_NEW_KEY);
        const rawOld = rawNew ? null : localStorage.getItem(STORAGE_OLD_KEY);
        const raw = rawNew ?? rawOld;
        if (raw) setTroopsQuote(JSON.parse(raw));
      } catch {}
    };
    load();
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_NEW_KEY || e.key === STORAGE_OLD_KEY) load();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const updateQuantity = (sectionId: string, itemId: string, newQuantity: number) => {
    setSections((prev) =>
      prev.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              items: section.items.map((item) =>
                item.id === itemId ? { ...item, quantity: Math.max(0, newQuantity) } : item,
              ),
            }
          : section,
      ),
    );
  };

  const totalGems = useMemo(() => {
    return sections.reduce(
      (total, section) =>
        total + section.items.reduce((sectionTotal, item) => sectionTotal + item.cost * item.quantity, 0),
      0,
    );
  }, [sections]);

  const combinedTotalGems = useMemo(() => totalGems + (troopsQuote?.totalGems ?? 0), [totalGems, troopsQuote]);

  const selectedItems = useMemo(() => {
    return sections.flatMap((section) =>
      section.items
        .filter((item) => item.quantity > 0)
        .map((item) => ({
          ...item,
          sectionName: section.name,
          totalCost: item.cost * item.quantity,
        })),
    );
  }, [sections]);

  const clearAll = () => {
    setSections((prev) =>
      prev.map((section) => ({
        ...section,
        items: section.items.map((item) => ({ ...item, quantity: 0 })),
      })),
    );
  };

  // Clear saved data on page reload or when the tab becomes hidden
  useEffect(() => {
    const clear = () => {
      try {
        localStorage.removeItem(STORAGE_NEW_KEY);
        localStorage.removeItem(STORAGE_OLD_KEY);
      } catch {}
      // reset gems sections
      setSections((prev) =>
        prev.map((section) => ({
          ...section,
          items: section.items.map((item) => ({ ...item, quantity: 0 })),
        })),
      );
      setTroopsQuote(null);
    };

    const onVisibility = () => {
      if (document.hidden) clear();
    };

    const onBeforeUnload = () => clear();

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  const handleWhatsAppQuote = () => {
    const itemsText = [
      troopsQuote?.totalGems ? `Troops Training: ${troopsQuote.totalGems.toLocaleString()} gems` : null,
      ...selectedItems.map((item) => `${item.name}: ${item.quantity}x (${item.totalCost.toLocaleString()} gems)`),
    ]
      .filter(Boolean)
      .join("\n");

    const message = encodeURIComponent(
      `
🎮 Lords Mobile Gems Calculator Quote

📊 Order Summary:
${itemsText}

💎 Total Gems Required: ${combinedTotalGems.toLocaleString()}

Generated from ESSENCIAL Calculator
    `.trim(),
    );

    window.open(`https://wa.me/13479448770?text=${message}`, "_blank");
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-gradient-royal rounded-lg">
            <Calculator className="h-6 w-6 text-gold" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-cinzel">Gems Calculator</h1>
            <p className="text-muted-foreground">
              Calculate exact gem costs for all Lords Mobile activities and purchases
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calculator Sections */}
        <div className="lg:col-span-2">
          <Tabs defaultValue="speedups" className="w-full">
            <TabsList className="grid w-full grid-cols-4 lg:grid-cols-8 mb-6">
              {sections.map((section) => {
                const Icon = section.icon;
                const itemCount = section.items.filter((item) => item.quantity > 0).length;
                return (
                  <TabsTrigger
                    key={section.id}
                    value={section.id}
                    className="relative flex flex-col items-center gap-1 h-16"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs">{section.name}</span>
                    {itemCount > 0 && (
                      <Badge className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs bg-gold">
                        {itemCount}
                      </Badge>
                    )}
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {sections.map((section) => (
              <TabsContent key={section.id} value={section.id} className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <section.icon className="h-5 w-5" />
                      {section.name}
                    </CardTitle>
                    <CardDescription>
                      Select quantities for {section.name.toLowerCase()} items
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {section.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {item.cost.toLocaleString()} gemas c/u
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateQuantity(section.id, item.id, item.quantity - 1)}
                              disabled={item.quantity === 0}
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <Input
                              type="number"
                              min="0"
                              value={item.quantity}
                              onChange={(e) => updateQuantity(section.id, item.id, parseInt(e.target.value) || 0)}
                              className="w-16 text-center"
                            />
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateQuantity(section.id, item.id, item.quantity + 1)}
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Order Summary
              </CardTitle>
              <CardDescription>Your selected items and total cost</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedItems.length > 0 ? (
                <>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {troopsQuote?.totalGems ? (
                      <div className="flex justify-between items-center text-sm">
                        <div className="flex-1">
                          <div className="font-medium truncate">Troops Training (from Troops Calculator)</div>
                          <div className="text-muted-foreground">Total</div>
                        </div>
                        <div className="font-medium">{troopsQuote.totalGems.toLocaleString()}</div>
                      </div>
                    ) : null}
                    {selectedItems.map((item, index) => (
                      <div key={index} className="flex justify-between items-center text-sm">
                        <div className="flex-1">
                          <div className="font-medium truncate">{item.name}</div>
                          <div className="text-muted-foreground">{item.quantity}x × {item.cost.toLocaleString()}</div>
                        </div>
                        <div className="font-medium">{item.totalCost.toLocaleString()}</div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-lg font-bold">
                      <span>Total Gems:</span>
                      <span className="text-gold">{combinedTotalGems.toLocaleString()}</span>
                    </div>

                    <div className="space-y-2">
                      <Button onClick={handleWhatsAppQuote} className="w-full bg-green-600 hover:bg-green-700">
                        <MessageCircle className="mr-2 h-4 w-4" />
                        Quote via WhatsApp
                      </Button>

                      <Button variant="outline" onClick={clearAll} className="w-full">
                        Clear All
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    No items selected yet. Choose items from the tabs above to see your total cost.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
