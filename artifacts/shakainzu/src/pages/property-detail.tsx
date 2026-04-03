import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import { MapPin, BedDouble, MessageCircle, Sofa, ArrowLeft, Home, Building2, Calendar } from "lucide-react";
import { useGetProperty, getGetPropertyQueryKey } from "@workspace/api-client-react";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const CATEGORY_GRADIENTS: Record<string, string> = {
  Apartment: "from-blue-400 to-indigo-500",
  House: "from-emerald-400 to-teal-500",
  Studio: "from-amber-400 to-orange-500",
  Office: "from-violet-400 to-purple-500",
};

export default function PropertyDetailPage() {
  const params = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const { t, localize, language } = useLanguage();
  const id = Number(params.id);

  const { data: property, isLoading, error } = useGetProperty(id, {
    query: { enabled: !!id && !isNaN(id), queryKey: getGetPropertyQueryKey(id) }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Skeleton className="h-8 w-32 mb-6" />
        <Skeleton className="h-80 w-full rounded-2xl mb-6" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-32 w-full" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Property not found</h2>
        <p className="text-muted-foreground mb-6">This listing may have been removed.</p>
        <Button onClick={() => setLocation("/properties")} data-testid="button-back-to-listings">
          <ArrowLeft size={16} className="mr-2" />
          Back to listings
        </Button>
      </div>
    );
  }

  const title = localize(property, "title") || property.titleEn;
  const description = localize(property, "description");
  const whatsappMsg = encodeURIComponent(
    language === "kn"
      ? `Muraho, nabonye inzu yanyu i ${property.district} kuri ShakaInzu ku giciro cya ${property.priceRwf.toLocaleString()} RWF. Niba ikiriho, ndashaka kuyikodesha.`
      : language === "fr"
      ? `Bonjour, j'ai vu votre ${property.category.toLowerCase()} à ${property.district} sur ShakaInzu pour ${property.priceRwf.toLocaleString()} RWF. Est-elle encore disponible?`
      : `Hello, I saw your ${property.category.toLowerCase()} in ${property.district} on ShakaInzu for ${property.priceRwf.toLocaleString()} RWF. Is it still available?`
  );
  const whatsappUrl = `https://wa.me/${property.whatsappNumber.replace(/\D/g, "")}?text=${whatsappMsg}`;

  const hasCoordinates = property.latitude != null && property.longitude != null;
  const mapUrl = hasCoordinates
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${property.longitude! - 0.01},${property.latitude! - 0.01},${property.longitude! + 0.01},${property.latitude! + 0.01}&layer=mapnik&marker=${property.latitude},${property.longitude}`
    : null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <button
        onClick={() => setLocation("/properties")}
        className="flex items-center gap-1.5 text-muted-foreground hover:text-primary text-sm mb-6 transition-colors"
        data-testid="button-back"
      >
        <ArrowLeft size={16} />
        {language === "kn" ? "Subira" : language === "fr" ? "Retour" : "Back to listings"}
      </button>

      {/* Hero Image */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl overflow-hidden h-72 md:h-96 mb-8"
      >
        {property.imageUrl ? (
          <img
            src={property.imageUrl}
            alt={title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className={`w-full h-full bg-gradient-to-br ${CATEGORY_GRADIENTS[property.category] ?? "from-gray-400 to-gray-500"} flex items-center justify-center`}>
            <Building2 size={64} className="text-white/40" />
          </div>
        )}
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Info */}
        <div className="md:col-span-2 space-y-6">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge variant="secondary">{property.category}</Badge>
              {property.isFurnished && (
                <Badge className="bg-primary/10 text-primary border-primary/20">
                  <Sofa size={12} className="mr-1" />
                  {t.furnished}
                </Badge>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-foreground leading-tight mb-3" data-testid="text-property-title">
              {title}
            </h1>

            <div className="flex items-center gap-2 text-muted-foreground mb-2">
              <MapPin size={16} className="text-primary flex-shrink-0" />
              <span data-testid="text-location">{property.sector}, {property.district}</span>
            </div>

            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <BedDouble size={16} />
                <span>{property.rooms} {language === "kn" ? "ibyumba" : language === "fr" ? "chambres" : "bedrooms"}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar size={16} />
                <span>{new Date(property.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </motion.div>

          {/* Description */}
          {description && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="space-y-2">
              <h2 className="font-semibold text-foreground">{t.description}</h2>
              <p className="text-muted-foreground leading-relaxed text-sm" data-testid="text-description">
                {description}
              </p>
            </motion.div>
          )}

          {/* Map */}
          {mapUrl && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="space-y-2">
              <h2 className="font-semibold text-foreground">{t.location}</h2>
              <div className="rounded-xl overflow-hidden border border-border h-60">
                <iframe
                  data-testid="iframe-map"
                  src={mapUrl}
                  title="Property location"
                  className="w-full h-full"
                  loading="lazy"
                />
              </div>
            </motion.div>
          )}
        </div>

        {/* Contact Sidebar */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="space-y-4"
        >
          <div className="bg-card border border-border rounded-xl p-5 sticky top-24">
            <div className="mb-5">
              <div className="text-3xl font-extrabold text-primary mb-1" data-testid="text-price">
                {property.priceRwf.toLocaleString()} RWF
              </div>
              <div className="text-xs text-muted-foreground">{language === "kn" ? "ku kwezi" : language === "fr" ? "par mois" : "per month"}</div>
            </div>

            <div className="space-y-3 text-sm mb-5">
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">{t.category}</span>
                <span className="font-medium">{property.category}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">{t.rooms}</span>
                <span className="font-medium">{property.rooms}</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border">
                <span className="text-muted-foreground">{t.district}</span>
                <span className="font-medium">{property.district}</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-muted-foreground">{t.sector}</span>
                <span className="font-medium">{property.sector}</span>
              </div>
            </div>

            <Button
              size="lg"
              className="w-full gap-2 bg-[#25D366] hover:bg-[#1ebe59] text-white font-semibold"
              onClick={() => window.open(whatsappUrl, "_blank")}
              data-testid="button-contact-whatsapp"
            >
              <MessageCircle size={18} />
              {t.contactLandlord}
            </Button>
            <p className="text-center text-xs text-muted-foreground mt-3">
              {language === "kn" ? "Ugana kuri WhatsApp ya nyir'inzu" : language === "fr" ? "Vous serez redirigé vers WhatsApp" : "Opens WhatsApp with a pre-filled message"}
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
