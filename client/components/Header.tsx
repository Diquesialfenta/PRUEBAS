import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import {
  Crown,
  Calculator,
  PlusCircle,
  MessageCircle,
  LogIn,
  Globe,
  Menu,
  Shield
} from "lucide-react";
import { useI18n } from "@/i18n/I18nProvider";
import type { LangCode } from "@/i18n/translations";

const languages = [
  { code: "EN", name: "English", flag: "🇺🇸" },
  { code: "ES", name: "Español", flag: "🇪🇸" },
  { code: "PT", name: "Português", flag: "🇧🇷" },
  { code: "VN", name: "Tiếng Việt", flag: "🇻🇳" },
  { code: "TR", name: "Türkçe", flag: "🇹🇷" },
  { code: "RU", name: "Русский", flag: "🇷🇺" },
  { code: "UA", name: "Українська", flag: "🇺🇦" },
  { code: "AR", name: "العربية", flag: "🇸🇦" },
  { code: "HI", name: "हिन्दी", flag: "🇮🇳" },
  { code: "ZH", name: "中文", flag: "🇨🇳" },
  { code: "JP", name: "日本語", flag: "🇯🇵" },
] as const;

export default function Header() {
  const { t, lang, setLang } = useI18n();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navigation = [
    {
      name: t("nav.accounts"),
      href: "/accounts",
      icon: Crown,
    },
    {
      name: t("nav.calculators"),
      href: "/calculators",
      icon: Calculator,
      children: [
        { name: t("nav.calculators.gems"), href: "/calculators/gems" },
        { name: t("nav.calculators.troops"), href: "/calculators/troops" },
      ]
    },
    {
      name: t("nav.publish"),
      href: "/publish",
      icon: PlusCircle,
    },
  ];

  const isActiveLink = (href: string) => {
    if (href === "/" && location.pathname === "/") return true;
    if (href !== "/" && location.pathname.startsWith(href)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-royal rounded-lg">
              <Crown className="h-6 w-6 text-gold" />
            </div>
            <div className="flex flex-col">
              <span className="font-cinzel font-bold text-xl text-gold">
                ESSENCIAL
              </span>
              <span className="text-xs text-muted-foreground">
                Premium Accounts
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <NavigationMenu className="hidden lg:flex">
            <NavigationMenuList>
              {navigation.map((item) => (
                <NavigationMenuItem key={item.name}>
                  {item.children ? (
                    <>
                      <NavigationMenuTrigger className="h-9">
                        <item.icon className="mr-2 h-4 w-4" />
                        {item.name}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2">
                          {item.children.map((child) => (
                            <li key={child.name}>
                              <NavigationMenuLink asChild>
                                <Link
                                  to={child.href}
                                  className="block select-none space-y-1 rounded-md p-3 leading-none no-underline outline-none transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground"
                                >
                                  <div className="text-sm font-medium leading-none">
                                    {child.name}
                                  </div>
                                </Link>
                              </NavigationMenuLink>
                            </li>
                          ))}
                        </ul>
                      </NavigationMenuContent>
                    </>
                  ) : (
                    <Link to={item.href}>
                      <NavigationMenuLink className="group inline-flex h-9 w-max items-center justify-center rounded-md bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus:bg-accent focus:text-accent-foreground focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-accent/50 data-[state=open]:bg-accent/50">
                        <item.icon className="mr-2 h-4 w-4" />
                        {item.name}
                      </NavigationMenuLink>
                    </Link>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>

          {/* Right side actions */}
          <div className="flex items-center space-x-2">
            {/* Language Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9">
                  <Globe className="mr-2 h-4 w-4" />
                  {lang}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                {languages.map((lng) => (
                  <DropdownMenuItem
                    key={lng.code}
                    onClick={() => setLang(lng.code as LangCode)}
                    className="flex items-center space-x-2"
                  >
                    <span>{lng.flag}</span>
                    <span>{lng.name}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Contact */}
            <Link to="/contact">
              <Button variant="ghost" size="sm" className="h-9 hidden sm:flex">
                <MessageCircle className="mr-2 h-4 w-4" />
                {t("common.contact")}
              </Button>
            </Link>

            {/* Login */}
            <Link to="/admin/login">
              <Button variant="outline" size="sm" className="h-9 hidden sm:flex">
                <LogIn className="mr-2 h-4 w-4" />
                {t("common.login")}
              </Button>
            </Link>

            {/* Mobile menu */}
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="lg:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-4 mt-8">
                  {navigation.map((item) => (
                    <div key={item.name}>
                      <Link
                        to={item.href}
                        className="flex items-center space-x-2 text-lg font-medium"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        <item.icon className="h-5 w-5" />
                        <span>{item.name}</span>
                      </Link>
                      {item.children && (
                        <div className="ml-7 mt-2 space-y-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.name}
                              to={child.href}
                              className="block text-muted-foreground hover:text-foreground"
                              onClick={() => setIsMenuOpen(false)}
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                  <div className="border-t pt-4 space-y-4">
                    <Link
                      to="/contact"
                      className="flex items-center space-x-2 text-lg font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <MessageCircle className="h-5 w-5" />
                      <span>{t("common.contact")}</span>
                    </Link>
                    <Link
                      to="/admin/login"
                      className="flex items-center space-x-2 text-lg font-medium"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      <LogIn className="h-5 w-5" />
                      <span>{t("common.login")}</span>
                    </Link>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
