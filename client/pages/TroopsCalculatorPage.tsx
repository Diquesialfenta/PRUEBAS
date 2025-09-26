import { useState, useMemo, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  Calculator, 
  Sword, 
  Zap,
  Clock,
  TrendingUp,
  Package,
  MessageCircle,
  RotateCcw,
  Users,
  Shield,
  Target,
  Flame
} from "lucide-react";

interface TroopType {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  tier: number;
  quantity: number;
  baseTrainingTime: number; // in seconds
  baseResourceCost: {
    food: number;
    stone: number;
    wood: number;
    ore: number;
    gold: number;
  };
  mightGain: number;
  gemCostPerHour: number;
}

const troopTypes: TroopType[] = [
  // T1 Troops
  {
    id: "grunt",
    name: "Grunt",
    icon: Shield,
    tier: 1,
    quantity: 0,
    baseTrainingTime: 60, // 1 minute
    baseResourceCost: { food: 100, stone: 0, wood: 100, ore: 0, gold: 25 },
    mightGain: 2,
    gemCostPerHour: 20
  },
  {
    id: "archer",
    name: "Archer",
    icon: Target,
    tier: 1,
    quantity: 0,
    baseTrainingTime: 60,
    baseResourceCost: { food: 100, stone: 100, wood: 0, ore: 0, gold: 25 },
    mightGain: 2,
    gemCostPerHour: 20
  },
  {
    id: "cataphract",
    name: "Cataphract",
    icon: Zap,
    tier: 1,
    quantity: 0,
    baseTrainingTime: 90,
    baseResourceCost: { food: 150, stone: 0, wood: 0, ore: 100, gold: 50 },
    mightGain: 4,
    gemCostPerHour: 20
  },
  {
    id: "ballista",
    name: "Ballista",
    icon: Flame,
    tier: 1,
    quantity: 0,
    baseTrainingTime: 120,
    baseResourceCost: { food: 200, stone: 100, wood: 100, ore: 0, gold: 100 },
    mightGain: 6,
    gemCostPerHour: 20
  },
  // T2 Troops
  {
    id: "gladiator",
    name: "Gladiator",
    icon: Shield,
    tier: 2,
    quantity: 0,
    baseTrainingTime: 300, // 5 minutes
    baseResourceCost: { food: 400, stone: 0, wood: 400, ore: 200, gold: 100 },
    mightGain: 8,
    gemCostPerHour: 20
  },
  {
    id: "sharpshooter",
    name: "Sharpshooter",
    icon: Target,
    tier: 2,
    quantity: 0,
    baseTrainingTime: 300,
    baseResourceCost: { food: 400, stone: 400, wood: 0, ore: 200, gold: 100 },
    mightGain: 8,
    gemCostPerHour: 20
  },
  {
    id: "reptilian_rider",
    name: "Reptilian Rider",
    icon: Zap,
    tier: 2,
    quantity: 0,
    baseTrainingTime: 450,
    baseResourceCost: { food: 600, stone: 0, wood: 200, ore: 400, gold: 200 },
    mightGain: 16,
    gemCostPerHour: 20
  },
  {
    id: "catapult",
    name: "Catapult",
    icon: Flame,
    tier: 2,
    quantity: 0,
    baseTrainingTime: 600,
    baseResourceCost: { food: 800, stone: 400, wood: 400, ore: 200, gold: 400 },
    mightGain: 24,
    gemCostPerHour: 20
  },
  // T3 Troops
  {
    id: "royal_guard",
    name: "Royal Guard",
    icon: Shield,
    tier: 3,
    quantity: 0,
    baseTrainingTime: 1800, // 30 minutes
    baseResourceCost: { food: 1600, stone: 0, wood: 1600, ore: 800, gold: 400 },
    mightGain: 24,
    gemCostPerHour: 20
  },
  {
    id: "stealth_sniper",
    name: "Stealth Sniper",
    icon: Target,
    tier: 3,
    quantity: 0,
    baseTrainingTime: 1800,
    baseResourceCost: { food: 1600, stone: 1600, wood: 0, ore: 800, gold: 400 },
    mightGain: 24,
    gemCostPerHour: 20
  },
  {
    id: "royal_cavalry",
    name: "Royal Cavalry",
    icon: Zap,
    tier: 3,
    quantity: 0,
    baseTrainingTime: 2700,
    baseResourceCost: { food: 2400, stone: 0, wood: 800, ore: 1600, gold: 800 },
    mightGain: 48,
    gemCostPerHour: 20
  },
  {
    id: "fire_trebuchet",
    name: "Fire Trebuchet",
    icon: Flame,
    tier: 3,
    quantity: 0,
    baseTrainingTime: 3600,
    baseResourceCost: { food: 3200, stone: 1600, wood: 1600, ore: 800, gold: 1600 },
    mightGain: 72,
    gemCostPerHour: 20
  },
  // T4 Troops
  {
    id: "heroic_fighter",
    name: "Heroic Fighter",
    icon: Shield,
    tier: 4,
    quantity: 0,
    baseTrainingTime: 10800, // 3 hours
    baseResourceCost: { food: 6400, stone: 0, wood: 6400, ore: 3200, gold: 1600 },
    mightGain: 72,
    gemCostPerHour: 20
  },
  {
    id: "heroic_cannoneer",
    name: "Heroic Cannoneer",
    icon: Target,
    tier: 4,
    quantity: 0,
    baseTrainingTime: 10800,
    baseResourceCost: { food: 6400, stone: 6400, wood: 0, ore: 3200, gold: 1600 },
    mightGain: 72,
    gemCostPerHour: 20
  },
  {
    id: "ancient_drake_rider",
    name: "Ancient Drake Rider",
    icon: Zap,
    tier: 4,
    quantity: 0,
    baseTrainingTime: 16200,
    baseResourceCost: { food: 9600, stone: 0, wood: 3200, ore: 6400, gold: 3200 },
    mightGain: 144,
    gemCostPerHour: 20
  },
  {
    id: "destroyer",
    name: "Destroyer",
    icon: Flame,
    tier: 4,
    quantity: 0,
    baseTrainingTime: 21600,
    baseResourceCost: { food: 12800, stone: 6400, wood: 6400, ore: 3200, gold: 6400 },
    mightGain: 216,
    gemCostPerHour: 20
  },
];

function ResourceIcon({ name, className }: { name: string; className?: string }){
  const common = "inline-block w-4 h-4 align-middle text-royal mr-1";
  switch(name){
    case 'food':
      return (
        <svg className={`${common} ${className || ''}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 12c0 3.866 3.582 7 8 7s8-3.134 8-7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M9 8c1-2 5-2 6 0" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case 'stone':
      return (
        <svg className={`${common} ${className || ''}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M3 10l4-6h6l6 6v6l-6 4H7L3 16V10z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round"/>
        </svg>
      );
    case 'wood':
      return (
        <svg className={`${common} ${className || ''}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 3v18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M8 7c1.5 0 2.5-2 4-2s2.5 2 4 2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case 'ore':
      return (
        <svg className={`${common} ${className || ''}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M2 20l8-8 4 4 8-8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M14 6l6 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      );
    case 'gold':
      return (
        <svg className={`${common} ${className || ''}`} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="12" cy="12" r="6" stroke="currentColor" strokeWidth="1.2"/>
          <path d="M9 12h6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
        </svg>
      );
    default:
      return null;
  }
}

export default function TroopsCalculatorPage() {
  const [troops, setTroops] = useState<TroopType[]>(troopTypes);
  const [trainingSpeed, setTrainingSpeed] = useState<number>(0);

  const updateTroopQuantity = (troopId: string, quantity: number) => {
    setTroops(prev => prev.map(troop => 
      troop.id === troopId ? { ...troop, quantity: Math.max(0, quantity) } : troop
    ));
  };

  const addTroops = (troopId: string, amount: number) => {
    setTroops(prev => prev.map(troop => 
      troop.id === troopId ? { ...troop, quantity: troop.quantity + amount } : troop
    ));
  };

  const calculations = useMemo(() => {
    const activeTroops = troops.filter(troop => troop.quantity > 0);

    if (activeTroops.length === 0) {
      return {
        totalMightGain: 0,
        totalTrainingTime: 0,
        adjustedTrainingTime: 0,
        totalGems: 0,
        totalResources: { food: 0, stone: 0, wood: 0, ore: 0, gold: 0 },
        speedupPlan: []
      };
    }

    const tierHours: Record<number, number> = { 1: 0.1, 2: 0.5, 3: 1, 4: 2, 5: 4 };
    const gemsPerHour = 130;

    // Calculate base values
    const totalMightGain = activeTroops.reduce((total, troop) =>
      total + (troop.mightGain * troop.quantity), 0
    );

    // Total base training hours (sum of hours per troop * quantity)
    const totalBaseHours = activeTroops.reduce(
      (total, troop) => total + ((tierHours[troop.tier] ?? (troop.baseTrainingTime/3600)) * troop.quantity),
      0
    );
    const totalTrainingTime = Math.round(totalBaseHours * 3600);

    // Apply training speed boost: divisor = 1 + (trainingSpeed/100)
    const divisor = 1 + (trainingSpeed / 100);
    const adjustedHours = totalBaseHours / (divisor > 0 ? divisor : 1);
    const adjustedTrainingTime = Math.round(adjustedHours * 3600);

    // Calculate total resources
    const totalResources = activeTroops.reduce((total, troop) => ({
      food: total.food + (troop.baseResourceCost.food * troop.quantity),
      stone: total.stone + (troop.baseResourceCost.stone * troop.quantity),
      wood: total.wood + (troop.baseResourceCost.wood * troop.quantity),
      ore: total.ore + (troop.baseResourceCost.ore * troop.quantity),
      gold: total.gold + (troop.baseResourceCost.gold * troop.quantity),
    }), { food: 0, stone: 0, wood: 0, ore: 0, gold: 0 });

    // Calculate gems using per-troop pricing and speed divisor
    // Per provided rules: 1 hour = 130 gems; per-troop cost = hours_per_troop * 130
    // Speed boosts (e.g., +200% => divisor 3, +400% => divisor 5) reduce cost by dividing by (1 + boost%)
    const perTroopCosts = activeTroops.map(troop => {
      const hoursPerTroop = tierHours[troop.tier] ?? (troop.baseTrainingTime / 3600);
      const baseGemsPerTroop = hoursPerTroop * gemsPerHour;
      const adjustedGemsPerTroop = Math.ceil(baseGemsPerTroop / (divisor > 0 ? divisor : 1));
      return {
        id: troop.id,
        name: troop.name,
        tier: troop.tier,
        quantity: troop.quantity,
        hoursPerTroop,
        baseGemsPerTroop,
        adjustedGemsPerTroop,
        totalAdjustedGems: adjustedGemsPerTroop * troop.quantity
      };
    });

    const totalGems = perTroopCosts.reduce((sum, p) => sum + p.totalAdjustedGems, 0);

    // Generate optimized speedup plan (costs in gems based on 130 gems/hour)
    const speedupPlan = [];
    let remainingTime = adjustedTrainingTime;

    const speedupTypes = [
      { name: "24h", seconds: 86400 },
      { name: "8h", seconds: 28800 },
      { name: "3h", seconds: 10800 },
      { name: "1h", seconds: 3600 },
      { name: "15m", seconds: 900 },
      { name: "5m", seconds: 300 },
      { name: "1m", seconds: 60 }
    ];

    for (const speedup of speedupTypes) {
      if (remainingTime >= speedup.seconds) {
        const count = Math.floor(remainingTime / speedup.seconds);
        const costPerItem = Math.round((speedup.seconds / 3600) * gemsPerHour);
        speedupPlan.push({
          type: speedup.name,
          count,
          totalCost: count * costPerItem
        });
        remainingTime -= count * speedup.seconds;
      }
    }

    return {
      totalMightGain,
      totalTrainingTime,
      adjustedTrainingTime,
      totalGems,
      totalResources,
      perTroopCosts,
      speedupPlan
    };
  }, [troops, trainingSpeed]);

  const formatTime = (seconds: number) => {
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (secs > 0 || parts.length === 0) parts.push(`${secs}s`);

    return parts.join(' ');
  };

  const clearAll = () => {
    setTroops(prev => prev.map(troop => ({ ...troop, quantity: 0 })));
    setTrainingSpeed(0);
  };

  // Clear saved data on page reload or when the tab becomes hidden
  useEffect(() => {
    const clear = () => {
      try {
        localStorage.removeItem("essencial.troopsQuote");
        localStorage.removeItem("lordsTrade.troopsQuote");
      } catch {}
      // reset in-memory state
      setTroops(prev => prev.map(t => ({ ...t, quantity: 0 })));
      setTrainingSpeed(0);
    };

    const onVisibility = () => {
      if (document.hidden) clear();
    };

    const onBeforeUnload = () => clear();

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("beforeunload", onBeforeUnload);

    return () => {
      // also clear when the component unmounts (e.g., on route change)
      clear();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeunload", onBeforeUnload);
    };
  }, []);

  // Ensure localStorage is cleared immediately when mounting so stale data won't affect other calculators
  useEffect(() => {
    try {
      localStorage.removeItem("essencial.troopsQuote");
      localStorage.removeItem("lordsTrade.troopsQuote");
    } catch {}
  }, []);

  const handleWhatsAppQuote = () => {
    const activeTroops = troops.filter(troop => troop.quantity > 0);
    const troopsText = activeTroops.map(troop => 
      `${troop.name}: ${troop.quantity.toLocaleString()}`
    ).join('\n');
    
    const speedupText = calculations.speedupPlan.map(item =>
      `${item.type}: ${item.count}x (${item.totalCost} gems)`
    ).join('\n');

    const message = encodeURIComponent(`
🎮 Lords Mobile Troops Calculator Quote

⚔️ Training Plan:
${troopsText}

📊 Results:
💪 Might Gain: ${calculations.totalMightGain.toLocaleString()}
⏱️ Training Time: ${formatTime(calculations.adjustedTrainingTime)}
💎 Total Gems: ${calculations.totalGems.toLocaleString()}

🚀 Optimized Speedup Plan:
${speedupText}

📦 Resources Required:
🍖 Food: ${calculations.totalResources.food.toLocaleString()}
🪨 Stone: ${calculations.totalResources.stone.toLocaleString()}
🪵 Wood: ${calculations.totalResources.wood.toLocaleString()}
⛏️ Ore: ${calculations.totalResources.ore.toLocaleString()}
🪙 Gold: ${calculations.totalResources.gold.toLocaleString()}

Generated from ESSENCIAL Calculator
    `.trim());

    window.open(`https://wa.me/13479448770?text=${message}`, '_blank');
  };

  const getTierTroops = (tier: number) => troops.filter(troop => troop.tier === tier);

  useEffect(() => {
    const activeTroops = troops.filter((t) => t.quantity > 0).map((t) => ({ name: t.name, quantity: t.quantity }));
    const payload = { totalGems: calculations.totalGems, troops: activeTroops, trainingSpeed, timestamp: Date.now() };
    try {
      localStorage.removeItem("lordsTrade.troopsQuote");
      localStorage.setItem("essencial.troopsQuote", JSON.stringify(payload));
    } catch {}
  }, [calculations.totalGems, troops, trainingSpeed]);

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="p-3 bg-gradient-royal rounded-lg">
            <Users className="h-6 w-6 text-gold" />
          </div>
          <div>
            <h1 className="text-3xl font-bold font-cinzel">Troops Calculator</h1>
            <p className="text-muted-foreground">
              Calculate training costs, time, and speedup requirements for your army
            </p>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calculator Input */}
        <div className="lg:col-span-2 space-y-6">
          {/* Training Speed */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Training Speed Boost
              </CardTitle>
              <CardDescription>
                Enter your current training speed percentage boost
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Label htmlFor="training-speed" className="whitespace-nowrap">Training Speed:</Label>
                  <Input
                    id="training-speed"
                    type="number"
                    min="0"
                    max="500"
                    value={trainingSpeed}
                    onChange={(e) => setTrainingSpeed(Number(e.target.value) || 0)}
                    className="w-24"
                  />
                  <span className="text-muted-foreground">%</span>
                </div>
                <Progress value={trainingSpeed} className="w-full" />
              </div>
            </CardContent>
          </Card>

          {/* Troop Tiers */}
          {[1, 2, 3, 4].map(tier => (
            <Card key={tier}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sword className="h-5 w-5" />
                  Tier {tier} Troops
                </CardTitle>
                <CardDescription>
                  Select quantities for T{tier} troops
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {getTierTroops(tier).map((troop) => {
                    const Icon = troop.icon;
                    return (
                      <div key={troop.id} className="space-y-3 p-4 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <Icon className="h-5 w-5" />
                          <span className="font-medium">{troop.name}</span>
                        </div>
                        
                        <div className="text-xs text-muted-foreground space-y-1">
                          <div>Might: {troop.mightGain} per troop</div>
                          <div>Time: {formatTime((({1:0.1,2:0.5,3:1,4:2,5:4}[troop.tier] || 0) * 3600))} per troop</div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min="0"
                            value={troop.quantity}
                            onChange={(e) => updateTroopQuantity(troop.id, Number(e.target.value) || 0)}
                            className="flex-1"
                            placeholder="0"
                          />
                        </div>

                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addTroops(troop.id, 100000)}
                            className="flex-1 text-xs"
                          >
                            +100K
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addTroops(troop.id, 500000)}
                            className="flex-1 text-xs"
                          >
                            +500K
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addTroops(troop.id, 1000000)}
                            className="flex-1 text-xs"
                          >
                            +1M
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-1">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calculator className="h-5 w-5" />
                Training Results
              </CardTitle>
              <CardDescription>
                Calculated costs and requirements
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {calculations.totalMightGain > 0 ? (
                <>
                  {/* Main Stats */}
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Total Gems:</span>
                      <span className="font-bold text-gold">{calculations.totalGems.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Might Gain:</span>
                      <span className="font-medium">{calculations.totalMightGain.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Training Time:</span>
                      <span className="font-medium">{formatTime(calculations.adjustedTrainingTime)}</span>
                    </div>
                  </div>

                  <Separator />

                  {/* Speedup Plan */}
                  <div className="space-y-3">
                    <h4 className="font-medium">Optimized Speedup Plan:</h4>
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {calculations.speedupPlan.map((item, index) => (
                        <div key={index} className="flex justify-between text-sm">
                          <span>{item.type} Speedup</span>
                          <span>{item.count}x ({item.totalCost} gems)</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Per-troop breakdown */}
                  <div className="space-y-3">
                    <h4 className="font-medium">Per-troop Cost Breakdown:</h4>
                    <div className="max-h-40 overflow-y-auto border rounded-md p-2 bg-background/50">
                      {calculations.perTroopCosts?.map((p) => (
                        <div key={p.id} className="flex justify-between text-sm py-1 border-b last:border-b-0">
                          <div className="flex-1">
                            <div className="font-medium">{p.name} x {p.quantity.toLocaleString()}</div>
                            <div className="text-muted-foreground text-xs">Hours each: {p.hoursPerTroop}h • Base gems: {Math.round(p.baseGemsPerTroop)} • Adjusted gems each: {p.adjustedGemsPerTroop}</div>
                          </div>
                          <div className="ml-4 font-medium">{p.totalAdjustedGems.toLocaleString()} gems</div>
                        </div>
                      ))}
                      {!calculations.perTroopCosts?.length && (
                        <div className="text-sm text-muted-foreground">No troops selected</div>
                      )}
                    </div>
                  </div>

                  <Separator />

                  {/* Resources Required */}
                  <div className="space-y-3">
                    <h4 className="font-medium">Resources Required:</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between items-center">
                        <span className="flex items-center"><ResourceIcon name="food" className="mr-2" />Food:</span>
                        <span>{calculations.totalResources.food.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center"><ResourceIcon name="stone" className="mr-2" />Stone:</span>
                        <span>{calculations.totalResources.stone.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center"><ResourceIcon name="wood" className="mr-2" />Wood:</span>
                        <span>{calculations.totalResources.wood.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center"><ResourceIcon name="ore" className="mr-2" />Ore:</span>
                        <span>{calculations.totalResources.ore.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center"><ResourceIcon name="gold" className="mr-2" />Gold:</span>
                        <span>{calculations.totalResources.gold.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Actions */}
                  <div className="space-y-2">
                    <Button
                      onClick={handleWhatsAppQuote}
                      className="w-full bg-green-600 hover:bg-green-700"
                    >
                      <MessageCircle className="mr-2 h-4 w-4" />
                      Quote via WhatsApp
                    </Button>

                    <Button
                      variant="outline"
                      onClick={clearAll}
                      className="w-full"
                    >
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Clear All
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground text-center">
                    Aviso: Estos valores son una estimación y pueden variar según los talentos, héroes y equipo de tu cuenta.
                  </p>
                </>
              ) : (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Enter troop quantities above to see training calculations.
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
