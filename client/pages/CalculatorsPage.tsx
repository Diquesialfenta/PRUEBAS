import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Calculator, 
  Gem,
  Users, 
  ArrowRight,
  Zap,
  Package,
  Clock,
  Target,
  MessageCircle
} from "lucide-react";

const calculators = [
  {
    id: "gems",
    title: "Gems Calculator",
    description: "Calculate exact gem costs for all Lords Mobile activities including speed ups, combat items, boosts, resources, chests, buildings, familiars, and monster hunt.",
    icon: Gem,
    href: "/calculators/gems",
    features: [
      "Speed Ups (Research, Construction, Training)",
      "Combat Items (Army & Troop Specific Boosts)",
      "Resource Packs (Food, Stone, Wood, Ore, Gold)",
      "Premium Chests (Admin, War, Monster, Guild)",
      "Building Upgrades (Castle, Academy, Barracks)",
      "Familiar Items (EXP, Anima, Packs)",
      "Monster Hunt Energy & Boosts",
      "Order Summary with WhatsApp Quote"
    ],
    color: "from-purple-500 to-purple-600"
  },
  {
    id: "troops",
    title: "Troops Calculator",
    description: "Calculate training costs, time, and speedup requirements for building your army across all tiers with optimized plans.",
    icon: Users,
    href: "/calculators/troops",
    features: [
      "Training Speed % Input for Accurate Calculations",
      "T1-T4 Troop Types (Infantry, Ranged, Cavalry, Siege)",
      "Quick Add Shortcuts (+100K, +500K, +1M)",
      "Total Gems & Might Gain Calculations",
      "Training Time with Speed Boost Applied",
      "Optimized Speedup Plan Recommendations",
      "Complete Resource Requirements Breakdown",
      "WhatsApp Quote with Full Details"
    ],
    color: "from-blue-500 to-blue-600"
  }
];

const quickStats = [
  {
    icon: Calculator,
    label: "Calculations",
    value: "10,000+",
    description: "Daily calculations performed"
  },
  {
    icon: Users,
    label: "Players Helped",
    value: "5,000+",
    description: "Active users this month"
  },
  {
    icon: MessageCircle,
    label: "WhatsApp Quotes",
    value: "2,500+",
    description: "Quotes generated this week"
  },
  {
    icon: Zap,
    label: "Time Saved",
    value: "50,000+",
    description: "Hours saved in planning"
  }
];

export default function CalculatorsPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex justify-center mb-4">
          <div className="p-4 bg-gradient-royal rounded-lg">
            <Calculator className="h-8 w-8 text-gold" />
          </div>
        </div>
        <h1 className="text-4xl font-bold font-cinzel mb-4">
          Lords Mobile Calculators
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Essential tools for planning your Lords Mobile strategy and investments. 
          Calculate exact costs, optimize your builds, and share quotes instantly.
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
        {quickStats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} className="text-center">
              <CardContent className="pt-6">
                <div className="inline-flex items-center justify-center w-10 h-10 bg-gradient-royal rounded-lg mb-3">
                  <Icon className="h-5 w-5 text-gold" />
                </div>
                <div className="text-2xl font-bold text-gold mb-1">{stat.value}</div>
                <div className="text-sm font-medium mb-1">{stat.label}</div>
                <div className="text-xs text-muted-foreground">{stat.description}</div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Calculator Cards */}
      <div className="grid md:grid-cols-2 gap-8 mb-12">
        {calculators.map((calc) => {
          const Icon = calc.icon;
          return (
            <Card key={calc.id} className="group relative overflow-hidden">
              <div className={`absolute inset-0 bg-gradient-to-br ${calc.color} opacity-5`} />
              <CardHeader className="relative">
                <div className="flex items-center gap-3 mb-3">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${calc.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <Badge variant="secondary">Essential Tool</Badge>
                </div>
                <CardTitle className="text-2xl group-hover:text-gold transition-colors">
                  {calc.title}
                </CardTitle>
                <CardDescription className="text-base">
                  {calc.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="relative space-y-6">
                {/* Features List */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center gap-2">
                    <Target className="h-4 w-4" />
                    Key Features:
                  </h4>
                  <ul className="space-y-2">
                    {calc.features.slice(0, 4).map((feature, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <div className="w-1.5 h-1.5 bg-gold rounded-full mt-2 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                    {calc.features.length > 4 && (
                      <li className="text-sm text-muted-foreground ml-3.5">
                        +{calc.features.length - 4} more features...
                      </li>
                    )}
                  </ul>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                  <Link to={calc.href} className="block">
                    <Button className="w-full group-hover:scale-105 transition-transform">
                      Open {calc.title}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <div className="text-center">
                    <span className="text-xs text-muted-foreground">
                      Free to use • No registration required • WhatsApp integration
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* How It Works */}
      <Card className="bg-gradient-royal text-white">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-cinzel">How It Works</CardTitle>
          <CardDescription className="text-royal-foreground/80">
            Simple steps to optimize your Lords Mobile strategy
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gold rounded-lg">
                <span className="text-xl font-bold text-royal">1</span>
              </div>
              <h3 className="font-semibold">Select Calculator</h3>
              <p className="text-sm text-royal-foreground/80">
                Choose between Gems or Troops calculator based on your planning needs.
              </p>
            </div>
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gold rounded-lg">
                <span className="text-xl font-bold text-royal">2</span>
              </div>
              <h3 className="font-semibold">Input Your Data</h3>
              <p className="text-sm text-royal-foreground/80">
                Enter quantities, training speed, or select items you need for your strategy.
              </p>
            </div>
            <div className="text-center space-y-3">
              <div className="inline-flex items-center justify-center w-12 h-12 bg-gold rounded-lg">
                <span className="text-xl font-bold text-royal">3</span>
              </div>
              <h3 className="font-semibold">Get Results & Quote</h3>
              <p className="text-sm text-royal-foreground/80">
                View detailed calculations and share via WhatsApp for easy purchasing.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Footer CTA */}
      <div className="text-center mt-12">
        <h3 className="text-2xl font-bold mb-4">Ready to optimize your Lords Mobile strategy?</h3>
        <p className="text-muted-foreground mb-6">
          Join thousands of players who use our calculators to plan their builds and purchases efficiently.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/calculators/gems">
            <Button size="lg" className="bg-gradient-to-r from-purple-500 to-purple-600">
              <Gem className="mr-2 h-5 w-5" />
              Start with Gems Calculator
            </Button>
          </Link>
          <Link to="/calculators/troops">
            <Button size="lg" variant="outline">
              <Users className="mr-2 h-5 w-5" />
              Try Troops Calculator
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
