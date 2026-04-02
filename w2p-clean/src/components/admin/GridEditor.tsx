import { useEditorStore } from '../../store/editorStore';
import { calculateSlotNumbers } from '../../utils/gridHelpers';

export const GridEditor = () => {
  const { 
    layoutBounds, activeFace, cells, setSelectedCells, 
    selectedCellIds, mergeSelected, splitSelected, setCellType, resetLayout
  } = useEditorStore();

  const slotNumbers = calculateSlotNumbers(cells);

  if (!layoutBounds) return <div style={{ padding: '40px', textAlign: 'center' }}>Lütfen şablon yükleyin.</div>;

  const visiblePages = activeFace === 'FRONT' 
    ? layoutBounds.pages.slice(0, 3) 
    : layoutBounds.pages.slice(3, 6);

  const SCALE = 2; // 1mm = 2px
  const BLEED = layoutBounds.bleed * SCALE;
  const FOOTER_H = 10 * SCALE;
  const GAP = 5 * SCALE;
  const SAFE = 5 * SCALE;

  return (
    <div style={{ 
      padding: '20px', backgroundColor: '#e9ecef', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', overflow: 'auto' 
    }}>
      
      {/* ADMIN ARAÇ ÇUBUĞU */}
      <div style={{ 
        marginBottom: '20px', display: 'flex', gap: '10px', alignItems: 'center', 
        background: '#fff', padding: '10px', borderRadius: '8px', 
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)', position: 'sticky', top: 0, zIndex: 100 
      }}>
        <button onClick={mergeSelected} disabled={selectedCellIds.length < 2} style={{ padding: '6px 12px', cursor: 'pointer', fontWeight: 'bold' }}>Hücreleri Birleştir</button>
        <button onClick={splitSelected} disabled={selectedCellIds.length === 0} style={{ padding: '6px 12px', cursor: 'pointer', fontWeight: 'bold' }}>Hücreleri Ayır</button>
        <button 
          onClick={() => {
            if (window.confirm("Tüm sayfalar ilk haline dönecek ve yaptığınız tüm birleştirmeler kaybolacak. Emin misiniz?")) {
              resetLayout();
            }
          }} 
          style={{ padding: '6px 12px', cursor: 'pointer', fontWeight: 'bold', background: '#d9534f', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          Tasarımı Sıfırla
        </button>
        <div style={{ borderLeft: '1px solid #ccc', height: '20px', margin: '0 10px' }} />
        <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Seçiliyi Tanımla:</span>
        <button onClick={() => setCellType(selectedCellIds, 'IMAGE')}>Resim</button>
        <button onClick={() => setCellType(selectedCellIds, 'TEXT')}>Metin</button>
        <button onClick={() => setCellType(selectedCellIds, 'SLOT')}>Ürün Kartı</button>
        <button onClick={() => setCellType(selectedCellIds, 'EMPTY')}>Boşaltmalı</button>
        <button onClick={() => setCellType(selectedCellIds, 'HEADER')}>Başlık</button>
        <span style={{ fontSize: '11px', color: '#666', marginLeft: '10px' }}>(Seçim: Tıkla | Çoklu Seçim: Ctrl+Tık)</span>
      </div>

      {/* DIŞ ÇERÇEVE (TAŞMA PAYI / BLEED ALANI) */}
      <div style={{ 
        display: 'flex', 
        width: 'fit-content', 
        backgroundColor: '#bbb', // Gri taşma alanı
        padding: `${BLEED}px`,   // Tüm kağıdın etrafında 2mm taşma
        boxShadow: '0 0 30px rgba(0,0,0,0.2)',
        outline: '1px dashed #666' // Taşma sınırının dış çizgisi
      }}>
        
        {/* İÇ ÇERÇEVE (GERÇEK KAĞIT BOYUTU / KESİM ÇİZGİSİ) */}
        <div style={{
            display: 'flex',
            boxShadow: '0 0 0 1px #000', // Gerçek kesim çizgisi (Tüm kağıdı sarar, sayfaları değil)
            position: 'relative'
        }}>
            {visiblePages.map((page, index) => (
            <div 
                key={page.pageNumber} 
                style={{ 
                width: `${page.width * SCALE}px`, 
                height: `${layoutBounds.openHeight * SCALE}px`, 
                position: 'relative', 
                background: '#fff',
                }}
            >
                {/* DİKKAT: Taşma payı çizgisini (Bleed border) buradan tamamen sildik! 
                  Çünkü o kod her sayfanın arasına siyah çizgi atıyordu. 
                */}

                {/* KIRIM ÇİZGİSİ (SADECE KESİKLİ REHBER ÇİZGİ) */}
                {index < 2 && (
                <div style={{
                    position: 'absolute', right: 0, top: 0, bottom: 0,
                    width: '0px', borderRight: '1px dashed #666', zIndex: 40, pointerEvents: 'none'
                }} />
                )}

                {/* GÜVENLİ ALAN ÇİZGİSİ */}
                <div style={{ position: 'absolute', top: `${SAFE}px`, right: `${SAFE}px`, bottom: `${SAFE}px`, left: `${SAFE}px`, border: '1px dashed rgba(255, 0, 0, 0.4)', pointerEvents: 'none', zIndex: 25 }} />

                {/* İÇERİK YERLEŞİMİ */}
                <div style={{ position: 'absolute', top: `${SAFE}px`, left: `${SAFE}px`, right: `${SAFE}px`, bottom: `${SAFE}px`, display: 'flex', flexDirection: 'column' }}>
                    
                    {/* GRİD */}
                    <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(4, 1fr)' }}>
                        {cells.filter(c => c.pageNumber === page.pageNumber).map(cell => (
                            <div
                                key={cell.id}
                                 onClick={(e) => { e.stopPropagation(); setSelectedCells(cell.id, e.ctrlKey || e.metaKey); }}
                                style={{
                                    gridRow: `${cell.row + 1} / span ${cell.rowSpan}`,
                                    gridColumn: `${cell.col + 1} / span ${cell.colSpan}`,
                                    boxShadow: 'inset 0 0 0 0.5px rgba(0,0,0,0.1)', // Kenarlıklar çakışmasın diye gölge kullanıyoruz
                                    backgroundColor: selectedCellIds.includes(cell.id) ? 'rgba(0, 123, 255, 0.4)' : 'transparent',
                                    cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '9px', fontWeight: 'bold', color: '#888', boxSizing: 'border-box',
                                    position: 'relative'
                                }}
                            >
                                {cell.type === 'SLOT' && (
                                    <div style={{ position: 'absolute', top: 2, left: 2, zIndex: 10, backgroundColor: 'black', color: 'white', fontSize: '8px', padding: '1px 3px', borderRadius: '2px', lineHeight: '1' }}>
                                        {slotNumbers.get(cell.id)}
                                    </div>
                                )}
                                {cell.type !== 'EMPTY' && <span style={{ background: '#333', color: '#fff', padding: '1px 4px', borderRadius: '2px' }}>{cell.type}</span>}
                            </div>
                        ))}
                    </div>

                    <div style={{ height: `${GAP}px`, backgroundColor: 'rgba(0,0,0,0.02)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8px', color: '#ccc' }}>GAP 5mm</div>
                    <div style={{ height: `${FOOTER_H}px`, backgroundColor: '#f8f9fa', border: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', color: '#999', fontWeight: 'bold' }}>FOOTER 10mm</div>
                </div>

                <div style={{ position: 'absolute', top: 2, right: 5, fontSize: '9px', color: '#ccc' }}>S{page.pageNumber}</div>
            </div>
            ))}
        </div>
      </div>
    </div>
  );
};