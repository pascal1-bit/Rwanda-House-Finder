import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { PlusCircle, MapPin } from "lucide-react";
import { useCreateProperty, getListPropertiesQueryKey, getGetFeaturedPropertiesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useLanguage } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const RWANDA_DISTRICTS = [
  "Gasabo", "Kicukiro", "Nyarugenge", "Bugesera", "Gatsibo", "Kayonza",
  "Kirehe", "Ngoma", "Nyagatare", "Rwamagana", "Burera", "Gakenke",
  "Gicumbi", "Musanze", "Rulindo", "Gisagara", "Huye", "Kamonyi",
  "Muhanga", "Nyamagabe", "Nyanza", "Nyaruguru", "Ruhango", "Karongi",
  "Ngororero", "Nyabihu", "Rubavu", "Rutsiro", "Rusizi",
];

const CATEGORIES = ["Apartment", "House", "Studio", "Office"] as const;

const postSchema = z.object({
  titleEn: z.string().min(3, "Title must be at least 3 characters"),
  titleKn: z.string().min(3, "Kinyarwanda title required"),
  titleFr: z.string().min(3, "French title required"),
  descriptionEn: z.string().optional(),
  descriptionKn: z.string().optional(),
  descriptionFr: z.string().optional(),
  priceRwf: z.coerce.number().min(10000, "Minimum price is 10,000 RWF"),
  district: z.string().min(1, "Select a district"),
  sector: z.string().min(1, "Sector is required"),
  category: z.enum(CATEGORIES),
  rooms: z.coerce.number().min(1).max(20),
  isFurnished: z.boolean(),
  latitude: z.coerce.number().optional().or(z.literal("")),
  longitude: z.coerce.number().optional().or(z.literal("")),
  whatsappNumber: z.string().min(10, "Enter a valid WhatsApp number"),
  imageUrl: z.string().url("Enter a valid URL").optional().or(z.literal("")),
});

type PostFormValues = z.infer<typeof postSchema>;

export default function PostListingPage() {
  const [, setLocation] = useLocation();
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createProperty = useCreateProperty();

  const form = useForm<PostFormValues>({
    resolver: zodResolver(postSchema),
    defaultValues: {
      titleEn: "",
      titleKn: "",
      titleFr: "",
      descriptionEn: "",
      descriptionKn: "",
      descriptionFr: "",
      priceRwf: 200000,
      district: "",
      sector: "",
      category: "Apartment",
      rooms: 2,
      isFurnished: false,
      latitude: "",
      longitude: "",
      whatsappNumber: "",
      imageUrl: "",
    },
  });

  const onSubmit = (values: PostFormValues) => {
    createProperty.mutate(
      {
        data: {
          titleEn: values.titleEn,
          titleKn: values.titleKn,
          titleFr: values.titleFr,
          descriptionEn: values.descriptionEn || null,
          descriptionKn: values.descriptionKn || null,
          descriptionFr: values.descriptionFr || null,
          priceRwf: values.priceRwf,
          district: values.district,
          sector: values.sector,
          category: values.category,
          rooms: values.rooms,
          isFurnished: values.isFurnished,
          latitude: values.latitude ? Number(values.latitude) : null,
          longitude: values.longitude ? Number(values.longitude) : null,
          whatsappNumber: values.whatsappNumber,
          imageUrl: values.imageUrl || null,
        },
      },
      {
        onSuccess: (property) => {
          queryClient.invalidateQueries({ queryKey: getListPropertiesQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetFeaturedPropertiesQueryKey() });
          toast({
            title: language === "kn" ? "Inzu yashyizweho!" : language === "fr" ? "Annonce publiée!" : "Listing published!",
            description: language === "kn" ? "Inzu yawe igaragara ku bakazinyura." : language === "fr" ? "Votre annonce est maintenant visible." : "Your property is now visible to tenants.",
          });
          setLocation(`/properties/${property.id}`);
        },
        onError: () => {
          toast({
            title: "Error",
            description: "Failed to create listing. Please try again.",
            variant: "destructive",
          });
        },
      }
    );
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-3xl">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <PlusCircle size={22} className="text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">{t.post}</h1>
            <p className="text-muted-foreground text-sm">
              {language === "kn" ? "Shyiraho inzu yawe none ubone abakodesha vuba." : language === "fr" ? "Publiez votre annonce et trouvez des locataires directement." : "Post your property and connect directly with tenants."}
            </p>
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {/* Titles */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-5">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">1</span>
                Property Title
              </h2>
              <div className="grid grid-cols-1 gap-4">
                <FormField control={form.control} name="titleEn" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.titleEn}</FormLabel>
                    <FormControl><Input {...field} data-testid="input-title-en" placeholder="e.g. Modern 2-bedroom apartment in Gasabo" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="titleKn" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.titleKn}</FormLabel>
                    <FormControl><Input {...field} data-testid="input-title-kn" placeholder="urugero: Inzu y'uburiri 2 i Gasabo" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="titleFr" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.titleFr}</FormLabel>
                    <FormControl><Input {...field} data-testid="input-title-fr" placeholder="ex: Appartement moderne 2 chambres à Gasabo" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* Descriptions */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-5">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">2</span>
                Description <span className="text-muted-foreground text-xs font-normal">{t.optional}</span>
              </h2>
              <div className="grid grid-cols-1 gap-4">
                <FormField control={form.control} name="descriptionEn" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.descriptionEn}</FormLabel>
                    <FormControl><Textarea {...field} rows={3} data-testid="input-description-en" placeholder="Describe the property in English..." /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="descriptionKn" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.descriptionKn}</FormLabel>
                    <FormControl><Textarea {...field} rows={3} data-testid="input-description-kn" placeholder="Sobanura inzu mu Kinyarwanda..." /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="descriptionFr" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.descriptionFr}</FormLabel>
                    <FormControl><Textarea {...field} rows={3} data-testid="input-description-fr" placeholder="Décrivez la propriété en français..." /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            {/* Location & Details */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-5">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">3</span>
                Location & Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="district" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.district}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-form-district">
                          <SelectValue placeholder="Select district" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {RWANDA_DISTRICTS.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="sector" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.sector}</FormLabel>
                    <FormControl><Input {...field} data-testid="input-form-sector" placeholder="e.g. Kacyiru" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="category" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.category}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CATEGORIES.map((c) => (
                          <SelectItem key={c} value={c}>{c}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />

                <FormField control={form.control} name="rooms" render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t.rooms}</FormLabel>
                    <FormControl><Input {...field} type="number" min={1} max={20} data-testid="input-rooms" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>

              <FormField control={form.control} name="isFurnished" render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between py-2 px-4 rounded-lg bg-muted/50">
                    <FormLabel className="text-sm cursor-pointer">{t.furnished}</FormLabel>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} data-testid="switch-furnished" />
                    </FormControl>
                  </div>
                </FormItem>
              )} />
            </div>

            {/* Pricing & Contact */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-5">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary text-primary-foreground text-xs flex items-center justify-center font-bold">4</span>
                Pricing & Contact
              </h2>

              <FormField control={form.control} name="priceRwf" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.price}</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Input {...field} type="number" step={10000} min={10000} data-testid="input-price" className="pr-16" />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">RWF</span>
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="whatsappNumber" render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.whatsappNumber}</FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-whatsapp" placeholder="e.g. 250788123456" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />

              <FormField control={form.control} name="imageUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel>Image URL <span className="text-muted-foreground text-xs">{t.optional}</span></FormLabel>
                  <FormControl>
                    <Input {...field} data-testid="input-image-url" placeholder="https://example.com/house.jpg" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* Optional coordinates */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-5">
              <h2 className="font-semibold text-foreground flex items-center gap-2">
                <MapPin size={18} className="text-primary" />
                Map Coordinates <span className="text-muted-foreground text-xs font-normal">{t.optional}</span>
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="latitude" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Latitude</FormLabel>
                    <FormControl><Input {...field} type="number" step="any" data-testid="input-latitude" placeholder="-1.9403" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="longitude" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Longitude</FormLabel>
                    <FormControl><Input {...field} type="number" step="any" data-testid="input-longitude" placeholder="30.0588" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={createProperty.isPending}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-base gap-2"
              data-testid="button-submit-listing"
            >
              <PlusCircle size={20} />
              {createProperty.isPending ? t.creating : t.submit}
            </Button>
          </form>
        </Form>
      </motion.div>
    </div>
  );
}
