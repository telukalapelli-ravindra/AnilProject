import { StoreProvider, useStore } from './context/StoreContext';
import { BrickStage3D } from './components/BrickStage3D';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { EstimatorModal } from './components/EstimatorModal';
import { ToastStack } from './components/ToastStack';
import { HomePage } from './pages/HomePage';
import { CartPage } from './pages/CartPage';
import { OrdersPage } from './pages/OrdersPage';
import { ProfilePage } from './pages/ProfilePage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';

const AppShell = () => {
  const {
    activePage,
    activeSection,
    introActive,
    introKey,
    beginHomeReveal,
    completeIntro,
  } = useStore();

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <HomePage />;
      case 'cart':
        return <CartPage />;
      case 'orders':
        return <OrdersPage />;
      case 'profile':
        return <ProfilePage />;
      case 'login':
        return <LoginPage />;
      case 'signup':
        return <SignupPage />;
      case 'privacy':
        return <LegalPage docKey="privacy" />;
      case 'terms':
        return <LegalPage docKey="terms" />;
      default:
        return <NotFoundPage />;
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link button-sm">
        Skip to content
      </a>

      {/* Always-mounted 3D Brick: plays full-screen intro, then stays smoothly in background */}
      <BrickStage3D
        introActive={introActive}
        introKey={introKey}
        activeSection={activeSection}
        isHome={activePage === 'home'}
        onRevealStart={beginHomeReveal}
        onIntroComplete={completeIntro}
      />

      <Navbar />
      <main id="main-content" style={{ position: 'relative', zIndex: 1 }}>
        {renderPage()}
      </main>
      {activePage !== 'home' && activePage !== 'login' && activePage !== 'signup' && (
        <div style={{ position: 'relative', zIndex: 1 }}>
          <Footer />
        </div>
      )}
      <EstimatorModal />
      <ToastStack />
    </>
  );
};

export function App() {
  return (
    <StoreProvider>
      <AppShell />
    </StoreProvider>
  );
}

export default App;
