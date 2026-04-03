import { useLocation } from "wouter";
import { MapPin, BedDouble, MessageCircle, Sofa } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import type { Property } from "@workspace/api-client-react";

const CATEGORY_COLORS: Record<string, string> = {
  Apartment: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
  House: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
  Studio: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300",
  Office: "bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300",
};

const CATEGORY_GRADIENTS: Record<string, string> = {
  Apartment: "from-blue-400 to-indigo-500",
  House: "from-emerald-400 to-teal-500",
  Studio: "from-amber-400 to-orange-500",
  Office: "from-violet-400 to-purple-500",
};

interface PropertyCardProps {
  property: Property;
}

export function PropertyCard({ property }: PropertyCardProps) {
  const [, setLocation] = useLocation();
  const { t, localize, language } = useLanguage();

  const title = localize(property, "title") || property.titleEn;
  const whatsappMsg = encodeURIComponent(
    `Hello, I saw your ${property.category.toLowerCase()} in ${property.district} on ShakaInzu for ${property.priceRwf.toLocaleString()} RWF. Is it still available?`
  );
  const whatsappUrl = `https://wa.me/${property.whatsappNumber.replace(/\D/g, "")}?text=${whatsappMsg}`;

  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: "0 8px 30px rgba(80,40,10,0.12)" }}
      transition={{ duration: 0.2 }}
      className="rounded-xl border border-border bg-card overflow-hidden flex flex-col group cursor-pointer"
      onClick={() => setLocation(`/properties/${property.id}`)}
      data-testid={`card-property-${property.id}`}
    >
      {/* Image / Gradient placeholder */}
      <div className="relative h-48 overflow-hidden flex-shrink-0">
        {property.imageUrl ? (
          <img
            src={property.imageUrl}
            alt={title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${CATEGORY_GRADIENTS[property.category] ?? "from-gray-400 to-gray-500"} flex items-center justify-center`}>
            <span className="text-white/70 text-4xl font-bold opacity-30">{property.category[0]}</span>
          </div>
        )}
        <div className="absolute top-3 left-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[property.category] ?? "bg-gray-100 text-gray-800"}`}>
            {property.category}
          </span>
        </div>
        {property.isFurnished && (
          <div className="absolute top-3 right-3">
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-primary/90 text-primary-foreground flex items-center gap-1">
              <Sofa size={12} />
              {t.furnished}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <h3 className="font-semibold text-foreground text-sm leading-snug line-clamp-2 mb-2 group-hover:text-primary transition-colors" data-testid={`text-title-${property.id}`}>
          {title}
        </h3>

        <div className="flex items-center gap-1.5 text-muted-foreground text-xs mb-3">
          <MapPin size={12} className="text-primary flex-shrink-0" />
          <span>{property.sector}, {property.district}</span>
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <BedDouble size={12} />
            <span>{property.rooms} {language === "kn" ? "ibyumba" : language === "fr" ? "ch." : "rooms"}</span>
          </div>
          {!property.isFurnished && (
            <span className="text-muted-foreground/70">{t.unfurnished}</span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between">
          <div>
            <span className="text-primary font-bold text-base" data-testid={`text-price-${property.id}`}>
              {property.priceRwf.toLocaleString()}
            </span>
            <span className="text-muted-foreground text-xs ml-1">RWF/mo</span>
          </div>

          <Button
            size="sm"
            variant="outline"
            className="text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary hover:text-primary-foreground transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              window.open(whatsappUrl, "_blank");
            }}
            data-testid={`button-whatsapp-${property.id}`}
          >
            <MessageCircle size={13} />
            {t.contact}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
