export type Category = "restaurants" | "hotels" | "activities";

export type PriceLevel = 1 | 2 | 3 | 4;

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface DayHours {
  open: string; // "HH:MM"
  close: string; // "HH:MM"
  closed: boolean;
}

export type WeeklyHours = {
  monday: DayHours;
  tuesday: DayHours;
  wednesday: DayHours;
  thursday: DayHours;
  friday: DayHours;
  saturday: DayHours;
  sunday: DayHours;
};

export interface Contact {
  phone?: string;
  whatsapp?: string;
  email?: string;
  website?: string;
}

export interface SocialLinks {
  instagram?: string;
  tiktok?: string;
  facebook?: string;
  snapchat?: string;
}

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  tags?: string[];
  photo?: string;
  available?: boolean; // undefined = available; false = shown with "Indisponible" tag
}

export interface MenuCategory {
  id: string;
  name: string;
  items: MenuItem[];
}

export interface RoomType {
  id: string;
  name: string;
  description: string;
  pricePerNight: number;
  capacity: number;
  amenities: string[];
  photo?: string;
}

export interface ActivitySchedule {
  date?: string;
  time: string;
  duration: string;
  spots?: number;
}

export interface Review {
  id: string;
  authorName: string;
  authorAvatar?: string;
  rating: number;
  date: string;
  text: string;
  photos?: string[];
  helpful: number;
}

export interface Photo {
  id: string;
  url: string;
  alt: string;
  isOfficial: boolean;
  authorName?: string;
}

export interface Listing {
  id: string;
  slug: string;
  name: string;
  category: Category;
  tags: string[];
  description: string;
  area: string;
  address: string;
  coordinates: Coordinates;
  priceLevel: PriceLevel;
  rating: number;
  reviewCount: number;
  hours: WeeklyHours;
  contact: Contact;
  social: SocialLinks;
  photos: Photo[];
  reviews: Review[];
  // Category-specific
  menu?: MenuCategory[];
  roomTypes?: RoomType[];
  activitySchedule?: ActivitySchedule[];
  activityType?: string;
  amenities?: string[];
  avgMealPrice?: number;   /* avg spend per person in XOF, for restaurants */
  featured?: boolean;
  isNew?: boolean;
}

export interface MockUser {
  id: string;
  name: string;
  avatar?: string;
  savedListings: string[];
}
