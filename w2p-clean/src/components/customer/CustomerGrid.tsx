import { useEditorStore } from '../../store/editorStore';
import { exportToPdf } from '../../utils/exportPdf';
import { calculateSlotNumbers } from '../../utils/gridHelpers';

export const CustomerGrid = () => {
const { layoutBounds, activeFace, cells, gapMm, selectElement, globalStyles, brochureStyle } = useEditorStore();

  const slotNumbers = calculateSlotNumbers(cells);

  if (!layoutBounds) return null;

  const visiblePages = activeFace === 'FRONT' ? layoutBounds.pages.slice(0, 3) : layoutBounds.pages.slice(3, 6);
  
  const SCALE = 2; // 1mm = 2px
  const BLEED = layoutBounds.bleed * SCALE;
  const FOOTER_H = 10 * SCALE;
  const SAFE = 5 * SCALE;
  
  // DİNAMİK BOŞLUK HESABI
  const GAP_PX = gapMm * SCALE;

  const getMockProduct = (cell: any) => cell.product || { name: "Ürün Adı Buraya Gelecek", price: "0,00 ₺", imageName: "" };

  return (
    <div style={{ padding: '40px', backgroundColor: '#f0f2f5', flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%', overflow: 'auto' }}>
      
      <div style={{ marginBottom: '20px', display: 'flex', width: '100%', maxWidth: '800px', justifyContent: 'space-between', alignItems: 'center', background: '#fff', padding: '10px 20px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
        <div style={{ fontSize: '13px', color: '#666' }}>
          <strong>Tasarım Modu:</strong> Boşluk Ayarı: {gapMm}mm
        </div>
        <button onClick={() => exportToPdf('brochure-container', layoutBounds)} style={{ padding: '8px 20px', background: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>PDF İndir</button>
      </div>

      <div id="brochure-container" onClick={() => selectElement('', 'SLOT_BG')} style={{ display: 'flex', width: 'fit-content', backgroundColor: '#bbb', padding: `${BLEED}px`, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}>
        {visiblePages.map((page, index) => (
          <div 
            key={page.pageNumber} 
            onClick={() => selectElement('', '' as any)} // Boşluğa tıklayınca seçimi temizle
            style={{ 
              width: `${page.width * SCALE}px`, 
              height: `${layoutBounds.openHeight * SCALE}px`, 
              position: 'relative', 
              backgroundColor: brochureStyle.backgroundColor, // GENEL ZEMİN RENGİ
              backgroundImage: brochureStyle.backgroundImage ? `url(${brochureStyle.backgroundImage})` : 'none', // GENEL ZEMİN RESMİ
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              overflow: 'hidden' 
            }}
          >
            
            {/* KIRIM ÇİZGİSİ */}
            {index < 2 && <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '1px', borderRight: '1px dashed #ccc', zIndex: 40, pointerEvents: 'none' }} />}
            
            {/* GÜVENLİ ALAN REHBERİ */}
            <div style={{ position: 'absolute', top: `${SAFE}px`, right: `${SAFE}px`, bottom: `${SAFE}px`, left: `${SAFE}px`, border: '1px dashed rgba(255, 0, 0, 0.2)', pointerEvents: 'none', zIndex: 10 }} />

            {/* İÇERİK KATMANI */}
            <div style={{ position: 'absolute', top: `${SAFE}px`, left: `${SAFE}px`, right: `${SAFE}px`, bottom: `${SAFE}px`, display: 'flex', flexDirection: 'column' }}>
                
                {/* ANA GRİD: Gap değeri buradan dinamik olarak yönetiliyor */}
                <div style={{ 
                    flex: 1, 
                    display: 'grid', 
                    gridTemplateColumns: 'repeat(4, 1fr)', 
                    gridTemplateRows: 'repeat(4, 1fr)', 
                    gap: `${GAP_PX}px`, // İşte burası!
                    transition: 'gap 0.2s ease-in-out' // Yumuşak geçiş
                }}>
                    {cells.filter(c => c.pageNumber === page.pageNumber).map(cell => {
                        const product = getMockProduct(cell);
                        const sStyle = cell.isCustom ? { ...globalStyles.slot, ...cell.slotStyle } : globalStyles.slot;
                        const pStyle = cell.isCustom ? { ...globalStyles.price, ...cell.priceStyle } : globalStyles.price;
                        const tStyle = cell.isCustom ? { ...globalStyles.title, ...cell.titleStyle } : globalStyles.title;

                        return (
                            <div 
                                key={cell.id} 
                                onClick={(e) => { e.stopPropagation(); selectElement(cell.id, 'SLOT_BG'); }} 
                                style={{ 
                                    gridRow: `${cell.row + 1} / span ${cell.rowSpan}`, 
                                    gridColumn: `${cell.col + 1} / span ${cell.colSpan}`, 
                                    backgroundColor: sStyle.backgroundColor,
                                    borderStyle: 'solid', 
                                    borderColor: sStyle.borderColor, 
                                    borderWidth: `${sStyle.borderWidth}px`,
                                    borderRadius: `${sStyle.radiusTL}px ${sStyle.radiusTR}px ${sStyle.radiusBR}px ${sStyle.radiusBL}px`,
                                    cursor: 'pointer', 
                                     display: 'flex', 
                                     flexDirection: 'column', 
                                     position: 'relative', 
                                     overflow: 'hidden'
                                 }}
                             >
                                 {cell.type === 'SLOT' && (
                                    <div style={{ position: 'absolute', top: 2, left: 2, zIndex: 10, backgroundColor: 'black', color: 'white', fontSize: '8px', padding: '1px 3px', borderRadius: '2px', lineHeight: '1' }}>
                                        {slotNumbers.get(cell.id)}
                                    </div>
                                )}
                                 {/* FİYAT ETİKETİ */}
                                 <div style={{ display: 'flex', justifyContent: pStyle.alignment === 'right' ? 'flex-end' : pStyle.alignment === 'center' ? 'center' : 'flex-start', padding: '4px', zIndex: 3 }}>
                                    <div 
                                        onClick={(e) => { e.stopPropagation(); selectElement(cell.id, 'PRICE_TAG'); }}
                                        style={{ backgroundColor: pStyle.backgroundColor, color: pStyle.color, padding: '2px 8px', borderRadius: '4px', fontWeight: '900', fontSize: '12px' }}
                                    >
                                        {product.price}
                                    </div>
                                </div>
                                
                                {/* ÜRÜN İSMİ */}
                                <div style={{ marginTop: 'auto', padding: '4px', zIndex: 3 }}>
                                  <div 
                                      onClick={(e) => { e.stopPropagation(); selectElement(cell.id, 'PRODUCT_TITLE'); }}
                                      style={{ color: tStyle.color, fontSize: `${tStyle.fontSize}px`, fontWeight: tStyle.fontWeight, textAlign: 'center', background: 'rgba(255,255,255,0.7)', borderRadius: '2px' }}
                                  >
                                      {product.name}
                                  </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
                
                {/* Grid ile Footer arasındaki 5mm sabit boşluk (Madde 2) */}
                <div style={{ height: `${5 * SCALE}px` }} /> 
                
                {/* Footer Alanı */}
                <div style={{ height: `${FOOTER_H}px`, backgroundColor: '#f9f9f9', border: '1px solid #eee', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '10px', color: '#ccc' }}>
                  FOOTER ALANI
                </div>
            </div>
            <div style={{ position: 'absolute', bottom: 2, left: 5, fontSize: '9px', color: '#ccc', zIndex: 20 }}>S{page.pageNumber}</div>
          </div>
        ))}
      </div>
    </div>
  );
};