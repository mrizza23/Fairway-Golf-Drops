import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { Header, Footer } from '@/components/Layout';
import { Home } from '@/pages/Home';
import { Store, CategoryDetail } from '@/pages/Store';
import { Dashboard } from '@/pages/Dashboard';
import { Live } from '@/pages/Live';
import { Admin } from '@/pages/Admin';
import { AuthForm } from '@/pages/AuthForm';

function Shell() {
  return (
    <div className="flex min-h-screen flex-col bg-fairway-950">
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/store" element={<Store />} />
          <Route path="/store/:slug" element={<CategoryDetail />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/live" element={<Live />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/login" element={<AuthForm mode="login" />} />
          <Route path="/signup" element={<AuthForm mode="signup" />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppProvider>
  );
}
