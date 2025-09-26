import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import AccountCard from "./AccountCard";
import { useI18n } from "@/i18n/I18nProvider";

interface Account {
  id: string;
  title: string;
  category: string;
  power: string;
  realm: string;
  price: string;
  priceType: "USD" | "MM";
  images: string[];
  isVerified?: boolean;
  isFeatured?: boolean;
  intermediary?: string;
}

interface AccountSectionProps {
  title: string;
  description?: string;
  accounts: Account[];
  viewAllLink?: string;
  icon?: React.ComponentType<{ className?: string }>;
}

export default function AccountSection({
  title,
  description,
  accounts,
  viewAllLink,
  icon: Icon
}: AccountSectionProps) {
  const { t } = useI18n();
  return (
    <section className="py-12">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              {Icon && <Icon className="h-6 w-6 text-gold" />}
              <h2 className="text-3xl font-bold font-cinzel">{title}</h2>
            </div>
            {description && (
              <p className="text-muted-foreground text-lg">{description}</p>
            )}
          </div>
          {viewAllLink && (
            <Link to={viewAllLink}>
              <Button variant="outline" className="group">
                {t("common.viewAll")}
                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          )}
        </div>

        {/* Accounts Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              {...account}
            />
          ))}
        </div>

        {/* Mobile View All Button */}
        {viewAllLink && (
          <div className="mt-8 text-center md:hidden">
            <Link to={viewAllLink}>
              <Button className="w-full sm:w-auto">
                {t("common.viewAll")} {title}
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
