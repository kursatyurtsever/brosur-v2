import { useEditorStore, Template1 } from '../../store/editorStore';

export const SettingsPanel = () => {
  const { loadTemplate, switchFace, activeFace, setMode, mode } = useEditorStore();

  return (
    <div style={{ 
      padding: '10px', 
      borderBottom: '1px solid #ccc', 
      display: 'flex', 
      gap: '15px', 
      background: '#f8f9fa', 
      alignItems: 'center' 
    }}>
      <button 
        onClick={() => loadTemplate(Template1)}
        style={{ padding: '8px 12px', cursor: 'pointer', background: '#007bff', color: '#fff', border: 'none', borderRadius: '4px' }}
      >
        Şablonu Yükle (6 Sayfa A4)
      </button>
      
      <div style={{ display: 'flex', borderRadius: '4px', overflow: 'hidden', border: '1px solid #007bff' }}>
        <button 
          onClick={() => switchFace('FRONT')}
          style={{ 
            padding: '8px 12px', border: 'none', cursor: 'pointer',
            background: activeFace === 'FRONT' ? '#007bff' : '#fff', 
            color: activeFace === 'FRONT' ? '#fff' : '#007bff' 
          }}
        >
          Dış Yüz (5-6-1)
        </button>
        <button 
          onClick={() => switchFace('BACK')}
          style={{ 
            padding: '8px 12px', border: 'none', cursor: 'pointer',
            background: activeFace === 'BACK' ? '#007bff' : '#fff', 
            color: activeFace === 'BACK' ? '#fff' : '#007bff' 
          }}
        >
          İç Yüz (2-3-4)
        </button>
      </div>

      {/* MOD DEĞİŞTİRME BUTONU BURADA */}
      <button 
        onClick={() => setMode(mode === 'ADMIN' ? 'CUSTOMER' : 'ADMIN')} 
        style={{ 
          marginLeft: 'auto', 
          padding: '8px 16px', 
          cursor: 'pointer',
          background: mode === 'ADMIN' ? '#28a745' : '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          fontWeight: 'bold'
        }}
      >
        {mode === 'ADMIN' ? 'Müşteri Moduna Geç' : 'Admin Moduna Dön'}
      </button>
    </div>
  );
};