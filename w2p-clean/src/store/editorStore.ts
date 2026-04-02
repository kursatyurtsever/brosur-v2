import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import type { 
  BrochureTemplate, GridCell, LayoutBounds, AppMode, ID, CellType, 
  ElementType, ProductData, SlotStyle, PriceStyle, TitleStyle, GlobalStyles 
} from '../types';
import { calculateLayout, mergeCells as mergeCellsEngine } from '../engine/layoutEngine';

// VARSAYILAN ŞABLON (A4 6 Sayfa)
export const Template1: BrochureTemplate = {
  id: "template-6-page-roll", 
  name: "A4 6 Sayfa İçe Kırımlı Broşür",
  pageCount: 6, foldCount: 2, foldType: "roll-fold", openWidthMm: 631, openHeightMm: 297, bleedMm: 2,
  pages: [
    { pageNumber: 5, widthMm: 209, safeZone: [5, 5, 5, 5] },
    { pageNumber: 6, widthMm: 210, safeZone: [5, 5, 5, 5] },
    { pageNumber: 1, widthMm: 212, safeZone: [5, 5, 5, 5] },
    { pageNumber: 2, widthMm: 212, safeZone: [5, 5, 5, 5] },
    { pageNumber: 3, widthMm: 210, safeZone: [5, 5, 5, 5] },
    { pageNumber: 4, widthMm: 209, safeZone: [5, 5, 5, 5] },
  ],
};

interface EditorState {
  // Uygulama Durumu
  mode: AppMode;
  activeTemplate: BrochureTemplate | null;
  activeFace: 'FRONT' | 'BACK';
  cells: GridCell[];
  selectedCellIds: ID[];
  layoutBounds: LayoutBounds | null;

  // Katalog Otomasyon ve Tasarım Ayarları
  gapMm: number; 
  selectedElement: { cellId: ID, type: ElementType } | null; 
  productPool: ProductData[]; 
  
  // Stil Ayarları (Global ve Sayfa Zemini)
  globalStyles: GlobalStyles;
  brochureStyle: {
    backgroundColor: string;
    backgroundImage: string;
  };

  // AKSİYONLAR
  setMode: (mode: AppMode) => void;
  loadTemplate: (t: BrochureTemplate) => void;
  switchFace: (face: 'FRONT' | 'BACK') => void;
  setSelectedCells: (id: ID, multi: boolean) => void;
  selectElement: (cellId: ID, type: ElementType) => void; 
  setGapMm: (gap: number) => void; 
  
  // Grid Manipülasyonu
  resetLayout: () => void;
  mergeSelected: () => void;
  splitSelected: () => void;
  setCellType: (ids: ID[], type: CellType) => void;
  
  // Ürün ve Veri Bağlama
  bindProductToCell: (cellId: ID, product: ProductData) => void;
  
  // Stil Güncelleme Fonksiyonları
  updateGlobalStyle: (category: keyof GlobalStyles, style: Partial<any>) => void;
  toggleCustomMode: (cellId: ID) => void; 
  updateSlotStyle: (id: ID, style: Partial<SlotStyle>) => void;
  updatePriceStyle: (id: ID, style: Partial<PriceStyle>) => void;
  updateTitleStyle: (id: ID, style: Partial<TitleStyle>) => void;
  updateBrochureStyle: (style: Partial<{ backgroundColor: string, backgroundImage: string }>) => void;
}

export const useEditorStore = create<EditorState>()(immer((set) => ({
  // BAŞLANGIÇ DEĞERLERİ
  mode: 'ADMIN',
  activeTemplate: null,
  activeFace: 'FRONT',
  cells: [],
  selectedCellIds: [],
  layoutBounds: null,
  gapMm: 5, 
  selectedElement: null,
  productPool: [],

  // VARSAYILAN TASARIM KURALLARI
  globalStyles: {
    slot: { 
      backgroundColor: '#ffffff', 
      borderColor: '#e2e8f0', 
      borderWidth: 1, 
      radiusTL: 0, radiusTR: 0, radiusBR: 0, radiusBL: 0 
    },
    price: { 
      backgroundColor: '#e60000', 
      color: '#ffffff', 
      alignment: 'right', 
      fontSize: 12 
    },
    title: { 
      color: '#000000', 
      fontSize: 10, 
      alignment: 'center', 
      fontWeight: 'bold' 
    }
  },

  brochureStyle: {
    backgroundColor: '#ffffff',
    backgroundImage: ''
  },

  // --- MOD VE ŞABLON YÖNETİMİ ---
  setMode: (mode) => set((state) => { state.mode = mode; }),

  loadTemplate: (t) => set((state) => {
    state.activeTemplate = t;
    state.layoutBounds = calculateLayout(t);
    state.cells = [];
    t.pages.forEach(p => {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          state.cells.push({
            id: `cell-${p.pageNumber}-${r}-${c}`,
            pageNumber: p.pageNumber,
            type: 'SLOT',
            row: r, col: c, rowSpan: 1, colSpan: 1, locked: false,
            isCustom: false
          });
        }
      }
    });
  }),

  switchFace: (face) => set({ activeFace: face }),
  
  // --- SEÇİM VE ETKİLEŞİM ---
  setSelectedCells: (id, multi) => set((state) => {
    if (multi) {
      const idx = state.selectedCellIds.indexOf(id);
      if (idx > -1) {
        state.selectedCellIds.splice(idx, 1);
      } else {
        state.selectedCellIds.push(id);
      }
    } else {
      state.selectedCellIds = [id];
    }
  }),

  selectElement: (cellId, type) => set((state) => {
    state.selectedElement = { cellId, type };
  }),

  setGapMm: (gap) => set((state) => { 
    state.gapMm = gap; 
  }),

  resetLayout: () => set((state) => {
    if (!state.activeTemplate) return;
    const newCells: GridCell[] = [];
    state.activeTemplate.pages.forEach(p => {
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          newCells.push({
            id: `cell-${p.pageNumber}-${r}-${c}`,
            pageNumber: p.pageNumber,
            type: 'SLOT',
            row: r, col: c, rowSpan: 1, colSpan: 1, locked: false,
            isCustom: false
          });
        }
      }
    });
    state.cells = newCells;
    state.selectedCellIds = [];
  }),

  // --- GRİD YAPISI (MERGE / SPLIT) ---
  mergeSelected: () => set((state) => {
    state.cells = mergeCellsEngine(state.cells, state.selectedCellIds);
    state.selectedCellIds = [];
  }),

  splitSelected: () => set((state) => {
    const selectedCells = state.cells.filter(c => state.selectedCellIds.includes(c.id));
    const remainingCells = state.cells.filter(c => !state.selectedCellIds.includes(c.id));
    
    const explodedCells: GridCell[] = [];
    selectedCells.forEach(cell => {
      for (let r = cell.row; r < cell.row + cell.rowSpan; r++) {
        for (let c = cell.col; c < cell.col + cell.colSpan; c++) {
          explodedCells.push({
            id: `cell-${cell.pageNumber}-${r}-${c}-${Math.random().toString(36).substr(2, 4)}`,
            pageNumber: cell.pageNumber,
            type: 'SLOT',
            row: r, col: c, rowSpan: 1, colSpan: 1, locked: false,
            isCustom: false
          });
        }
      }
    });

    state.cells = [...remainingCells, ...explodedCells];
    state.selectedCellIds = [];
  }),

  setCellType: (ids, type) => set((state) => {
    state.cells.forEach(cell => {
      if (ids.includes(cell.id)) cell.type = type;
    });
  }),

  // --- VERİ VE STİL GÜNCELLEME ---
  bindProductToCell: (cellId, product) => set((state) => {
    const cell = state.cells.find(c => c.id === cellId);
    if (cell) cell.product = product;
  }),

  updateGlobalStyle: (category, style) => set((state) => {
    state.globalStyles[category] = { ...state.globalStyles[category], ...style };
  }),

  toggleCustomMode: (cellId) => set((state) => {
    const cell = state.cells.find(c => c.id === cellId);
    if (cell) {
      cell.isCustom = !cell.isCustom;
      // Globale dönerken hücreye özel stilleri temizle
      if (!cell.isCustom) {
        cell.slotStyle = undefined;
        cell.priceStyle = undefined;
        cell.titleStyle = undefined;
      }
    }
  }),

  updateSlotStyle: (id, style) => set((state) => {
    const cell = state.cells.find(c => c.id === id);
    if (cell) cell.slotStyle = { ...cell.slotStyle, ...style };
  }),

  updatePriceStyle: (id, style) => set((state) => {
    const cell = state.cells.find(c => c.id === id);
    if (cell) cell.priceStyle = { ...cell.priceStyle, ...style };
  }),

  updateTitleStyle: (id, style) => set((state) => {
    const cell = state.cells.find(c => c.id === id);
    if (cell) cell.titleStyle = { ...cell.titleStyle, ...style };
  }),

  updateBrochureStyle: (updates) => set((state) => {
    state.brochureStyle = { ...state.brochureStyle, ...updates };
  }),
})));