import { Link } from "react-router-dom";
import { Crown, Facebook, MessageCircle, Send } from "lucide-react";

export default function Footer() {
  const legalLinks = [
    { name: "About Us", href: "/about" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms & Conditions", href: "/terms" },
    { name: "Cookies Policy", href: "/cookies" },
    { name: "GDPR", href: "/gdpr" },
    { name: "Sitemap", href: "/sitemap" },
  ];

  const quickLinks = [
    { name: "All Accounts", href: "/accounts" },
    { name: "Gems Calculator", href: "/calculators/gems" },
    { name: "Troops Calculator", href: "/calculators/troops" },
    { name: "Publish Ad", href: "/publish" },
    { name: "Contact Us", href: "/contact" },
  ];

  const communities = [
    {
      name: "WhatsApp Groups",
      href: "https://wa.me/13479448770",
      icon: MessageCircle,
      description: "Join our WhatsApp communities"
    },
    { 
      name: "Telegram Channels", 
      href: "https://t.me/", 
      icon: Send,
      description: "Get updates on Telegram"
    },
    { 
      name: "Facebook Groups", 
      href: "https://facebook.com/", 
      icon: Facebook,
      description: "Connect on Facebook"
    },
  ];

  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Section */}
          <div className="space-y-4">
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
            <p className="text-sm text-muted-foreground">
              The most trusted marketplace for Lords Mobile accounts. Buy and sell premium accounts safely with verified intermediaries.
            </p>
            <div className="flex space-x-2">
              {communities.map((community) => {
                const Icon = community.icon;
                return (
                  <a
                    key={community.name}
                    href={community.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center w-10 h-10 bg-muted rounded-lg hover:bg-accent transition-colors"
                    title={community.description}
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Communities */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Communities</h3>
            <ul className="space-y-3">
              {communities.map((community) => {
                const Icon = community.icon;
                return (
                  <li key={community.name}>
                    <a
                      href={community.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      <Icon className="h-4 w-4" />
                      <span>{community.name}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Legal */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Legal</h3>
            <ul className="space-y-2">
              {legalLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-sm text-muted-foreground">
              © 2024 ESSENCIAL. All rights reserved. Lords Mobile is a trademark of IGG.
            </p>
            <p className="text-sm text-muted-foreground">
              Trade safely • Always use intermediaries • Verify accounts before purchase
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
