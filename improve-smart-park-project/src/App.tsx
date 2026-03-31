import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { Toaster } from 'sonner';
import BottomNav from './components/BottomNav';
import NightModeOverlay from './components/NightModeOverlay';
import HomePage from './pages/HomePage';
import ParkingDetailPage from './pages/ParkingDetailPage';
import PeakHoursPage from './pages/PeakHoursPage';
import MyCarPage from './pages/MyCarPage';
import ProfilePage from './pages/ProfilePage';
import WalletPage from './pages/WalletPage';

function App() {
  return (
    <AppProvider>
      <HashRouter>
        <div className="min-h-[100dvh] bg-[var(--c-bg)] relative grad-mesh">
          {/* Ambient orbs */}
          <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
            <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full bg-[var(--c-primary)]/[0.03] blur-[100px]" />
            <div className="absolute -bottom-60 -left-40 w-[600px] h-[600px] rounded-full bg-blue-500/[0.02] blur-[120px]" />
          </div>

          <div className="relative z-10 max-w-lg mx-auto">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/parking/:id" element={<ParkingDetailPage />} />
              <Route path="/stats" element={<PeakHoursPage />} />
              <Route path="/my-car" element={<MyCarPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/wallet" element={<WalletPage />} />
            </Routes>
            <BottomNav />
          </div>

          <NightModeOverlay />
        </div>
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#111d2e',
              border: '1px solid #1b2a3f',
              color: '#e8edf5',
              fontFamily: 'Cairo, sans-serif',
              direction: 'rtl',
              borderRadius: '16px',
            },
          }}
        />
      </HashRouter>
    </AppProvider>
  );
}

export default App;
