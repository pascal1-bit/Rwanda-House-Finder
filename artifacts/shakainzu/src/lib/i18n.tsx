import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "kn" | "fr";

interface Translations {
  welcome: string;
  search: string;
  contact: string;
  post: string;
  browse: string;
  home: string;
  furnished: string;
  unfurnished: string;
  district: string;
  sector: string;
  category: string;
  price: string;
  rooms: string;
  submit: string;
  // Additional translations
  totalListings: string;
  avgPrice: string;
  topDistricts: string;
  featuredProperties: string;
  viewAll: string;
  allDistricts: string;
  allCategories: string;
  minPrice: string;
  maxPrice: string;
  description: string;
  location: string;
  contactLandlord: string;
  titleEn: string;
  titleKn: string;
  titleFr: string;
  descriptionEn: string;
  descriptionKn: string;
  descriptionFr: string;
  whatsappNumber: string;
  optional: string;
  creating: string;
}

const translations: Record<Language, Translations> = {
  en: {
    welcome: "Welcome",
    search: "Search houses...",
    contact: "Contact Landlord",
    post: "Post a Listing",
    browse: "Browse Houses",
    home: "Home",
    furnished: "Furnished",
    unfurnished: "Unfurnished",
    district: "District",
    sector: "Sector",
    category: "Category",
    price: "Price (RWF)",
    rooms: "Rooms",
    submit: "Submit Listing",
    totalListings: "Total Listings",
    avgPrice: "Average Price",
    topDistricts: "Top Districts",
    featuredProperties: "Featured Properties",
    viewAll: "View All Properties",
    allDistricts: "All Districts",
    allCategories: "All Categories",
    minPrice: "Min Price",
    maxPrice: "Max Price",
    description: "Description",
    location: "Location",
    contactLandlord: "Contact Landlord",
    titleEn: "Title (English)",
    titleKn: "Title (Kinyarwanda)",
    titleFr: "Title (French)",
    descriptionEn: "Description (English)",
    descriptionKn: "Description (Kinyarwanda)",
    descriptionFr: "Description (French)",
    whatsappNumber: "WhatsApp Number",
    optional: "(Optional)",
    creating: "Creating...",
  },
  kn: {
    welcome: "Murakaza neza",
    search: "Shaka inzu...",
    contact: "Vugana n'Nyir'inzu",
    post: "Shyiraho Inzu",
    browse: "Reba Inzu",
    home: "Ahabanza",
    furnished: "Ibirimo ibikoresho",
    unfurnished: "Nta bikoresho",
    district: "Akarere",
    sector: "Umurenge",
    category: "Ubwoko",
    price: "Igiciro (RWF)",
    rooms: "Umubare w'ibyumba",
    submit: "Ohereza",
    totalListings: "Inzu zose",
    avgPrice: "Igiciro mwayo",
    topDistricts: "Uturere twiza",
    featuredProperties: "Inzu Zigezweho",
    viewAll: "Reba Inzu Zose",
    allDistricts: "Uturere Twose",
    allCategories: "Ubwoko Bwose",
    minPrice: "Igiciro gito",
    maxPrice: "Igiciro kinini",
    description: "Ibisobanuro",
    location: "Aho iherereye",
    contactLandlord: "Vugana n'Nyir'inzu",
    titleEn: "Izina (Icyongereza)",
    titleKn: "Izina (Ikinyarwanda)",
    titleFr: "Izina (Igifaransa)",
    descriptionEn: "Ibisobanuro (Icyongereza)",
    descriptionKn: "Ibisobanuro (Ikinyarwanda)",
    descriptionFr: "Ibisobanuro (Igifaransa)",
    whatsappNumber: "Nimero ya WhatsApp",
    optional: "(Ntabwo ari itegeko)",
    creating: "Biri gukorwa...",
  },
  fr: {
    welcome: "Bienvenue",
    search: "Chercher des maisons...",
    contact: "Contacter le propriétaire",
    post: "Publier une annonce",
    browse: "Voir les maisons",
    home: "Accueil",
    furnished: "Meublé",
    unfurnished: "Non meublé",
    district: "District",
    sector: "Secteur",
    category: "Catégorie",
    price: "Prix (RWF)",
    rooms: "Chambres",
    submit: "Soumettre",
    totalListings: "Total des annonces",
    avgPrice: "Prix moyen",
    topDistricts: "Meilleurs districts",
    featuredProperties: "Propriétés en vedette",
    viewAll: "Voir toutes les propriétés",
    allDistricts: "Tous les districts",
    allCategories: "Toutes catégories",
    minPrice: "Prix min",
    maxPrice: "Prix max",
    description: "Description",
    location: "Emplacement",
    contactLandlord: "Contacter le propriétaire",
    titleEn: "Titre (Anglais)",
    titleKn: "Titre (Kinyarwanda)",
    titleFr: "Titre (Français)",
    descriptionEn: "Description (Anglais)",
    descriptionKn: "Description (Kinyarwanda)",
    descriptionFr: "Description (Français)",
    whatsappNumber: "Numéro WhatsApp",
    optional: "(Optionnel)",
    creating: "Création...",
  },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
  localize: (obj: any, field: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const savedLang = localStorage.getItem("shakainzu-lang") as Language;
    if (savedLang && ["en", "kn", "fr"].includes(savedLang)) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("shakainzu-lang", lang);
  };

  const localize = (obj: any, field: string) => {
    if (!obj) return "";
    const key = `${field}${language.charAt(0).toUpperCase() + language.slice(1)}`;
    return obj[key] || obj[`${field}En`] || "";
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t: translations[language], localize }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
