import type { Listing, MockUser, WeeklyHours } from "./types";

const RESTAURANT_HOURS: WeeklyHours = {
  monday: { open: "12:00", close: "22:30", closed: false },
  tuesday: { open: "12:00", close: "22:30", closed: false },
  wednesday: { open: "12:00", close: "22:30", closed: false },
  thursday: { open: "12:00", close: "22:30", closed: false },
  friday: { open: "12:00", close: "23:00", closed: false },
  saturday: { open: "11:00", close: "23:00", closed: false },
  sunday: { open: "11:00", close: "21:00", closed: false },
};

const HOTEL_HOURS: WeeklyHours = {
  monday: { open: "00:00", close: "23:59", closed: false },
  tuesday: { open: "00:00", close: "23:59", closed: false },
  wednesday: { open: "00:00", close: "23:59", closed: false },
  thursday: { open: "00:00", close: "23:59", closed: false },
  friday: { open: "00:00", close: "23:59", closed: false },
  saturday: { open: "00:00", close: "23:59", closed: false },
  sunday: { open: "00:00", close: "23:59", closed: false },
};

const ACTIVITY_HOURS: WeeklyHours = {
  monday: { open: "10:00", close: "19:00", closed: false },
  tuesday: { open: "10:00", close: "19:00", closed: false },
  wednesday: { open: "10:00", close: "19:00", closed: false },
  thursday: { open: "10:00", close: "19:00", closed: false },
  friday: { open: "10:00", close: "20:00", closed: false },
  saturday: { open: "09:00", close: "21:00", closed: false },
  sunday: { open: "10:00", close: "18:00", closed: false },
};

function img(seed: string) {
  return `https://picsum.photos/seed/${seed}/900/700`;
}

function photos(base: string) {
  return [
    { id: `${base}-1`, url: img(`${base}a`), alt: "Photo 1", isOfficial: true },
    { id: `${base}-2`, url: img(`${base}b`), alt: "Photo 2", isOfficial: true },
    { id: `${base}-3`, url: img(`${base}c`), alt: "Photo 3", isOfficial: true },
    { id: `${base}-4`, url: img(`${base}d`), alt: "Photo 4", isOfficial: false, authorName: "Fatou N." },
    { id: `${base}-5`, url: img(`${base}e`), alt: "Photo 5", isOfficial: false, authorName: "Mamadou D." },
  ];
}

const HELPFUL = [12, 7, 24, 3, 18, 31, 9, 15, 27, 5, 22, 8];

function reviews(entries: { name: string; rating: number; text: string; month: string }[]) {
  return entries.map((e, i) => ({
    id: `rev-${i}`,
    authorName: e.name,
    rating: e.rating,
    date: `2025-${e.month}-${String((i % 25) + 1).padStart(2, "0")}`,
    text: e.text,
    helpful: HELPFUL[i % HELPFUL.length],
  }));
}

export const listings: Listing[] = [
  // ── RESTAURANTS ──────────────────────────────────────────────
  {
    id: "r1",
    slug: "le-djembe",
    name: "Le Djembé",
    category: "restaurants",
    tags: ["Sénégalais", "Terrasse", "Poisson"],
    description:
      "Une expérience culinaire authentique au cœur de Dakar. Les saveurs de la cuisine sénégalaise traditionnelle dans un cadre chaleureux et décoré avec goût — tissus wax, lumières dorées, musique douce.",
    area: "Plateau",
    address: "12 Rue Félix Faure, Plateau, Dakar",
    coordinates: { lat: 14.6937, lng: -17.4441 },
    priceLevel: 2,
    rating: 4.7,
    reviewCount: 142,
    hours: RESTAURANT_HOURS,
    contact: { phone: "+221 77 123 4567", whatsapp: "+221 77 123 4567", website: "https://ledjembe.sn" },
    social: { instagram: "@ledjembe_dakar", facebook: "LedjembeDakar", snapchat: "ledjembe.dakar" },
    photos: photos("djembe"),
    avgMealPrice: 4200,
    featured: true,
    reviews: reviews([
      { name: "Aminata S.", rating: 5, text: "Le thiéboudienne est absolument délicieux. La meilleure table du Plateau!", month: "03" },
      { name: "Pierre L.", rating: 5, text: "Ambiance incroyable, service attentif et nourriture authentique. Un must!", month: "02" },
      { name: "Marième D.", rating: 4, text: "Je reviens chaque semaine. La terrasse en soirée est magique.", month: "01" },
      { name: "Thomas B.", rating: 4, text: "Excellent rapport qualité-prix pour une cuisine de cette qualité.", month: "04" },
      { name: "Rokhaya F.", rating: 5, text: "Les desserts maison sont à tomber. Je recommande vivement.", month: "05" },
    ]),
    menu: [
      {
        id: "m1",
        name: "Plats Principaux",
        items: [
          { id: "i1", name: "Thiéboudienne", description: "Riz au poisson, légumes de saison", price: 4500, tags: ["Spécialité"] },
          { id: "i2", name: "Yassa Poulet", description: "Poulet mariné aux oignons et citron", price: 3800, available: false },
          { id: "i3", name: "Mafé Agneau", description: "Ragout d'agneau à la sauce d'arachide", price: 4200, tags: ["Favori"] },
          { id: "i4", name: "Caldou", description: "Poisson frais au riz blanc et légumes", price: 4000 },
        ],
      },
      {
        id: "m2",
        name: "Entrées",
        items: [
          { id: "i5", name: "Salade Dakaroise", description: "Avocat, mangue, crevettes", price: 2200 },
          { id: "i6", name: "Accra de haricots", description: "Beignets de haricots noirs", price: 1500 },
        ],
      },
      {
        id: "m3",
        name: "Boissons",
        items: [
          { id: "i7", name: "Bissap frais", description: "Jus d'hibiscus maison", price: 800 },
          { id: "i8", name: "Gingembre citron", price: 800 },
          { id: "i9", name: "Eau minérale", price: 500 },
        ],
      },
    ],
  },
  {
    id: "r2",
    slug: "chez-fatoumata",
    name: "Chez Fatoumata",
    category: "restaurants",
    tags: ["Africain", "Street Food", "Généreux"],
    description:
      "Le meilleur restaurant de cuisine de rue dakaroise. Des plats simples, généreux et savoureux préparés avec amour depuis 1998. L'adresse que tout Dakarois connaît.",
    area: "Médina",
    address: "45 Avenue Blaise Diagne, Médina, Dakar",
    coordinates: { lat: 14.6976, lng: -17.4530 },
    priceLevel: 1,
    rating: 4.5,
    reviewCount: 289,
    hours: { ...RESTAURANT_HOURS, monday: { open: "07:00", close: "20:00", closed: false } },
    contact: { phone: "+221 78 234 5678", whatsapp: "+221 78 234 5678" },
    social: { instagram: "@chezfatoumata", facebook: "ChezFatoumata", snapchat: "chezfatoumata" },
    photos: photos("fatoumata"),
    avgMealPrice: 2200,
    reviews: reviews([
      { name: "Ibrahima K.", rating: 5, text: "Incontournable de la Médina. Le thiébou yapp est exceptionnel.", month: "02" },
      { name: "Sophie M.", rating: 4, text: "Portions généreuses, prix abordables. Idéal pour le déjeuner.", month: "03" },
      { name: "Oumar B.", rating: 5, text: "Fatoumata cuisine comme ma grand-mère. Authenticité garantie!", month: "01" },
      { name: "Ndeye T.", rating: 4, text: "La queue peut être longue mais ça vaut chaque minute d'attente.", month: "04" },
      { name: "Jean-Pierre A.", rating: 5, text: "Découvert par hasard, devenu ma cantine. Meilleur yassa de Dakar.", month: "05" },
    ]),
    menu: [
      {
        id: "m1",
        name: "Plats du jour",
        items: [
          { id: "i1", name: "Thiébou Yapp", description: "Riz à la viande", price: 2500 },
          { id: "i2", name: "Yassa Poisson", description: "Poisson aux oignons", price: 2200 },
          { id: "i3", name: "Mafé", description: "Sauce arachide bœuf", price: 2000 },
        ],
      },
      {
        id: "m2",
        name: "Boissons",
        items: [
          { id: "i4", name: "Bissap", price: 500 },
          { id: "i5", name: "Bouye", description: "Jus de pain de singe", price: 500 },
        ],
      },
    ],
  },
  {
    id: "r3",
    slug: "ocean-bleu",
    name: "Océan Bleu",
    category: "restaurants",
    tags: ["Fruits de mer", "Vue mer", "Romantique"],
    description:
      "Un restaurant de fruits de mer haut de gamme avec une vue imprenable sur l'Atlantique. Les tables face à l'océan sont réservées mois à l'avance — l'adresse pour les grandes occasions.",
    area: "Almadies",
    address: "Route des Almadies, Dakar",
    coordinates: { lat: 14.7469, lng: -17.5228 },
    priceLevel: 4,
    rating: 4.8,
    reviewCount: 98,
    hours: { ...RESTAURANT_HOURS, monday: { open: "12:00", close: "22:30", closed: true } },
    contact: { phone: "+221 33 820 1234", whatsapp: "+221 33 820 1234", website: "https://oceanbleu.sn", email: "resa@oceanbleu.sn" },
    social: { instagram: "@oceanbleu_dakar", facebook: "OceanBleuDakar", snapchat: "oceanbleu.dk" },
    photos: photos("ocean"),
    avgMealPrice: 18000,
    featured: true,
    reviews: reviews([
      { name: "Caroline V.", rating: 5, text: "Le meilleur homard de Dakar, sans hésitation. Vue à couper le souffle.", month: "04" },
      { name: "Moussa D.", rating: 5, text: "Parfait pour notre anniversaire. Service impeccable et cuisine raffinée.", month: "03" },
      { name: "Emma R.", rating: 5, text: "Les fruits de mer sont d'une fraîcheur absolue. On sent la mer!", month: "02" },
      { name: "Saliou B.", rating: 4, text: "Un peu cher mais l'expérience le vaut largement. Magnifique cadre.", month: "01" },
      { name: "Chiara G.", rating: 5, text: "Coucher de soleil depuis la terrasse... inoubliable. On reviendra!", month: "05" },
    ]),
    menu: [
      {
        id: "m1",
        name: "Fruits de Mer",
        items: [
          { id: "i1", name: "Plateau Royal", description: "Homard, crevettes, huîtres, langoustines", price: 28000, tags: ["Signature"] },
          { id: "i2", name: "Crevettes grillées", description: "Gambas au beurre d'ail et herbes", price: 12000 },
          { id: "i3", name: "Huîtres de Casamance", description: "6 pièces, mignonette", price: 6500 },
          { id: "i4", name: "Homard Thermidor", price: 22000, tags: ["Bestseller"], available: false },
        ],
      },
      {
        id: "m2",
        name: "Poissons",
        items: [
          { id: "i5", name: "Thiof au four", description: "Thiof entier aux herbes, légumes de saison", price: 15000 },
          { id: "i6", name: "Sole meunière", price: 11000 },
        ],
      },
      {
        id: "m3",
        name: "Vins & Cocktails",
        items: [
          { id: "i7", name: "Cocktail maison", description: "Rhum, bissap, citron vert", price: 4500 },
          { id: "i8", name: "Verre de vin blanc", price: 3500 },
        ],
      },
    ],
  },
  {
    id: "r4",
    slug: "la-galerie",
    name: "La Galerie",
    category: "restaurants",
    tags: ["Fusion", "Contemporain", "Design"],
    description:
      "Une cuisine fusion afro-méditerranéenne dans un espace galerie d'art contemporain. Chaque plat est une œuvre — les ingrédients locaux réinterprétés avec une finesse européenne.",
    area: "Fann-Point-E",
    address: "Rue du Docteur Roux, Fann, Dakar",
    coordinates: { lat: 14.7092, lng: -17.4718 },
    priceLevel: 3,
    rating: 4.6,
    reviewCount: 73,
    hours: { ...RESTAURANT_HOURS, monday: { open: "12:00", close: "22:30", closed: true } },
    contact: { phone: "+221 77 456 7890", whatsapp: "+221 77 456 7890", email: "contact@lagalerie.sn" },
    social: { instagram: "@lagalerie_dakar", facebook: "LaGalerieDakar", snapchat: "lagalerie.dk" },
    photos: photos("galerie"),
    avgMealPrice: 14000,
    featured: true,
    isNew: true,
    reviews: reviews([
      { name: "Aïcha B.", rating: 5, text: "Le cadre est époustouflant. La cuisine suit — inventive et délicieuse.", month: "05" },
      { name: "Luc F.", rating: 4, text: "Dîner mémorable. Le thiof en croûte d'épices est exceptionnel.", month: "04" },
      { name: "Khadija M.", rating: 5, text: "L'alliance de l'art et de la gastronomie. Dakar avait besoin de ça.", month: "03" },
    ]),
    menu: [
      {
        id: "m1",
        name: "Entrées",
        items: [
          { id: "i1", name: "Tartare de thon", description: "Thon frais, mangue, gingembre", price: 4500 },
          { id: "i2", name: "Velouté de bissap", description: "Crème d'hibiscus, crevettes grillées", price: 3800, tags: ["Signature"] },
        ],
      },
      {
        id: "m2",
        name: "Plats",
        items: [
          { id: "i3", name: "Thiof en croûte", description: "Poisson en croûte d'épices sahariennes, quinoa sénégalais", price: 16000, tags: ["Chef"] },
          { id: "i4", name: "Agneau de Casamance", description: "Confiture d'oignons, purée de patate douce", price: 18000 },
          { id: "i5", name: "Risotto au yassa", description: "Riz crémeux, poulet yassa, citronelle", price: 12000 },
        ],
      },
    ],
  },

  // ── HOTELS ───────────────────────────────────────────────────
  {
    id: "h1",
    slug: "hotel-teranga",
    name: "Hôtel Teranga",
    category: "hotels",
    tags: ["Luxe", "Piscine", "Centre-ville"],
    description:
      "L'hôtel de référence de Dakar depuis 50 ans. Rénové avec soin en 2023, il allie la chaleur de l'hospitalité sénégalaise à un confort contemporain. Vue imprenable sur la Place de l'Indépendance.",
    area: "Plateau",
    address: "Place de l'Indépendance, Plateau, Dakar",
    coordinates: { lat: 14.6929, lng: -17.4456 },
    priceLevel: 4,
    rating: 4.6,
    reviewCount: 312,
    hours: HOTEL_HOURS,
    contact: { phone: "+221 33 839 9000", whatsapp: "+221 33 839 9000", email: "reservations@hotelteranga.sn", website: "https://hotelteranga.sn" },
    social: { instagram: "@hotelteranga", facebook: "HotelTeranga", snapchat: "hotelteranga" },
    photos: photos("hotel1"),
    featured: true,
    amenities: ["Piscine", "Spa", "Restaurant", "Bar", "Wi-Fi", "Parking", "Navette aéroport"],
    reviews: reviews([
      { name: "David M.", rating: 5, text: "Vue magnifique sur la Place de l'Indépendance. Personnel aux petits soins.", month: "03" },
      { name: "Fatimata B.", rating: 5, text: "Le spa est une merveille. Massages traditionnels inoubliables.", month: "02" },
      { name: "Laurent C.", rating: 4, text: "Chambre spacieuse et bien équipée. Petit-déjeuner buffet excellent.", month: "04" },
      { name: "Seydou K.", rating: 5, text: "L'accueil chaleureux dès l'arrivée. On se sent vraiment chez soi.", month: "01" },
    ]),
    roomTypes: [
      { id: "rt1", name: "Chambre Standard", description: "Vue jardin, lit double", pricePerNight: 85000, capacity: 2, amenities: ["Wi-Fi", "Clim", "TV"], photo: img("room1") },
      { id: "rt2", name: "Chambre Supérieure", description: "Vue mer, lit king", pricePerNight: 120000, capacity: 2, amenities: ["Wi-Fi", "Clim", "TV", "Minibar"], photo: img("room2") },
      { id: "rt3", name: "Suite Junior", description: "Salon séparé, terrasse privée", pricePerNight: 185000, capacity: 3, amenities: ["Wi-Fi", "Clim", "TV", "Minibar", "Baignoire"], photo: img("room3") },
      { id: "rt4", name: "Suite Présidentielle", description: "Vue panoramique 180° sur l'Atlantique", pricePerNight: 350000, capacity: 4, amenities: ["Wi-Fi", "Clim", "TV", "Minibar", "Baignoire", "Butler"], photo: img("room4") },
    ],
  },
  {
    id: "h2",
    slug: "radisson-blu-dakar",
    name: "Radisson Blu Dakar",
    category: "hotels",
    tags: ["Business", "Plage", "Almadies"],
    description:
      "Hôtel international en bord de mer aux Almadies. Accès direct à la plage, piscine à débordement, et chambres lumineuses avec vue sur l'Atlantique. L'adresse incontournable des voyageurs d'affaires.",
    area: "Almadies",
    address: "Route de la Corniche Ouest, Almadies, Dakar",
    coordinates: { lat: 14.7398, lng: -17.5163 },
    priceLevel: 4,
    rating: 4.5,
    reviewCount: 204,
    hours: HOTEL_HOURS,
    contact: { phone: "+221 33 869 3900", whatsapp: "+221 33 869 3900", email: "info@radissonblu-dakar.com", website: "https://radissonblu.com" },
    social: { instagram: "@radissonbludakar", facebook: "RadissonBluDakar", snapchat: "radissonblu.dk" },
    photos: photos("hotel2"),
    featured: true,
    amenities: ["Piscine", "Plage privée", "Spa", "Restaurant", "Bar", "Salle de conférence", "Wi-Fi", "Parking"],
    reviews: reviews([
      { name: "Sandra O.", rating: 5, text: "Plage privée incroyable. Les enfants ont adoré. Personnel très professionnel.", month: "04" },
      { name: "Kofi A.", rating: 4, text: "Parfait pour notre séminaire. Les salles de conférence sont bien équipées.", month: "03" },
      { name: "Brigitte M.", rating: 5, text: "Vue sur l'océan depuis la chambre. On se réveille au paradis.", month: "02" },
    ]),
    roomTypes: [
      { id: "rt1", name: "Superior Room", description: "Vue jardin ou piscine", pricePerNight: 95000, capacity: 2, amenities: ["Wi-Fi", "Clim", "TV"], photo: img("room5") },
      { id: "rt2", name: "Ocean View Room", description: "Vue mer garantie", pricePerNight: 140000, capacity: 2, amenities: ["Wi-Fi", "Clim", "TV", "Minibar"], photo: img("room6") },
      { id: "rt3", name: "Junior Suite", description: "Espace salon, terrasse vue mer", pricePerNight: 210000, capacity: 3, amenities: ["Wi-Fi", "Clim", "TV", "Minibar", "Baignoire"], photo: img("room7") },
    ],
  },
  {
    id: "h3",
    slug: "villa-des-collines",
    name: "Villa des Collines",
    category: "hotels",
    tags: ["Boutique", "Intime", "Jardins"],
    description:
      "Une villa-boutique intimiste de huit suites seulement. Dans les hauteurs d'Ouakam, entourée de jardins tropicaux. Le choix de ceux qui cherchent l'authenticité et la tranquillité plutôt que l'anonymat des grands hôtels.",
    area: "Ouakam",
    address: "Cité des Fonctionnaires, Ouakam, Dakar",
    coordinates: { lat: 14.7262, lng: -17.4897 },
    priceLevel: 3,
    rating: 4.9,
    reviewCount: 57,
    hours: HOTEL_HOURS,
    contact: { phone: "+221 76 876 5432", whatsapp: "+221 76 876 5432", email: "contact@villadescollines.sn" },
    social: { instagram: "@villacollines_dakar", facebook: "VillaDesCollines", snapchat: "villacollines" },
    photos: photos("hotel3"),
    isNew: true,
    amenities: ["Piscine", "Petit-déjeuner inclus", "Wi-Fi", "Terrasse", "Jardin tropical"],
    reviews: reviews([
      { name: "Alice P.", rating: 5, text: "Le lieu parfait pour se ressourcer. Calme absolu et attention aux détails.", month: "05" },
      { name: "Youssouf T.", rating: 5, text: "La piscine au coucher du soleil... Incroyable. On ne voulait plus partir.", month: "04" },
      { name: "Hélène M.", rating: 5, text: "Propriétaires adorables, cuisine du petit-déjeuner maison. Une pépite.", month: "03" },
    ]),
    roomTypes: [
      { id: "rt1", name: "Suite Jardin", description: "Vue jardin tropical, terrasse privée", pricePerNight: 75000, capacity: 2, amenities: ["Wi-Fi", "Clim", "Terrasse privée"], photo: img("room8") },
      { id: "rt2", name: "Suite Piscine", description: "Accès direct à la piscine, vue dégagée", pricePerNight: 110000, capacity: 2, amenities: ["Wi-Fi", "Clim", "Terrasse privée", "Baignoire"], photo: img("room9") },
    ],
  },

  // ── ACTIVITIES ────────────────────────────────────────────────
  {
    id: "a1",
    slug: "atelier-poterie-dakar",
    name: "Atelier Poterie Dakar",
    category: "activities",
    tags: ["Artisanat", "Poterie", "Créatif"],
    description:
      "Apprenez l'art de la poterie dans un atelier lumineux au cœur de Dakar. Cours pour tous niveaux animés par la céramiste Amina Diallo — une heure pour déconnecter et créer quelque chose de vos mains.",
    area: "Fann-Point-E",
    address: "Rue du Dr Roux, Fann, Dakar",
    coordinates: { lat: 14.7092, lng: -17.4718 },
    priceLevel: 2,
    rating: 4.9,
    reviewCount: 64,
    hours: { ...ACTIVITY_HOURS, monday: { open: "10:00", close: "19:00", closed: true } },
    contact: { phone: "+221 77 789 0123", whatsapp: "+221 77 789 0123", email: "hello@atelierpoteriedakar.sn" },
    social: { instagram: "@atelier_poterie_dakar", facebook: "AtelierPoterieDakar", snapchat: "poterie.dakar" },
    photos: photos("pottery"),
    featured: true,
    activityType: "Atelier créatif",
    activitySchedule: [
      { date: "2026-07-05", time: "10:00", duration: "2h", spots: 8 },
      { date: "2026-07-05", time: "15:00", duration: "2h", spots: 5 },
      { date: "2026-07-12", time: "10:00", duration: "2h", spots: 8 },
      { date: "2026-07-12", time: "15:00", duration: "2h", spots: 2 },
    ],
    reviews: reviews([
      { name: "Madeleine F.", rating: 5, text: "Expérience magnifique! Amina est passionnée et pédagogue. Je repars avec ma première pièce!", month: "04" },
      { name: "Ibou S.", rating: 5, text: "Un vrai moment de zen. On déconnecte complètement, c'est parfait.", month: "03" },
      { name: "Léa C.", rating: 5, text: "Idéal pour les débutants. On repart avec sa création en main!", month: "02" },
      { name: "Baye D.", rating: 5, text: "Mon activité préférée du week-end. L'ambiance de l'atelier est inimitable.", month: "05" },
    ]),
  },
  {
    id: "a2",
    slug: "cine-plein-air-teranga",
    name: "Ciné Plein Air Teranga",
    category: "activities",
    tags: ["Cinéma", "Soirée", "Plein air"],
    description:
      "Des soirées cinéma sous les étoiles de Dakar. Films africains et internationaux, pop-corn au bissap, et discussions post-projection avec les réalisateurs. Un rituel dakarois depuis 2019.",
    area: "Sacré-Cœur",
    address: "Espace Culturel, Sacré-Cœur III, Dakar",
    coordinates: { lat: 14.7210, lng: -17.4762 },
    priceLevel: 1,
    rating: 4.6,
    reviewCount: 112,
    hours: {
      monday: { open: "20:00", close: "23:59", closed: true },
      tuesday: { open: "20:00", close: "23:59", closed: true },
      wednesday: { open: "20:00", close: "23:59", closed: false },
      thursday: { open: "20:00", close: "23:59", closed: false },
      friday: { open: "20:00", close: "23:59", closed: false },
      saturday: { open: "20:00", close: "23:59", closed: false },
      sunday: { open: "20:00", close: "23:59", closed: false },
    },
    contact: { phone: "+221 76 234 5678", whatsapp: "+221 76 234 5678", email: "cine@teranga-events.sn" },
    social: { instagram: "@cineteranga", facebook: "CinéTerangaDakar", snapchat: "cineteranga" },
    photos: photos("cinema"),
    isNew: true,
    activityType: "Cinéma & Culture",
    activitySchedule: [
      { date: "2026-07-04", time: "20:30", duration: "2h30", spots: 120 },
      { date: "2026-07-05", time: "20:30", duration: "2h15", spots: 80 },
      { date: "2026-07-11", time: "20:30", duration: "3h", spots: 120 },
    ],
    reviews: reviews([
      { name: "Sandra M.", rating: 5, text: "Magie totale. Regarder un film sous les étoiles dakaroises, ça n'a pas de prix.", month: "05" },
      { name: "Papa D.", rating: 4, text: "Excellente sélection de films africains. La programmation est pointue.", month: "04" },
      { name: "Amina T.", rating: 5, text: "Le pop-corn au bissap est une trouvaille! À faire absolument.", month: "03" },
    ]),
  },
  {
    id: "a3",
    slug: "surf-school-ngor",
    name: "Surf School Ngor",
    category: "activities",
    tags: ["Surf", "Océan", "Sport"],
    description:
      "Cours de surf sur les vagues mythiques de l'île de Ngor, à quelques encablures de Dakar. Instructeurs certifiés ISA, planches fournies, petits groupes. L'école où les Dakarois apprennent à surfer depuis 2012.",
    area: "Ngor",
    address: "Plage de Ngor, Dakar",
    coordinates: { lat: 14.7480, lng: -17.5204 },
    priceLevel: 2,
    rating: 4.7,
    reviewCount: 138,
    hours: {
      monday: { open: "07:00", close: "18:00", closed: false },
      tuesday: { open: "07:00", close: "18:00", closed: false },
      wednesday: { open: "07:00", close: "18:00", closed: false },
      thursday: { open: "07:00", close: "18:00", closed: false },
      friday: { open: "07:00", close: "18:00", closed: false },
      saturday: { open: "06:30", close: "19:00", closed: false },
      sunday: { open: "06:30", close: "19:00", closed: false },
    },
    contact: { phone: "+221 77 345 6789", whatsapp: "+221 77 345 6789" },
    social: { instagram: "@surfschooldakar", tiktok: "@surfngor", facebook: "SurfSchoolNgor", snapchat: "surfngor" },
    photos: photos("surf"),
    featured: true,
    activityType: "Sport nautique",
    activitySchedule: [
      { time: "07:00", duration: "2h", spots: 6 },
      { time: "09:00", duration: "2h", spots: 6 },
      { time: "14:00", duration: "2h", spots: 6 },
      { time: "16:00", duration: "2h", spots: 4 },
    ],
    reviews: reviews([
      { name: "Hugo L.", rating: 5, text: "Instructeurs patients et super pédagogues. J'ai surfé ma première vague!", month: "05" },
      { name: "Coumba T.", rating: 5, text: "Les vagues de Ngor sont parfaites pour apprendre. Cadre exceptionnel.", month: "04" },
      { name: "Axel M.", rating: 5, text: "Séance du matin au lever du soleil... Moment magique. Je reviendrai.", month: "03" },
      { name: "Penda D.", rating: 4, text: "Location de planches top qualité. Prix raisonnables pour Dakar.", month: "02" },
    ]),
  },
];

export const mockUser: MockUser = {
  id: "u1",
  name: "Seydina Diallo",
  avatar: "https://picsum.photos/seed/avatar1/100/100",
  savedListings: ["r1", "h1", "a1", "r3"],
};

export function getListingBySlug(slug: string): Listing | undefined {
  return listings.find((l) => l.slug === slug);
}

export function getListingsByCategory(category: string): Listing[] {
  return listings.filter((l) => l.category === category);
}

export function getFeaturedListings(): Listing[] {
  return listings.filter((l) => l.featured);
}

export function getNewListings(): Listing[] {
  return listings.filter((l) => l.isNew);
}

export function searchListings(query: string): Listing[] {
  const q = query.toLowerCase();
  return listings.filter(
    (l) =>
      l.name.toLowerCase().includes(q) ||
      l.description.toLowerCase().includes(q) ||
      l.tags.some((t) => t.toLowerCase().includes(q)) ||
      l.area.toLowerCase().includes(q)
  );
}
