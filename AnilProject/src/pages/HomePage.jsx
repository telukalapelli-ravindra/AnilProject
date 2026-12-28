import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CATEGORIES } from '../data/products';
import { BENEFITS, FAQ_ITEMS, HOW_IT_WORKS } from '../data/siteContent';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../services/api';
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CaretDownIcon,
} from '../components/Icons';
import { CategorySidebar } from '../components/CategorySidebar';
import { ProductSlideCard } from '../components/ProductSlideCard';
import { Footer } from '../components/Footer';
import './HomePage.css';

const WHEEL_THRESHOLD = 28;
const SECTION_COOLDOWN_MS = 620;
const TOTAL_SECTIONS = 5; // 0=Hero, 1=Bricks, 2=Steel, 3=Cement, 4=Yard info & footer

export const HomePage = () => {
  const {
    products,
    orders,
    navigate,
    activeSection,
    setActiveSection,
    setEstimatorOpen,
    homeRevealed,
    introActive,
    loginModalOpen,
    estimatorOpen,
  } = useStore();

  // Independent horizontal slide index per category
  const [slideIndexMap, setSlideIndexMap] = useState({
    bricks: 0,
    steel: 0,
    cement: 0,
  });
  const [openFaq, setOpenFaq] = useState(0);

  const lockUntilRef = useRef(0);
  const infoScrollRef = useRef(null);
  const touchStartRef = useRef({ x: 0, y: 0 });

  const sidebarItems = useMemo(
    () => [
      { id: 'overview', label: 'Overview', index: 0 },
      ...CATEGORIES.map((cat, i) => ({
        id: cat.id,
        label: cat.shortLabel,
        count: products.filter((p) => p.category === cat.id).length,
        index: i + 1,
      })),
      { id: 'info', label: 'Yard info', index: 4 },
    ],
    [products]
  );

  const categoryGroups = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        ...cat,
        items: products.filter((p) => p.category === cat.id),
      })),
    [products]
  );

  const goSection = useCallback(
    (next) => {
      const clamped = Math.max(0, Math.min(TOTAL_SECTIONS - 1, next));
      lockUntilRef.current = performance.now() + SECTION_COOLDOWN_MS;
      setActiveSection(clamped);
    },
    [setActiveSection]
  );

  const shiftProductSlide = useCallback(
    (catId, delta) => {
      const group = categoryGroups.find((g) => g.id === catId);
      if (!group || group.items.length === 0) return;
      const len = group.items.length;
      setSlideIndexMap((prev) => ({
        ...prev,
        [catId]: ((prev[catId] || 0) + delta + len) % len,
      }));
    },
    [categoryGroups]
  );

  const setProductSlide = useCallback((catId, idx) => {
    setSlideIndexMap((prev) => ({ ...prev, [catId]: idx }));
  }, []);

  // Scroll UP / DOWN switches between categories cleanly
  useEffect(() => {
    const onWheel = (e) => {
      if (introActive || loginModalOpen || estimatorOpen) return;
      if (Math.abs(e.deltaY) < WHEEL_THRESHOLD) return;
      // Ignore horizontal trackpad gestures
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      // Allow natural scrolling inside the Yard Info & Footer finale slide
      if (activeSection === 4 && infoScrollRef.current) {
        const el = infoScrollRef.current;
        if (e.deltaY > 0) return;
        if (el.scrollTop > 4) return;
      }

      const now = performance.now();
      if (now < lockUntilRef.current) {
        e.preventDefault();
        return;
      }

      if (e.deltaY > 0 && activeSection < TOTAL_SECTIONS - 1) {
        e.preventDefault();
        goSection(activeSection + 1);
      } else if (e.deltaY < 0 && activeSection > 0) {
        e.preventDefault();
        goSection(activeSection - 1);
      }
    };

    const onKeyDown = (e) => {
      if (introActive || loginModalOpen || estimatorOpen) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown') {
        if (activeSection < TOTAL_SECTIONS - 1) {
          e.preventDefault();
          goSection(activeSection + 1);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        if (activeSection === 4 && infoScrollRef.current && infoScrollRef.current.scrollTop > 4) {
          return;
        }
        if (activeSection > 0) {
          e.preventDefault();
          goSection(activeSection - 1);
        }
      } else if (e.key === 'ArrowRight' && activeSection >= 1 && activeSection <= 3) {
        e.preventDefault();
        shiftProductSlide(CATEGORIES[activeSection - 1].id, 1);
      } else if (e.key === 'ArrowLeft' && activeSection >= 1 && activeSection <= 3) {
        e.preventDefault();
        shiftProductSlide(CATEGORIES[activeSection - 1].id, -1);
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeSection, estimatorOpen, goSection, introActive, loginModalOpen, shiftProductSlide]);

  const handleTouchStart = (e) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (introActive || loginModalOpen || estimatorOpen) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) && activeSection >= 1 && activeSection <= 3) {
      shiftProductSlide(CATEGORIES[activeSection - 1].id, dx < 0 ? 1 : -1);
      return;
    }

    if (Math.abs(dy) > 54 && Math.abs(dy) > Math.abs(dx)) {
      if (activeSection === 4 && infoScrollRef.current) {
        if (dy < 0 || infoScrollRef.current.scrollTop > 4) return;
      }
      if (dy < 0 && activeSection < TOTAL_SECTIONS - 1) {
        goSection(activeSection + 1);
      } else if (dy > 0 && activeSection > 0) {
        goSection(activeSection - 1);
      }
    }
  };

  const recentOrders = orders.slice(0, 3);

  return (
    <div
      className={`ssc-deck-shell ${homeRevealed ? 'is-revealed' : 'is-pre-reveal'}`}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Floating / Fixed Left-Side Vertical Category Sidebar */}
      <div className="ssc-deck-sidebar ssc-reveal-item ssc-reveal-delay">
        <CategorySidebar
          items={sidebarItems}
          activeSection={activeSection}
          onSelect={goSection}
          onOpenEstimator={() => setEstimatorOpen(true)}
        />
      </div>

      {/* Vertical Category Track: Scroll up / down moves cleanly between sections */}
      <div
        className="ssc-deck-track"
        style={{ transform: `translate3d(0, -${activeSection * 100}%, 0)` }}
      >
        {/* SECTION 0: Hero over Live Ambient 3D Brick Background (no static brick image box) */}
        <section className="ssc-deck-slide ssc-hero-slide" aria-label="Overview">
          <div className="ssc-deck-inner">
            <div className="ssc-hero-copy ssc-reveal-item">
              <p className="caption-3 ssc-accent-text ssc-hero-eyebrow">
                Shri Someshwara Constructions
              </p>
              <h1 className="heading-1 ssc-hero-title">
                Building materials
                <br />
                straight from the yard
              </h1>
              <p className="body-3 ssc-hero-sub">
                Kiln fired bricks, Fe 550D TMT bars, and fresh weekly cement stock at clear
                lot rates. Scroll down to move across categories and use arrow buttons to
                step through each product.
              </p>
              <div className="ssc-hero-action">
                <button
                  type="button"
                  className="btn btn-primary button-md"
                  onClick={() => goSection(1)}
                >
                  Browse materials
                </button>
              </div>
              <p className="caption-1 ssc-hero-proof">
                IS certified stock across bricks, steel rods, and cement. Free local
                dispatch on orders above ₹40,000.
              </p>
            </div>

            <button
              type="button"
              className="ssc-scroll-cue caption-4 ssc-reveal-item ssc-reveal-delay"
              onClick={() => goSection(1)}
            >
              <span>Scroll down for Bricks and blocks</span>
              <ArrowDownIcon size={15} />
            </button>
          </div>
        </section>

        {/* SECTIONS 1, 2, 3: Category Slides with Left / Right Arrow Product Carousel */}
        {categoryGroups.map((group, catIdx) => {
          const activeSlide = slideIndexMap[group.id] || 0;
          const totalSlides = group.items.length;
          return (
            <section
              key={group.id}
              id={`category-${group.id}`}
              className="ssc-deck-slide ssc-cat-slide"
              aria-label={group.label}
            >
              <div className="ssc-deck-inner">
                {/* Category Header + Arrow Slide Controls */}
                <div className="ssc-cat-topbar">
                  <div>
                    <p className="caption-3 ssc-accent-text">
                      Category {catIdx + 1} of {categoryGroups.length}
                    </p>
                    <h2 className="heading-3">{group.label}</h2>
                    <p className="body-6 ssc-muted">{group.tagline}</p>
                  </div>

                  <div className="ssc-carousel-controls" aria-label={`${group.label} slides`}>
                    <button
                      type="button"
                      className="ssc-arrow-btn"
                      onClick={() => shiftProductSlide(group.id, -1)}
                      aria-label={`Previous ${group.shortLabel} product`}
                    >
                      <ArrowLeftIcon size={18} weight="bold" />
                    </button>

                    <div className="ssc-slide-status">
                      <span className="body-4 data-code">
                        {activeSlide + 1} / {totalSlides}
                      </span>
                      <div className="ssc-slide-dots">
                        {group.items.map((p, idx) => (
                          <button
                            key={p.id}
                            type="button"
                            className={`ssc-dot ${idx === activeSlide ? 'is-active' : ''}`}
                            aria-label={`Show ${p.name}`}
                            aria-current={idx === activeSlide ? 'true' : undefined}
                            onClick={() => setProductSlide(group.id, idx)}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="ssc-arrow-btn"
                      onClick={() => shiftProductSlide(group.id, 1)}
                      aria-label={`Next ${group.shortLabel} product`}
                    >
                      <ArrowRightIcon size={18} weight="bold" />
                    </button>
                  </div>
                </div>

                {/* Horizontal Product Slide Track */}
                <div className="ssc-carousel-viewport">
                  <div
                    className="ssc-carousel-track"
                    style={{ transform: `translate3d(-${activeSlide * 100}%, 0, 0)` }}
                  >
                    {group.items.map((product) => (
                      <div key={product.id} className="ssc-carousel-pane">
                        <ProductSlideCard product={product} />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="ssc-cat-footrow">
                  <span className="caption-5 ssc-muted">
                    Use left and right arrows to view products in {group.label.toLowerCase()}
                  </span>
                  <button
                    type="button"
                    className="ssc-next-cat-btn caption-4"
                    onClick={() => goSection(catIdx + 2)}
                  >
                    <span>
                      {catIdx < categoryGroups.length - 1
                        ? `Next: ${categoryGroups[catIdx + 1].label}`
                        : 'Yard info and FAQ'}
                    </span>
                    <ArrowDownIcon size={13} />
                  </button>
                </div>
              </div>
            </section>
          );
        })}

        {/* SECTION 4: Scrollable Yard Info, Orders Snapshot, FAQ & Footer */}
        <section
          ref={infoScrollRef}
          className="ssc-deck-slide ssc-info-slide"
          aria-label="Yard info, FAQ, and footer"
        >
          <div className="ssc-deck-inner ssc-info-inner">
            <div className="ssc-info-block">
              <p className="caption-3 ssc-accent-text">Why contractors order direct</p>
              <h2 className="heading-3">Yard quality before loading</h2>
              <div className="ssc-grid-4">
                {BENEFITS.map((item) => (
                  <article key={item.title} className="ssc-info-card">
                    <h3 className="title-2">{item.title}</h3>
                    <p className="body-6 ssc-muted">{item.detail}</p>
                  </article>
                ))}
              </div>
            </div>

            <div className="ssc-info-block">
              <p className="caption-3 ssc-accent-text">How it works</p>
              <h2 className="heading-3">From list to site unloading</h2>
              <div className="ssc-grid-3">
                {HOW_IT_WORKS.map((item) => (
                  <article key={item.step} className="ssc-info-card">
                    <span className="caption-3 data-code ssc-accent-text">{item.step}</span>
                    <h3 className="title-2">{item.title}</h3>
                    <p className="body-6 ssc-muted">{item.detail}</p>
                  </article>
                ))}
              </div>
            </div>

            {recentOrders.length > 0 && (
              <div className="ssc-info-block">
                <div className="ssc-orders-head">
                  <div>
                    <p className="caption-3 ssc-accent-text">Dispatch tracking</p>
                    <h2 className="heading-3">Recent orders</h2>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline button-sm"
                    onClick={() => navigate('orders')}
                  >
                    View all orders
                  </button>
                </div>
                <div className="ssc-order-strip">
                  {recentOrders.map((order) => (
                    <button
                      key={order.id}
                      type="button"
                      className="ssc-order-row-card"
                      onClick={() => navigate('orders')}
                    >
                      <span className="body-4 data-code">{order.id}</span>
                      <span className="body-6 ssc-muted ssc-order-desc">
                        {order.items
                          .map((i) => `${i.qty.toLocaleString('en-IN')} × ${i.name}`)
                          .join(', ')}
                      </span>
                      <span
                        className={`caption-3 ${
                          order.status === 'Dispatched' ? 'ssc-accent-text' : 'ssc-muted'
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="body-4 tabular">{formatINR(order.total)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="ssc-info-block">
              <p className="caption-3 ssc-accent-text">Questions</p>
              <h2 className="heading-3">Frequently asked</h2>
              <div className="ssc-faq-list">
                {FAQ_ITEMS.map((item, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={item.q} className="ssc-faq-item">
                      <button
                        type="button"
                        className="ssc-faq-trigger title-3"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      >
                        <span>{item.q}</span>
                        <CaretDownIcon
                          size={18}
                          className={`ssc-faq-icon ${isOpen ? 'is-open' : ''}`}
                        />
                      </button>
                      {isOpen && <p className="body-6 ssc-muted ssc-faq-answer">{item.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <Footer />
        </section>
      </div>
    </div>
  );
};
