import { useState } from "react";
import { useSearch } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, X, SlidersHorizontal, LayoutGrid, Map } from "lucide-react";
import { useListProperties, getListPropertiesQueryKey } from "@workspace/api-client-react";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyCard } from "@/components/property-card";
import { PropertyMap } from "@/components/property-map";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const RWANDA_DISTRICTS = [
  "Gasabo", "Kicukiro", "Nyarugenge", "Bugesera", "Gatsibo", "Kayonza",
  "Kirehe", "Ngoma", "Nyagatare", "Rwamagana", "Burera", "Gakenke",
  "Gicumbi", "Musanze", "Rulindo", "Gisagara", "Huye", "Kamonyi",
  "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango", "Karongi",
  "Ngororero", "Nyabihu", "Rubavu", "Rutsiro", "Rusizi",
];

const CATEGORIES = ["Apartment", "House", "Studio", "Office"];

type ViewMode = "grid" | "map";

export default function PropertiesPage() {
  const search = useSearch();
  const { t } = useLanguage();

  const params = new URLSearchParams(search);

  const [district, setDistrict] = useState(params.get("district") ?? "");
  const [sector, setSector] = useState(params.get("sector") ?? "");
  const [category, setCategory] = useState(params.get("category") ?? "");
  const [minPrice, setMinPrice] = useState(params.get("minPrice") ?? "");
  const [maxPrice, setMaxPrice] = useState(params.get("maxPrice") ?? "");
  const [isFurnished, setIsFurnished] = useState<boolean | undefined>(
    params.get("isFurnished") === "true" ? true : params.get("isFurnished") === "false" ? false : undefined
  );
  const [viewMode, setViewMode] = useState<ViewMode>("grid");

  const queryParams = {
    ...(district ? { district } : {}),
    ...(sector ? { sector } : {}),
    ...(category ? { category } : {}),
    ...(minPrice ? { minPrice: Number(minPrice) } : {}),
    ...(maxPrice ? { maxPrice: Number(maxPrice) } : {}),
    ...(isFurnished !== undefined ? { isFurnished } : {}),
  };

  const { data: properties, isLoading } = useListProperties(queryParams, {
    query: { queryKey: getListPropertiesQueryKey(queryParams) }
  });

  const hasFilters = !!(district || sector || category || minPrice || maxPrice || isFurnished !== undefined);

  const clearFilters = () => {
    setDistrict("");
    setSector("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setIsFurnished(undefined);
  };

  const FilterPanel = () => (
    <div className="space-y-5">
      <div className="space-y-2">
        <Label>{t.district}</Label>
        <Select value={district || "_all"} onValueChange={(v) => setDistrict(v === "_all" ? "" : v)}>
          <SelectTrigger data-testid="select-district" className="w-full">
            <SelectValue placeholder={t.allDistricts} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">{t.allDistricts}</SelectItem>
            {RWANDA_DISTRICTS.map((d) => (
              <SelectItem key={d} value={d}>{d}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>{t.sector}</Label>
        <Input
          data-testid="input-sector"
          placeholder={t.sector}
          value={sector}
          onChange={(e) => setSector(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <Label>{t.category}</Label>
        <Select value={category || "_all"} onValueChange={(v) => setCategory(v === "_all" ? "" : v)}>
          <SelectTrigger data-testid="select-category" className="w-full">
            <SelectValue placeholder={t.allCategories} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="_all">{t.allCategories}</SelectItem>
            {CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label>{t.minPrice}</Label>
          <Input
            data-testid="input-min-price"
            type="number"
            placeholder="50,000"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>{t.maxPrice}</Label>
          <Input
            data-testid="input-max-price"
            type="number"
            placeholder="1,000,000"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label>{t.furnished}</Label>
        <div className="flex gap-2">
          <button
            onClick={() => setIsFurnished(isFurnished === false ? undefined : false)}
            className={`flex-1 text-xs px-3 py-2 rounded-lg border transition-colors ${isFurnished === false ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`}
            data-testid="button-unfurnished"
          >
            {t.unfurnished}
          </button>
          <button
            onClick={() => setIsFurnished(isFurnished === true ? undefined : true)}
            className={`flex-1 text-xs px-3 py-2 rounded-lg border transition-colors ${isFurnished === true ? "bg-primary text-primary-foreground border-primary" : "border-border text-muted-foreground hover:border-primary"}`}
            data-testid="button-furnished"
          >
            {t.furnished}
          </button>
        </div>
      </div>

      {hasFilters && (
        <Button variant="outline" size="sm" onClick={clearFilters} className="w-full gap-2" data-testid="button-clear-filters">
          <X size={14} />
          Clear Filters
        </Button>
      )}
    </div>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t.browse}</h1>
          {!isLoading && (
            <p className="text-muted-foreground text-sm mt-1">
              {properties?.length ?? 0} {(properties?.length ?? 0) === 1 ? "listing" : "listings"} found
            </p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center bg-muted rounded-lg p-1 gap-1">
            <button
              onClick={() => setViewMode("grid")}
              data-testid="button-view-grid"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === "grid" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              <LayoutGrid size={15} />
              Grid
            </button>
            <button
              onClick={() => setViewMode("map")}
              data-testid="button-view-map"
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${viewMode === "map" ? "bg-background text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
            >
              <Map size={15} />
              Map
            </button>
          </div>

          {/* Mobile filter toggle */}
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm" className="md:hidden gap-2" data-testid="button-mobile-filters">
                <SlidersHorizontal size={16} />
                Filters
                {hasFilters && <span className="w-2 h-2 rounded-full bg-primary" />}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-full sm:w-80">
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Filter size={18} />
                  Filters
                </SheetTitle>
              </SheetHeader>
              <div className="mt-6">
                <FilterPanel />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Desktop Sidebar Filters */}
        <aside className="hidden md:block w-64 flex-shrink-0">
          <div className="sticky top-24 bg-card border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-5">
              <Filter size={16} className="text-primary" />
              <span className="font-semibold text-sm">Filters</span>
              {hasFilters && (
                <span className="ml-auto text-xs text-primary cursor-pointer hover:underline" onClick={clearFilters} data-testid="link-clear-filters">
                  Clear all
                </span>
              )}
            </div>
            <FilterPanel />
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            {viewMode === "map" ? (
              <motion.div
                key="map"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="relative rounded-xl border border-border overflow-hidden bg-card"
                style={{ height: "calc(100vh - 220px)", minHeight: 500 }}
              >
                {isLoading ? (
                  <div className="w-full h-full flex items-center justify-center bg-muted">
                    <div className="text-muted-foreground text-sm">Loading map...</div>
                  </div>
                ) : (
                  <PropertyMap properties={properties ?? []} />
                )}

                {/* Map legend */}
                <div className="absolute bottom-6 right-6 bg-background/95 backdrop-blur rounded-xl border border-border p-3 shadow-lg pointer-events-none z-[1000]">
                  <div className="text-xs font-semibold mb-2 text-foreground">Property Type</div>
                  {[
                    { label: "Apartment", color: "#3B82F6" },
                    { label: "House",     color: "#10B981" },
                    { label: "Studio",    color: "#F59E0B" },
                    { label: "Office",    color: "#8B5CF6" },
                  ].map(({ label, color }) => (
                    <div key={label} className="flex items-center gap-2 mb-1 last:mb-0">
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: color }} />
                      <span className="text-xs text-muted-foreground">{label}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="grid"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {isLoading ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                      <div key={i} className="rounded-xl border border-border bg-card p-4 space-y-3">
                        <Skeleton className="h-48 w-full rounded-lg" />
                        <Skeleton className="h-5 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-8 w-full" />
                      </div>
                    ))}
                  </div>
                ) : properties && properties.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                    {properties.map((property, index) => (
                      <motion.div
                        key={property.id}
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.04 }}
                      >
                        <PropertyCard property={property} />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <Filter size={28} className="text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No properties found</h3>
                    <p className="text-muted-foreground text-sm mb-5 max-w-sm">
                      Try adjusting your filters or clearing them to see all available listings.
                    </p>
                    {hasFilters && (
                      <Button variant="outline" onClick={clearFilters} data-testid="button-no-results-clear">
                        Clear Filters
                      </Button>
                    )}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
