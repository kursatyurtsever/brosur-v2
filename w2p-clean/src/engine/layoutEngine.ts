import type { BrochureTemplate, LayoutBounds, GridCell, ID } from '../types';

/**
 * Şablon verisinden milimetrik koordinatları ve sayfa dizilimini hesaplar.
 */
export const calculateLayout = (template: BrochureTemplate): LayoutBounds => {
  let currentX = 0;

  const pages = template.pages.map((p) => {
    const pageX = currentX;
    currentX += p.widthMm;

    return {
      pageNumber: p.pageNumber,
      x: pageX, // Hata veren eksik X koordinatı
      y: 0,     // Hata veren eksik Y koordinatı
      width: p.widthMm,
      height: template.openHeightMm,
      safeBox: {
        top: p.safeZone[0],
        right: p.safeZone[1],
        bottom: p.safeZone[2],
        left: p.safeZone[3],
      },
    };
  });

  return {
    openWidth: template.openWidthMm,
    openHeight: template.openHeightMm,
    bleed: template.bleedMm,
    pages,
  };
};

/**
 * Seçili hücreleri birleştirir. 
 * Grid mantığında (4x4) en küçük satır/sütun ve en büyük yayılımı hesaplar.
 */
export const mergeCells = (cells: GridCell[], selectedIds: ID[]): GridCell[] => {
  if (selectedIds.length < 2) return cells;

  const selectedCells = cells.filter((c) => selectedIds.includes(c.id));
  const pageNumber = selectedCells[0].pageNumber;

  // Farklı sayfalardan hücre seçildiyse birleştirmeye izin verme
  if (selectedCells.some((c) => c.pageNumber !== pageNumber)) {
    alert("Sadece aynı sayfa içindeki hücreleri birleştirebilirsiniz.");
    return cells;
  }

  const minRow = Math.min(...selectedCells.map((c) => c.row));
  const maxRow = Math.max(...selectedCells.map((c) => c.row + c.rowSpan - 1));
  const minCol = Math.min(...selectedCells.map((c) => c.col));
  const maxCol = Math.max(...selectedCells.map((c) => c.col + c.colSpan - 1));

  const rowSpan = maxRow - minRow + 1;
  const colSpan = maxCol - minCol + 1;

  // Yeni birleştirilmiş ana hücre
  const masterCell: GridCell = {
    ...selectedCells[0],
    id: `cell-merged-${pageNumber}-${minRow}-${minCol}-${Math.random().toString(36).substr(2, 4)}`,
    row: minRow,
    col: minCol,
    rowSpan,
    colSpan,
    type: 'SLOT', // Birleşen hücreler varsayılan olarak SLOT olur
  };

  // Eski hücreleri sil ve yenisini ekle
  return [...cells.filter((c) => !selectedIds.includes(c.id)), masterCell];
};