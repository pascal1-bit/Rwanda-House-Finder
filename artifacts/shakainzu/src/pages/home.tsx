import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Search, MapPin, TrendingUp, Home, Building2, ArrowRight } from "lucide-react";
import { useGetFeaturedProperties, useGetStatsOverview, useGetStatsByDistrict } from "@workspace/api-client-react";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyCard } from "@/components/property-card";

const RWANDA_DISTRICTS = [
  "Gasabo", "Kicukiro", "Nyarugenge", "Bugesera", "Gatsibo", "Kayonza",
  "Kirehe", "Ngoma", "Nyagatare", "Rwamagana", "Burera", "Gakenke",
  "Gicumbi", "Musanze", "Rulindo", "Gisagara", "Huye", "Kamonyi",
  "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango", "Karongi",
  "Ngororero", "Nyabihu", "Rubavu", "Rutsiro", "Rusizi",
];

export default function HomePage() {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const [searchDistrict, setSearchDistrict] = useState("");

  const { data: featured, isLoading: featuredLoading } = useGetFeaturedProperties();
  const { data: stats } = useGetStatsOverview();
  const { data: districtStats } = useGetStatsByDistrict();

  const handleSearch = () => {
    if (searchDistrict) {
      setLocation(`/properties?district=${encodeURIComponent(searchDistrict)}`);
    } else {
      setLocation("/properties");
    }
  };

  const heroText = {
    en: { title: "Find Your Home in Rwanda", subtitle: "Direct from landlords. No commission agents. No hidden fees.", badge: "Rwanda's #1 Direct Marketplace" },
    kn: { title: "Shaka Inzu Yawe mu Rwanda", subtitle: "Vano ku nyir'inzu. Nta bantu b'amasaka. Nta mashyiga y'ibihimbano.", badge: "Isoko rya mbere mu Rwanda" },
    fr: { title: "Trouvez votre maison au Rwanda", subtitle: "Directement des propriétaires. Sans agents. Sans frais cachés.", badge: "N°1 au Rwanda" },
  }[language];

  return (
    <div className="flex-1">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/90 via-primary to-secondary min-h-[520px] flex items-center">
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255,255,255,.07) 35px, rgba(255,255,255,.07) 70px)`,
          }}
        />
        <div className="container mx-auto px-4 py-20 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-2xl"
          >
            <Badge className="mb-4 bg-white/20 text-white border-white/30 hover:bg-white/25">
              {heroText.badge}
            </Badge>
            <h1 className="text-4xl md:text-5xl font-extrabold text-white leading-tight mb-4">
              {heroText.title}
            </h1>
            <p className="text-white/85 text-lg mb-8 max-w-lg">
              {heroText.subtitle}
            </p>

            {/* Search Bar */}
            <div className="flex gap-2 bg-white rounded-xl p-2 shadow-xl max-w-lg">
              <div className="relative flex-1">
                <MapPin size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  data-testid="input-search-district"
                  placeholder={t.search}
                  value={searchDistrict}
                  onChange={(e) => setSearchDistrict(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="pl-9 border-0 shadow-none focus-visible:ring-0 bg-transparent text-foreground placeholder:text-muted-foreground"
                  list="district-suggestions"
                />
                <datalist id="district-suggestions">
                  {RWANDA_DISTRICTS.map((d) => <option key={d} value={d} />)}
                </datalist>
              </div>
              <Button onClick={handleSearch} data-testid="button-search" className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 rounded-lg">
                <Search size={18} />
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Bar */}
      {stats && (
        <section className="bg-secondary text-secondary-foreground py-5">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div data-testid="stat-total-listings">
                <div className="text-2xl font-bold">{stats.totalListings.toLocaleString()}</div>
                <div className="text-xs text-secondary-foreground/70 mt-0.5">{t.totalListings}</div>
              </div>
              <div data-testid="stat-avg-price">
                <div className="text-2xl font-bold">{stats.avgPriceRwf.toLocaleString()} RWF</div>
                <div className="text-xs text-secondary-foreground/70 mt-0.5">{t.avgPrice}</div>
              </div>
              <div data-testid="stat-districts">
                <div className="text-2xl font-bold">{stats.totalDistricts}</div>
                <div className="text-xs text-secondary-foreground/70 mt-0.5">{t.topDistricts}</div>
              </div>
              <div data-testid="stat-furnished">
                <div className="text-2xl font-bold">{stats.furnishedCount}</div>
                <div className="text-xs text-secondary-foreground/70 mt-0.5">{t.furnished}</div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Properties */}
      <section className="container mx-auto px-4 py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground">{t.featuredProperties}</h2>
            <p className="text-muted-foreground text-sm mt-1">Recently added listings across Rwanda</p>
          </div>
          <Button
            variant="outline"
            onClick={() => setLocation("/properties")}
            data-testid="button-view-all"
            className="gap-2 hover-elevate"
          >
            {t.viewAll} <ArrowRight size={16} />
          </Button>
        </div>

        {featuredLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="rounded-xl border border-border bg-card p-4 space-y-3">
                <Skeleton className="h-48 w-full rounded-lg" />
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-8 w-full" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(featured ?? []).map((property, index) => (
              <motion.div
                key={property.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08 }}
              >
                <PropertyCard property={property} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* District Stats */}
      {districtStats && districtStats.length > 0 && (
        <section className="bg-card border-t border-b border-border py-14">
          <div className="container mx-auto px-4">
            <div className="flex items-center gap-3 mb-8">
              <TrendingUp className="text-primary" size={24} />
              <h2 className="text-2xl font-bold text-foreground">{t.topDistricts}</h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {districtStats.slice(0, 8).map((ds, i) => (
                <motion.button
                  key={ds.district}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => setLocation(`/properties?district=${encodeURIComponent(ds.district)}`)}
                  data-testid={`button-district-${ds.district}`}
                  className="text-left p-4 rounded-xl border border-border bg-background hover:border-primary hover:shadow-md transition-all group"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin size={16} className="text-primary" />
                    <span className="font-semibold text-sm group-hover:text-primary transition-colors">{ds.district}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">{ds.count} {ds.count === 1 ? "listing" : "listings"}</div>
                  <div className="text-xs text-primary font-medium mt-1">{ds.avgPriceRwf.toLocaleString()} RWF avg</div>
                </motion.button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-xl mx-auto">
          <Building2 size={40} className="text-primary mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-3">
            {language === "kn" ? "Nyir'inzu? Shyiraho inzu yawe" : language === "fr" ? "Propriétaire? Publiez votre annonce" : "Are you a landlord?"}
          </h2>
          <p className="text-muted-foreground mb-6">
            {language === "kn" ? "Shyiraho inzu yawe uyu munsi ubone abakodesha benshi bava mbere." : language === "fr" ? "Publiez votre annonce dès aujourd'hui et trouvez des locataires directement." : "Post your property today and connect directly with tenants. No middlemen, no commissions."}
          </p>
          <Button
            onClick={() => setLocation("/post")}
            size="lg"
            data-testid="button-cta-post"
            className="bg-primary hover:bg-primary/90 text-primary-foreground gap-2 px-8"
          >
            <Home size={18} />
            {t.post}
          </Button>
        </div>
      </section>
    </div>
  );
}
