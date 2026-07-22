export type SkinCategory =
  | 'gothic'
  | 'anime'
  | 'minimal'
  | 'sci-fi'
  | 'dark'
  | 'abstract'
  | 'nature'
  | 'pop-culture';

export interface Category {
  key: SkinCategory;
  icon: string;
}

export const categories: Category[] = [
  { key: 'gothic', icon: 'Skull' },
  { key: 'anime', icon: 'Sparkles' },
  { key: 'minimal', icon: 'Minus' },
  { key: 'sci-fi', icon: 'Rocket' },
  { key: 'dark', icon: 'Moon' },
  { key: 'abstract', icon: 'Shapes' },
  { key: 'nature', icon: 'Leaf' },
  { key: 'pop-culture', icon: 'Star' },
];
