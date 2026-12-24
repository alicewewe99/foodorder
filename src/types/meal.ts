export type AnimalTheme = 'candyMario' | 'croc' | 'bear';
export type LineStyle = 'nature' | 'mario' | 'candy';
export type MealCategoryKey = 'mealStd' | 'meal116' | 'mealDem' | 'mealTrial';
export type MealDietKey = 'regular' | 'minced' | 'semiLiquid' | 'veg';

export interface MealBreakdown {
  regular: number;
  minced: number;
  semiLiquid: number;
  veg: number;
}

export type MealDetailsMap = Record<MealCategoryKey, MealBreakdown>;

export const MEAL_DIET_ITEMS: Array<{key: MealDietKey; label: string}> = [
  {key: 'regular', label: '普伙'},
  {key: 'minced', label: '細碎'},
  {key: 'semiLiquid', label: '半流'},
  {key: 'veg', label: '素食'},
];

export const MEAL_CATEGORIES: Array<{
  key: MealCategoryKey;
  label: string;
  shortLabel: string;
  emoji: string;
  dietKeys: MealDietKey[];
}> = [
  {
    key: 'mealStd',
    label: '病房',
    shortLabel: '病房',
    emoji: '🍱',
    dietKeys: ['regular', 'minced', 'semiLiquid', 'veg'],
  },
  {
    key: 'meal116',
    label: '失智據點',
    shortLabel: '失智據點',
    emoji: '👵🏻',
    dietKeys: ['regular'],
  },
  {
    key: 'mealDem',
    label: '老日刷卡名單',
    shortLabel: '老日刷卡名單',
    emoji: '🍙',
    dietKeys: ['regular', 'minced', 'semiLiquid', 'veg'],
  },
  {
    key: 'mealTrial',
    label: '試行',
    shortLabel: '試行',
    emoji: '🌟',
    dietKeys: ['regular'],
  },
];

export interface MealFormData {
  date: string;
  listName: string;
  restList: string;
  halfList: string;
  vegList: string;
  remarks: string;
  mealStd: number;
  meal116: number;
  mealDem: number;
  mealTrial: number;
  mealDetails: MealDetailsMap;
  img1: string | null;
  img2: string | null;
}

export interface SavedReportRecord {
  id: string;
  savedAt: string;
  theme: AnimalTheme;
  data: Omit<MealFormData, 'img1' | 'img2'>;
}

export interface ThemeConfig {
  id: AnimalTheme;
  label: string;
  emoji: string;
  bodyBg: string;
  panelBorder: string;
  titleColor: string;
  labelColor: string;
  totalBoxBg: string;
  totalBoxBorder: string;
  totalBoxText: string;
  mainTitle: string;
  decoEmojis: string[];
  natureLineBg: string;
  natureLineAvatar: string;
  natureSenderAvatar: string;
  natureSenderName: string;
  natureSenderBadge: string;
  natureRoomTitle: string;
}

export const THEME_CONFIGS: Record<AnimalTheme, ThemeConfig> = {
  candyMario: {
    id: 'candyMario',
    label: '糖果瑪利歐',
    emoji: '🍬',
    bodyBg: '#fdf8f9',
    panelBorder: '#d494a4',
    titleColor: '#693948',
    labelColor: '#7d4958',
    totalBoxBg: '#fcebf0',
    totalBoxBorder: '#e8bcc9',
    totalBoxText: '#663443',
    mainTitle: '🍬🍄 糖果屋瑪利歐 · 🐊 鱷魚 & 🐻 黑熊水彩手札',
    decoEmojis: ['🍄', '🐊', '🐻', '🍬'],
    natureLineBg: '#c996a4',
    natureLineAvatar: '🍬',
    natureSenderAvatar: '🐊',
    natureSenderName: '糖果瑪利歐 × 鱷魚黑熊觀察員',
    natureSenderBadge: '🍄',
    natureRoomTitle: '糖果屋瑪利歐 · 鱷魚黑熊群組',
  },
  croc: {
    id: 'croc',
    label: '叢林鱷魚',
    emoji: '🐊',
    bodyBg: '#f4f8f5',
    panelBorder: '#7da388',
    titleColor: '#2e523a',
    labelColor: '#3b6148',
    totalBoxBg: '#e5f2e9',
    totalBoxBorder: '#b7d4c0',
    totalBoxText: '#274732',
    mainTitle: '🐊 叢林鱷魚 & 🐻 黑熊 · 糖果瑪利歐水彩手札',
    decoEmojis: ['🌿', '🐊', '🐻', '🍬'],
    natureLineBg: '#7fa38b',
    natureLineAvatar: '🐊',
    natureSenderAvatar: '🐊',
    natureSenderName: '薄荷叢林鱷魚觀察員',
    natureSenderBadge: '🌿',
    natureRoomTitle: '叢林鱷魚與糖果屋餐點群組',
  },
  bear: {
    id: 'bear',
    label: '糖霜黑熊',
    emoji: '🐻',
    bodyBg: '#faf5f0',
    panelBorder: '#b8947d',
    titleColor: '#593f32',
    labelColor: '#664a3c',
    totalBoxBg: '#f5ebe1',
    totalBoxBorder: '#dec7b4',
    totalBoxText: '#52392c',
    mainTitle: '🐻 糖霜黑熊 & 🐊 鱷魚 · 糖果瑪利歐水彩手札',
    decoEmojis: ['🍯', '🐻', '🐊', '🍄'],
    natureLineBg: '#9e8273',
    natureLineAvatar: '🐻',
    natureSenderAvatar: '🐻',
    natureSenderName: '糖霜黑熊巡守員',
    natureSenderBadge: '🍯',
    natureRoomTitle: '糖霜黑熊與鱷魚餐點手札群',
  },
};
