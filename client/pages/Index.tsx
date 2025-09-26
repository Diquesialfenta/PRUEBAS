import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Crown,
  Clock,
  TrendingUp,
  CheckCircle,
  Users,
  Shield,
  Zap,
  Star,
  DollarSign,
  Calculator,
  MessageCircle
} from "lucide-react";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/I18nProvider";

const stats = [
  { icon: Users, labelKey: "home.stats.activeTraders", value: "12,500+", descKey: "home.stats.activeTraders.desc" },
  { icon: Shield, labelKey: "home.stats.safe", value: "98.7%", descKey: "home.stats.safe.desc" },
  { icon: DollarSign, labelKey: "home.stats.total", value: "$2.8M+", descKey: "home.stats.total.desc" },
  { icon: CheckCircle, labelKey: "home.stats.sold", value: "8,400+", descKey: "home.stats.sold.desc" },
];

export default function Index() {
  const [searchQuery, setSearchQuery] = useState("");
  const { t } = useI18n();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section
        className="relative min-h-[70vh] py-24 md:py-32 bg-center bg-cover"
        style={{
          backgroundImage:
            'url("https://cdn.builder.io/api/v1/image/assets%2F7419dc2aa296452c903e11d1bbcb25ef%2F2a5dfde84a3f4ad585d231d45c1e7e76?format=webp&width=1600")',
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/50 to-background/80" />
        <div className="absolute inset-0 bg-grid-pattern opacity-10" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <Badge className="bg-gold text-gold-foreground text-sm px-4 py-2">
                {t("home.tag")}
              </Badge>
              <h1 className="text-4xl md:text-6xl font-bold font-cinzel bg-gradient-to-r from-gold via-gold-light to-gold bg-clip-text text-transparent">
                {t("home.title")}
              </h1>
              <p className="text-xl max-w-2xl mx-auto text-[rgb(215,217,225)]">
                {t("home.subtitle")}
              </p>
            </div>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                  <Input
                    placeholder={t("home.search.placeholder")}
                    className="pl-10 h-12 text-lg"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                <Link to={`/accounts${searchQuery ? `?search=${encodeURIComponent(searchQuery)}` : ''}`}>
                  <Button size="lg" className="h-12 bg-gradient-gold">
                    {t("common.searchAccounts")}
                  </Button>
                </Link>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/calculators/gems">
                <Button variant="outline" size="lg" className="group">
                  <Calculator className="mr-2 h-5 w-5 group-hover:text-gold transition-colors" />
                  {t("nav.calculators.gems")}
                </Button>
              </Link>
              <Link to="/calculators/troops">
                <Button variant="outline" size="lg" className="group">
                  <Zap className="mr-2 h-5 w-5 group-hover:text-gold transition-colors" />
                  {t("nav.calculators.troops")}
                </Button>
              </Link>
              <Link to="/publish">
                <Button variant="outline" size="lg" className="group">
                  <MessageCircle className="mr-2 h-5 w-5 group-hover:text-gold transition-colors" />
                  {t("home.actions.sell")}
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center space-y-2">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-royal rounded-lg mb-3">
                    <Icon className="h-6 w-6 text-gold" />
                  </div>
                  <div className="text-2xl font-bold text-gold">{stat.value}</div>
                  <div className="font-medium">{t(stat.labelKey)}</div>
                  <div className="text-sm text-muted-foreground">{t(stat.descKey)}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="py-16 bg-gradient-royal">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-bold font-cinzel text-white">
                {t("home.trust.title")}
              </h2>
              <p className="text-royal-foreground/80 text-lg">
                {t("home.trust.subtitle")}
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              <Card className="bg-background/10 border-royal-foreground/20">
                <CardHeader className="text-center">
                  <Shield className="h-12 w-12 text-gold mx-auto mb-4" />
                  <CardTitle className="text-royal-foreground">{t("home.trust.card.intermediaries.title")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-royal-foreground/80">
                    {t("home.trust.card.intermediaries.desc")}
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="bg-background/10 border-royal-foreground/20">
                <CardHeader className="text-center">
                  <MessageCircle className="h-12 w-12 text-gold mx-auto mb-4" />
                  <CardTitle className="text-royal-foreground">{t("home.trust.card.support.title")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-royal-foreground/80">
                    {t("home.trust.card.support.desc")}
                  </CardDescription>
                </CardContent>
              </Card>

              <Card className="bg-background/10 border-royal-foreground/20">
                <CardHeader className="text-center">
                  <Star className="h-12 w-12 text-gold mx-auto mb-4" />
                  <CardTitle className="text-royal-foreground">{t("home.trust.card.quality.title")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-royal-foreground/80">
                    {t("home.trust.card.quality.desc")}
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
