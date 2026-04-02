import type { GridCell, ID } from '../types';

/**
 * Tüm sayfalardaki SLOT tipindeki hücreleri belirli bir sırayla numaralandırır.
 * Kural: Sayfa sırası (1-6) -> Satır sırası -> Sütun sırası
 */
export const calculateSlotNumbers = (cells: GridCell[]): Map<ID, number> => {
  const slotMap = new Map<ID, number>();
  let counter = 1;

  // 1. Önce sayfaları gerçek broşür sırasına göre diziyoruz (1, 2, 3, 4, 5, 6)
  const sortedPageNumbers = [1, 2, 3, 4, 5, 6];

  sortedPageNumbers.forEach((pNum) => {
    // 2. İlgili sayfadaki sadece 'SLOT' olan hücreleri al
    const pageSlots = cells.filter(
      (c) => c.pageNumber === pNum && c.type === 'SLOT'
    );

    // 3. Bu hücreleri önce Satır (yukarıdan aşağı), sonra Sütun (soldan sağa) sırala
    pageSlots.sort((a, b) => {
      if (a.row !== b.row) return a.row - b.row;
      return a.col - b.col;
    });

    // 4. Numaraları haritaya (Map) işle
    pageSlots.forEach((slot) => {
      slotMap.set(slot.id, counter++);
    });
  });

  return slotMap;
};

/**
 * Verilen bir hücre ID'sine karşılık gelen ürün verisini veya POS numarasını bulur.
 * İleride Excel entegrasyonunda burayı kullanacağız.
 */
export const getSlotLabel = (cellId: ID, slotNumbers: Map<ID, number>): string => {
  const num = slotNumbers.get(cellId);
  return num ? `#${num}` : '';
};