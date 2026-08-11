export type ViewMode =
  | "carousel"
  | "focusing"
  | "focus";

export interface GalleryItem {
  text: string;
  kicker: string;
  body: string;
  note: string;
  background: string;
  foreground: string;
  accent: string;
}

export interface Character {
  id: number;
  name: string;
  category: string;
  image: string;
  background: string;
  panel: string;
  ink: string;
  accent: string;
  description: string;
  gallery: GalleryItem[];
}
