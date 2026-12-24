export type Fact = { value: string; unit: string; label: string };
export type Practice = { title: string; desc: string };
export type GalleryImage = { src: string; caption: string };

export type HeroContent = {
  eyebrow: string;
  title: string;
  highlight: string;
  lede: string;
  primaryLabel: string;
  primaryHref: string;
  secondaryLabel: string;
  secondaryHref: string;
};

export type AboutContent = {
  eyebrow: string;
  title: string;
  lede: string;
  paragraphs: string[];
  facts: Fact[];
  practices: Practice[];
  gallery: GalleryImage[];
};

export type OrgGroup = {
  name: string;
  role: string;
  tagline: string;
  description: string;
  duties: { title: string; desc: string }[];
  image: string;
};

export type OrganizationContent = {
  eyebrow: string;
  title: string;
  lede: string;
  groups: OrgGroup[];
};

export type LayoutPoint = { id: string; label: string; note: string; x: number; y: number };

export type LayoutRouteKind = "jalan" | "jalur" | "sungai";

export type LayoutRoute = {
  id: string;
  name: string;
  note: string;
  kind: LayoutRouteKind;
  points: { x: number; y: number }[];
};

export type LayoutLegendKind = "titik" | "jalur" | "kawasan";

export type LayoutLegendItem = { id: string; label: string; kind: LayoutLegendKind };

export type LayoutPolygon = { id: string; name: string; note: string; points: { x: number; y: number }[] };

export type MapGalleryItem = { id: string; title: string; category: string; description: string; image: string };

export type Destination = {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  summary: string;
  content: string;
  duration: string;
  bestTime: string;
  access: string;
  facilities: string[];
  tips: string[];
  images: GalleryImage[];
  gmapsUrl: string;
  mapImage: string;
  mapPoints: LayoutPoint[];
  mapRoutes: LayoutRoute[];
  mapPolygons: LayoutPolygon[];
  mapLegend: LayoutLegendItem[];
};

export type TourismContent = {
  eyebrow: string;
  title: string;
  lede: string;
  categories: { id: string; label: string }[];
  destinations: Destination[];
};

export type Award = { year: string; title: string; issuer: string; desc: string };
export type VisitorStat = { label: string; value: string; unit: string };
export type Faq = { q: string; a: string };
export type OtherInfo = { title: string; desc: string; meta: string };

export type InformationContent = {
  eyebrow: string;
  title: string;
  lede: string;
  awards: Award[];
  visitorStats: VisitorStat[];
  visitorNote: string;
  faq: Faq[];
  other: OtherInfo[];
};

export type NewsItem = {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  body: string[];
  content: string;
  cover: string;
  gallery: string[];
  author: string;
  featured: boolean;
};

export type NewsContent = {
  eyebrow: string;
  title: string;
  lede: string;
  categories: string[];
  items: NewsItem[];
};

export type Channel = { label: string; value: string; href: string };

export type ContactContent = {
  eyebrow: string;
  title: string;
  lede: string;
  address: string;
  hours: string;
  channels: Channel[];
};

export type Message = {
  id: string;
  name: string;
  contact: string;
  body: string;
  createdAt: string;
};

export type Database = {
  hero: HeroContent;
  about: AboutContent;
  organization: OrganizationContent;
  tourism: TourismContent;
  information: InformationContent;
  news: NewsContent;
  contact: ContactContent;
  mapGallery: MapGalleryItem[];
  messages: Message[];
};

export type SectionKey = "hero" | "about" | "organization" | "tourism" | "information" | "news" | "contact" | "messages";
