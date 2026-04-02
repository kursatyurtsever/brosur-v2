export type ID = string;
export type AppMode = 'ADMIN' | 'CUSTOMER';
export type FaceType = 'FRONT' | 'BACK';
export type CellType = 'EMPTY' | 'IMAGE' | 'TEXT' | 'SLOT' | 'HEADER';

// --- EXCEL'DEN GELECEK ÜRÜN VERİSİ ---
export interface ProductData {
  pos: string;
  artNr: string;
  name: string;
  price: string;
  profitMargin: string;
  imageName: string;
}

// --- BAĞLAMSAL SEÇİM ---
export type ElementType = 'SLOT_BG' | 'PRICE_TAG' | 'PRODUCT_TITLE' | 'IMAGE_AREA' | '';

// --- STİL AYARLARI ---
export interface SlotStyle {
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
  radiusTL?: number;
  radiusTR?: number;
  radiusBR?: number;
  radiusBL?: number;
  shadow?: string;
}

export interface PriceStyle {
  backgroundColor?: string;
  color?: string;
  alignment?: 'left' | 'center' | 'right';
  fontSize?: number;
  borderRadius?: number;
}

export interface TitleStyle {
  color?: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold' | 'bolder';
  alignment?: 'left' | 'center' | 'right';
}

export interface GlobalStyles {
  slot: SlotStyle;
  price: PriceStyle;
  title: TitleStyle;
}

// --- ŞABLON VE YERLEŞİM ---
export interface PageBounds {
  pageNumber: number;
  widthMm: number;
  safeZone: [number, number, number, number];
}

export interface BrochureTemplate {
  id: ID;
  name: string;
  pageCount: number;
  foldCount: number;
  foldType: 'roll-fold' | 'z-fold' | 'half-fold';
  openWidthMm: number;
  openHeightMm: number;
  bleedMm: number;
  pages: PageBounds[];
}

export interface LayoutBounds {
  openWidth: number;
  openHeight: number;
  bleed: number;
  pages: {
    pageNumber: number;
    x: number;
    y: number;
    width: number;
    height: number;
    safeBox: { top: number; right: number; bottom: number; left: number };
  }[];
}

export interface GridCell {
  id: ID;
  pageNumber: number;
  type: CellType;
  row: number;
  col: number;
  rowSpan: number;
  colSpan: number;
  locked: boolean;
  product?: ProductData;
  isCustom?: boolean; 
  slotStyle?: SlotStyle;
  priceStyle?: PriceStyle;
  titleStyle?: TitleStyle;
}