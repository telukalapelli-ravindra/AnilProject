import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';

const StoreContext = createContext(null);

export const StoreProvider = ({ children }) => {
  const [activePage, setActivePage] = useState('home');
  const [activeSection, setActiveSection] = useState(0); // 0=Hero, 1=Bricks, 2=Steel, 3=Cement, 4=Info/Footer
  const [products] = useState(() => api.getProducts());
  const [cart, setCart] = useState(() => api.loadCart());
  const [orders, setOrders] = useState(() => api.loadOrders());
  const [profile, setProfile] = useState(() => api.loadProfile());
  const [auth, setAuth] = useState(() => api.loadAuth());

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [estimatorOpen, setEstimatorOpen] = useState(false);

  // Always play the 3D brick opening animation when opening/refreshing the website
  const [introKey, setIntroKey] = useState(0);
  const [introActive, setIntroActive] = useState(true);
  const [homeRevealed, setHomeRevealed] = useState(false);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    api.saveCart(cart);
  }, [cart]);

  useEffect(() => {
    api.saveOrders(orders);
  }, [orders]);

  useEffect(() => {
    api.saveProfile(profile);
  }, [profile]);

  useEffect(() => {
    api.saveAuth(auth);
  }, [auth]);

  const beginHomeReveal = useCallback(() => {
    setHomeRevealed(true);
  }, []);

  const completeIntro = useCallback(() => {
    setHomeRevealed(true);
    setIntroActive(false);
  }, []);

  const replayIntro = useCallback(() => {
    setActivePage('home');
    setActiveSection(0);
    setHomeRevealed(false);
    setIntroKey((k) => k + 1);
    setIntroActive(true);
  }, []);

  const pushToast = useCallback((message, options = {}) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, message, ...options }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, options.duration || 3200);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const navigate = useCallback((page, sectionTarget = null) => {
    setActivePage(page);
    if (page === 'home') {
      if (typeof sectionTarget === 'number') {
        setActiveSection(sectionTarget);
      } else if (sectionTarget === 'category-bricks') {
        setActiveSection(1);
      } else if (sectionTarget === 'category-steel') {
        setActiveSection(2);
      } else if (sectionTarget === 'category-cement') {
        setActiveSection(3);
      } else if (sectionTarget === 'catalog-workspace') {
        setActiveSection(1);
      } else {
        setActiveSection(0);
      }
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const mergeCartEntry = (list, product, variant, qty) => {
    const safeQty = Math.max(variant?.minQty || product.minOrderQty || 1, Number(qty) || 1);
    const itemKey = `${product.id}__${variant.id}`;
    const existing = list.find((item) => item.key === itemKey);
    if (existing) {
      return list.map((item) =>
        item.key === itemKey
          ? { ...item, qty: item.qty + safeQty, unitPrice: variant.price }
          : item
      );
    }
    return [
      ...list,
      {
        key: itemKey,
        productId: product.id,
        sku: product.sku,
        name: product.name,
        category: product.category,
        categoryLabel: product.categoryLabel,
        variantId: variant.id,
        variantLabel: variant.label,
        unit: product.unitShort,
        qtyStep: product.qtyStep || 1,
        minQty: variant.minQty || product.minOrderQty || 1,
        unitPrice: variant.price,
        image: product.image,
      },
    ];
  };

  const addToCart = useCallback(
    (product, variant, qty, options = {}) => {
      const safeQty = Math.max(variant?.minQty || product.minOrderQty || 1, Number(qty) || 1);
      setCart((prev) => mergeCartEntry(prev, product, variant, safeQty));
      if (!options.silent) {
        pushToast(`Added ${safeQty.toLocaleString('en-IN')} × ${product.name}`, {
          actionLabel: 'View cart',
          onAction: () => navigate('cart'),
        });
      }
    },
    [navigate, pushToast]
  );

  const addBundleToCart = useCallback(
    (entries, message = 'Estimated material bundle added to cart') => {
      setCart((prev) =>
        entries.reduce(
          (acc, { product, variant, qty }) =>
            product && variant ? mergeCartEntry(acc, product, variant, qty) : acc,
          prev
        )
      );
      pushToast(message, {
        actionLabel: 'View cart',
        onAction: () => navigate('cart'),
      });
    },
    [navigate, pushToast]
  );

  const updateCartQty = useCallback((key, nextQty) => {
    setCart((prev) =>
      prev.map((item) =>
        item.key === key ? { ...item, qty: Math.max(item.minQty || 1, nextQty) } : item
      )
    );
  }, []);

  const removeFromCart = useCallback(
    (key) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
      pushToast('Item removed from cart');
    },
    [pushToast]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const placeOrder = useCallback(
    ({ deliveryAddress, paymentMethod, notes }) => {
      if (cart.length === 0) return null;
      const subtotal = cart.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
      const deliveryCharge = subtotal >= 40000 ? 0 : 950;
      const newOrder = {
        id: api.generateOrderId(),
        placedAt: new Date().toISOString(),
        status: 'Confirmed',
        paymentMethod: paymentMethod || 'Pay on Delivery',
        deliveryAddress: deliveryAddress || profile.siteAddress,
        estimatedDelivery: 'Within 24 to 48 hrs',
        driverNote: notes?.trim() || 'Material allocation queued at yard',
        items: cart.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          name: i.name,
          variantLabel: i.variantLabel,
          unit: i.unit,
          qty: i.qty,
          unitPrice: i.unitPrice,
          image: i.image,
        })),
        subtotal,
        deliveryCharge,
        total: subtotal + deliveryCharge,
      };
      setOrders((prev) => [newOrder, ...prev]);
      setCart([]);
      pushToast(`Order ${newOrder.id} confirmed`, {
        actionLabel: 'Track order',
        onAction: () => navigate('orders'),
      });
      return newOrder;
    },
    [cart, navigate, profile.siteAddress, pushToast]
  );

  const reorder = useCallback(
    (order) => {
      setCart((prev) => {
        let next = [...prev];
        order.items.forEach((item) => {
          const product = products.find((p) => p.id === item.productId);
          const matchedVariant =
            product?.variants.find((v) => v.id === item.variantId) ||
            product?.variants.find((v) => v.label === item.variantLabel);
          const variant = matchedVariant || {
            id: item.variantId || item.variantLabel,
            label: item.variantLabel,
            price: item.unitPrice,
            minQty: product?.minOrderQty || 1,
          };
          if (product) {
            next = mergeCartEntry(next, product, variant, item.qty);
          }
        });
        return next;
      });
      pushToast(`Items from ${order.id} added to cart`, {
        actionLabel: 'Open cart',
        onAction: () => navigate('cart'),
      });
    },
    [navigate, products, pushToast]
  );

  const updateProfile = useCallback(
    (updates) => {
      setProfile((prev) => ({ ...prev, ...updates }));
      pushToast('Profile details saved');
    },
    [pushToast]
  );

  const login = useCallback(
    (userInfo) => {
      setAuth({ isLoggedIn: true });
      if (userInfo?.name || userInfo?.email || userInfo?.phone) {
        setProfile((prev) => ({
          ...prev,
          ...(userInfo.name ? { name: userInfo.name } : {}),
          ...(userInfo.email ? { email: userInfo.email } : {}),
          ...(userInfo.phone ? { phone: userInfo.phone } : {}),
        }));
      }
      setLoginModalOpen(false);
      pushToast(`Signed in as ${userInfo?.name || profile.name}`);
    },
    [profile.name, pushToast]
  );

  const logout = useCallback(() => {
    setAuth({ isLoggedIn: false });
    pushToast('Signed out');
  }, [pushToast]);

  const cartCount = cart.length;
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0),
    [cart]
  );

  const value = useMemo(
    () => ({
      activePage,
      activeSection,
      setActiveSection,
      navigate,
      products,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      addBundleToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      orders,
      placeOrder,
      reorder,
      profile,
      updateProfile,
      auth,
      login,
      logout,
      loginModalOpen,
      setLoginModalOpen,
      estimatorOpen,
      setEstimatorOpen,
      introActive,
      introKey,
      homeRevealed,
      beginHomeReveal,
      completeIntro,
      replayIntro,
      toasts,
      dismissToast,
      pushToast,
    }),
    [
      activePage,
      activeSection,
      navigate,
      products,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      addBundleToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      orders,
      placeOrder,
      reorder,
      profile,
      updateProfile,
      auth,
      login,
      logout,
      loginModalOpen,
      estimatorOpen,
      introActive,
      introKey,
      homeRevealed,
      beginHomeReveal,
      completeIntro,
      replayIntro,
      toasts,
      dismissToast,
      pushToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
};
