import { useEditorStore } from './store/editorStore';
import { SettingsPanel } from './components/admin/SettingsPanel';
import { GridEditor } from './components/admin/GridEditor';
import { CustomerGrid } from './components/customer/CustomerGrid';
import { CustomerSidebar } from './components/customer/CustomerSidebar'; // YENİ EKLENDİ

function App() {
  const { mode } = useEditorStore();

  return (
    <div style={{ 
      width: '100vw', 
      height: '100vh', 
      display: 'flex', 
      flexDirection: 'column', 
      margin: 0, 
      padding: 0,
      backgroundColor: '#f0f2f5' 
    }}>
      <style>{`
        html, body, #root { margin: 0 !important; padding: 0 !important; width: 100vw !important; height: 100vh !important; overflow: hidden; display: block !important; }
        * { box-sizing: border-box; }
      `}</style>
      
      {/* Üst Yönetici Modu Barı */}
      <SettingsPanel />
      
      {/* Ana Ekran Düzeni */}
      <div style={{ flex: 1, display: 'flex', width: '100%', overflow: 'hidden' }}>
        
        {/* Sol/Orta Alan: Tasarım Alanı */}
        {mode === 'ADMIN' ? <GridEditor /> : <CustomerGrid />}

        {/* Sağ Panel: Müşteri Modundaysa Tasarım Panelini Göster */}
        {mode === 'CUSTOMER' && <CustomerSidebar />}
        
      </div>
    </div>
  );
}

export default App;