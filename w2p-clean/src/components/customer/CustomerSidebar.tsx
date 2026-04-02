import { useEditorStore } from '../../store/editorStore';

export const CustomerSidebar = () => {
  const { 
    selectedElement, gapMm, setGapMm, cells, globalStyles, brochureStyle,
    updateGlobalStyle, updateSlotStyle, updatePriceStyle, updateTitleStyle, 
    toggleCustomMode, updateBrochureStyle, selectElement
  } = useEditorStore();

  const selectedCell = selectedElement ? cells.find(c => c.id === selectedElement.cellId) : null;
  const isCustom = selectedCell?.isCustom;

  // Stilleri belirle (Global mi Özel mi?)
  const activeSlot = isCustom ? { ...globalStyles.slot, ...selectedCell?.slotStyle } : globalStyles.slot;
  const activePrice = isCustom ? { ...globalStyles.price, ...selectedCell?.priceStyle } : globalStyles.price;
  const activeTitle = isCustom ? { ...globalStyles.title, ...selectedCell?.titleStyle } : globalStyles.title;

  // Güncelleme fonksiyonları
  const handleSlotChange = (updates: any) => isCustom ? updateSlotStyle(selectedCell!.id, updates) : updateGlobalStyle('slot', updates);
  const handlePriceChange = (updates: any) => isCustom ? updatePriceStyle(selectedCell!.id, updates) : updateGlobalStyle('price', updates);
  const handleTitleChange = (updates: any) => isCustom ? updateTitleStyle(selectedCell!.id, updates) : updateGlobalStyle('title', updates);

  return (
    <div style={{ width: '320px', backgroundColor: '#fff', borderLeft: '1px solid #ddd', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px', overflowY: 'auto', height: '100%', boxShadow: '-5px 0 15px rgba(0,0,0,0.05)' }}>
      
      <h2 style={{ fontSize: '18px', margin: 0, color: '#333', borderBottom: '2px solid #eee', paddingBottom: '10px' }}>Tasarım Paneli</h2>

      {/* --- 1. GENEL AYARLAR (HİÇBİR ŞEY SEÇİLİ DEĞİLKEN VEYA BOŞLUĞA TIKLANDIĞINDA) --- */}
      {!selectedElement?.cellId ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div style={{ background: '#f1f5f9', padding: '15px', borderRadius: '10px', border: '1px solid #e2e8f0' }}>
            <h3 style={{ fontSize: '14px', margin: '0 0 15px 0', color: '#1e293b' }}>🌍 Genel Broşür Ayarları</h3>
            
            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Slotlar Arası Boşluk: <span style={{ color: '#2563eb' }}>{gapMm} mm</span></label>
              <input type="range" min="0" max="10" step="1" value={gapMm} onChange={(e) => setGapMm(Number(e.target.value))} style={{ width: '100%' }} />
            </div>

            <div style={{ marginBottom: '20px' }}>
              <label style={{ fontSize: '12px', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Zemin Rengi</label>
              <input type="color" value={brochureStyle.backgroundColor} onChange={(e) => updateBrochureStyle({ backgroundColor: e.target.value })} style={{ width: '100%', height: '35px', border: 'none', cursor: 'pointer' }} />
            </div>

            <div>
              <label style={{ fontSize: '12px', display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Zemin Resmi (URL)</label>
              <input type="text" placeholder="https://..." value={brochureStyle.backgroundImage} onChange={(e) => updateBrochureStyle({ backgroundImage: e.target.value })} style={{ width: '100%', padding: '8px', fontSize: '11px', borderRadius: '4px', border: '1px solid #cbd5e1' }} />
            </div>
          </div>
        </div>
      ) : (
        /* --- 2. ELEMENT AYARLARI (BİR ŞEYE TIKLANDIĞINDA) --- */
        <>
          <div style={{ padding: '10px', borderRadius: '6px', background: isCustom ? '#fffbeb' : '#f0fdf4', border: `1px solid ${isCustom ? '#fde68a' : '#bbf7d0'}` }}>
            <div style={{ fontSize: '11px', fontWeight: 'bold', color: isCustom ? '#d97706' : '#16a34a', marginBottom: '8px' }}>
              {isCustom ? '🎨 ÖZEL MOD: Bu Hücre' : '🌍 GLOBAL MOD: Tüm Hücreler'}
            </div>
            <button onClick={() => toggleCustomMode(selectedCell!.id)} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: 'none', cursor: 'pointer', background: isCustom ? '#ef4444' : '#3b82f6', color: '#fff', fontSize: '11px', fontWeight: 'bold' }}>
              {isCustom ? "Varsayılana Dön" : "Bu Hücreyi Özelleştir"}
            </button>
            <button onClick={() => selectElement('', '')} style={{ width: '100%', marginTop: '5px', padding: '6px', borderRadius: '4px', border: '1px solid #ddd', cursor: 'pointer', background: '#fff', fontSize: '11px' }}>
               Genel Ayarlara Dön
            </button>
          </div>

          {/* SLOT ZEMİN AYARLARI */}
          {selectedElement?.type === 'SLOT_BG' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
               <div style={{ background: '#e0f2fe', color: '#0369a1', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>Zemin & Çerçeve</div>
               <label style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>Zemin: <input type="color" value={activeSlot.backgroundColor} onChange={(e) => handleSlotChange({ backgroundColor: e.target.value })} /></label>
               <label style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>Çerçeve: <input type="color" value={activeSlot.borderColor} onChange={(e) => handleSlotChange({ borderColor: e.target.value })} /></label>
               <label style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '5px' }}>Kalınlık ({activeSlot.borderWidth}px) <input type="range" min="0" max="10" value={activeSlot.borderWidth} onChange={(e) => handleSlotChange({ borderWidth: Number(e.target.value) })} /></label>
               
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
                  <label style={{ fontSize: '10px' }}>Sol Üst <input type="range" min="0" max="30" value={activeSlot.radiusTL} onChange={(e) => handleSlotChange({ radiusTL: Number(e.target.value) })} style={{ width: '100%' }}/></label>
                  <label style={{ fontSize: '10px' }}>Sağ Üst <input type="range" min="0" max="30" value={activeSlot.radiusTR} onChange={(e) => handleSlotChange({ radiusTR: Number(e.target.value) })} style={{ width: '100%' }}/></label>
                  <label style={{ fontSize: '10px' }}>Sol Alt <input type="range" min="0" max="30" value={activeSlot.radiusBL} onChange={(e) => handleSlotChange({ radiusBL: Number(e.target.value) })} style={{ width: '100%' }}/></label>
                  <label style={{ fontSize: '10px' }}>Sağ Alt <input type="range" min="0" max="30" value={activeSlot.radiusBR} onChange={(e) => handleSlotChange({ radiusBR: Number(e.target.value) })} style={{ width: '100%' }}/></label>
               </div>
            </div>
          )}

          {/* FİYAT AYARLARI */}
          {selectedElement?.type === 'PRICE_TAG' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ background: '#fce7f3', color: '#be185d', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>Fiyat Etiketi</div>
              <label style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>Zemin: <input type="color" value={activePrice.backgroundColor} onChange={(e) => handlePriceChange({ backgroundColor: e.target.value })} /></label>
              <label style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>Yazı: <input type="color" value={activePrice.color} onChange={(e) => handlePriceChange({ color: e.target.value })} /></label>
              <div style={{ display: 'flex', gap: '4px' }}>
                {['left', 'center', 'right'].map(a => (
                  <button key={a} onClick={() => handlePriceChange({ alignment: a as any })} style={{ flex: 1, padding: '5px', fontSize: '11px', background: activePrice.alignment === a ? '#333' : '#eee', color: activePrice.alignment === a ? '#fff' : '#333', border: 'none', borderRadius: '4px' }}>{a.toUpperCase()}</button>
                ))}
              </div>
            </div>
          )}

          {/* BAŞLIK AYARLARI */}
          {selectedElement?.type === 'PRODUCT_TITLE' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div style={{ background: '#f3f4f6', color: '#374151', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', fontWeight: 'bold' }}>Ürün İsmi Stili</div>
              <label style={{ fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>Yazı: <input type="color" value={activeTitle.color} onChange={(e) => handleTitleChange({ color: e.target.value })} /></label>
              <label style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '5px' }}>Boyut ({activeTitle.fontSize}px) <input type="range" min="8" max="24" value={activeTitle.fontSize} onChange={(e) => handleTitleChange({ fontSize: Number(e.target.value) })} /></label>
            </div>
          )}
        </>
      )}
    </div>
  );
};