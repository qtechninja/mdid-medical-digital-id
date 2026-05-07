import { Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ProfileSetup from './pages/ProfileSetup';
import MyQRCode from './pages/MyQRCode';
import PublicScan from './pages/PublicScan';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/profiles/new" element={<ProfileSetup />} />
      <Route path="/profiles/:id/edit" element={<ProfileSetup />} />
      <Route path="/profiles/:id/qr" element={<MyQRCode />} />
      <Route path="/scan/:token" element={<PublicScan />} />
    </Routes>
  );
}
