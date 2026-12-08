export type Grader = 'PSA' | 'BGS' | 'CGC' | 'RAW';

export type ArchiveCategory =
  | 'All Lots'
  | 'Grail Slabs'
  | 'Vintage WOTC'
  | 'Modern Alt-Arts'
  | 'Japanese Exclusives'
  | 'Sealed Boxes';

export type ElementType =
  | 'Fire'
  | 'Water'
  | 'Grass'
  | 'Lightning'
  | 'Psychic'
  | 'Darkness'
  | 'Dragon'
  | 'Colorless';

export interface Subgrades {
  centering: number;
  corners: number;
  edges: number;
  surface: number;
}

export interface PokemonLot {
  id: string;
  lotCode: string;
  name: string;
  variant: string;
  setName: string;
  setCode: string;
  cardNumber: string;
  year: number;
  era: 'Vintage (1996–2003)' | 'Mid-Era (2004–2016)' | 'Modern (2019–Present)';
  language: 'English' | 'Japanese';
  categories: Exclude<ArchiveCategory, 'All Lots'>[];
  grader: Grader;
  gradeText: string;
  gradeScore?: number;
  certNumber?: string;
  subgrades?: Subgrades;
  popTotal?: number;
  popHigher?: number;
  price: number;
  marketAvg: number;
  change30d: number; // percentage e.g. +6.4
  priceHistory: number[]; // 7 monthly data points
  image: string;
  element: ElementType;
  hp?: number;
  rarity: string;
  illustrator: string;
  curatorNote: string;
  provenancePoints: string[];
  isUniqueSlab: boolean;
  stock: number;
  spotlight?: boolean;
  tag?: string;
}

export interface BagItem {
  lot: PokemonLot;
  quantity: number;
}

export interface TradeInEntry {
  id: string;
  cardName: string;
  grade: string;
  estimatedValue: number;
}
