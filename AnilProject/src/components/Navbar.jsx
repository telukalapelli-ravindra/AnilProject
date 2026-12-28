import { useEffect, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { BrandBrickMark, CartIcon } from './Icons';
import './Navbar.css';

export const Navbar = () => {
  const { activePage, navigate, cartCount, orders, auth, logout, setLoginModalOpen } =
    useStore();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const handleNav = (page) => {
    setMenuOpen(false);
    navigate(page);
  };

  const handleAuthAction = () => {
    setMenuOpen(false);
    if (auth.isLoggedIn) {
      logout();
    } else {
      setLoginModalOpen(true);
    }
  };

  const activeOrdersCount = orders.filter((o) => o.status !== 'Delivered').length;

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'orders', label: 'Orders', count: activeOrdersCount },
    { id: 'cart', label: 'Cart', count: cartCount },
    { id: 'profile', label: 'Profile' },
  ];

  return (
    <>
      <header className="ssc-nav-wrap">
        <div className="ssc-nav-bar">
          <button
            type="button"
            className="ssc-brand"
            onClick={() => handleNav('home')}
            aria-label="Shri Someshwara Constructions home"
          >
            <BrandBrickMark size={26} />
            <span className="ssc-brand-name title-4">Shri Someshwara</span>
          </button>

          <nav className="ssc-nav-links" aria-label="Primary navigation">
            {navItems.map(({ id, label, count }) => (
              <button
                key={id}
                type="button"
                className={`ssc-nav-link title-4 ${activePage === id ? 'is-active' : ''}`}
                onClick={() => handleNav(id)}
                aria-current={activePage === id ? 'page' : undefined}
              >
                <span>{label}</span>
                {typeof count === 'number' && count > 0 && (
                  <span className={`ssc-nav-count data-code caption-4 ${id === 'cart' ? 'is-accent' : ''}`}>
                    {count}
                  </span>
                )}
              </button>
            ))}

            <button
              type="button"
              className={`ssc-auth-btn button-sm ${auth.isLoggedIn ? 'is-logout' : 'is-login'}`}
              onClick={handleAuthAction}
            >
              {auth.isLoggedIn ? 'Logout' : 'Login'}
            </button>
          </nav>

          <div className="ssc-mobile-controls">
            <button
              type="button"
              className="ssc-mobile-cart"
              onClick={() => handleNav('cart')}
              aria-label={`Cart (${cartCount})`}
            >
              <CartIcon size={18} weight="regular" />
              {cartCount > 0 && (
                <span className="ssc-mobile-badge data-code caption-3">{cartCount}</span>
              )}
            </button>

            <button
              type="button"
              className={`ssc-burger ${menuOpen ? 'is-open' : ''}`}
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              <span className="ssc-burger-line" />
              <span className="ssc-burger-line" />
            </button>
          </div>
        </div>
      </header>

      {/* Full height blurred mobile navigation panel (B7) */}
      <div
        className={`ssc-mobile-panel ${menuOpen ? 'is-open' : ''}`}
        aria-hidden={!menuOpen}
      >
        <nav className="ssc-mobile-nav" aria-label="Mobile navigation">
          {navItems.map(({ id, label, count }, i) => (
            <button
              key={id}
              type="button"
              className={`ssc-mobile-link heading-4 ${activePage === id ? 'is-active' : ''}`}
              style={{ transitionDelay: menuOpen ? `${Math.min(i * 60, 300)}ms` : '0ms' }}
              onClick={() => handleNav(id)}
              tabIndex={menuOpen ? 0 : -1}
            >
              <span>{label}</span>
              {typeof count === 'number' && count > 0 && (
                <span className="ssc-mobile-count data-code title-3">{count}</span>
              )}
            </button>
          ))}
          <button
            type="button"
            className="ssc-mobile-link ssc-mobile-auth heading-4"
            style={{ transitionDelay: menuOpen ? '240ms' : '0ms' }}
            onClick={handleAuthAction}
            tabIndex={menuOpen ? 0 : -1}
          >
            {auth.isLoggedIn ? 'Logout' : 'Login'}
          </button>
        </nav>
      </div>
    </>
  );
};
