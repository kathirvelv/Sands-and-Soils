import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getLinePrice, PRODUCTS } from '../data/products';
import { calculateDeliveryQuote } from '../data/deliveryZones';

const CartContext = createContext(null);

const STORAGE_KEY = 'sands_soils_load_v1';

const defaultDeliveryState = {
  zip: '27703',
  mode: 'delivery', // 'delivery' | 'pickup'
  date: '',
  window: 'Morning (8:00 AM – 12:00 PM)',
  surface: 'Gravel driveway',
  instructions: '',
  gateCode: '',
  overheadClearance: true,
  acceptWaiver: false,
  paymentMethod: 'Card by phone',
  name: '',
  phone: '',
  email: '',
  streetAddress: '',
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items)) return parsed.items;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  const [delivery, setDelivery] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.delivery) return { ...defaultDeliveryState, ...parsed.delivery };
      }
    } catch {
      // ignore
    }
    return defaultDeliveryState;
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, delivery }));
    } catch {
      // ignore quota errors
    }
  }, [items, delivery]);

  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.__sandsToastTimer);
    window.__sandsToastTimer = window.setTimeout(() => setToast(null), 3000);
  };

  const addItem = (productId, qty = 1, openDrawer = false) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const minQty = product.minOrder || (product.unit === 'yd³' ? (product.priceHalf ? 0.5 : 1) : 1);
    const safeQty = Math.max(minQty, Number(qty) || minQty);

    setItems((prev) => {
      const existing = prev.find((it) => it.productId === productId);
      if (existing) {
        return prev.map((it) =>
          it.productId === productId ? { ...it, quantity: Number((it.quantity + safeQty).toFixed(1)) } : it
        );
      }
      return [...prev, { productId, quantity: Number(safeQty.toFixed(1)) }];
    });

    showToast(`Added ${safeQty} ${product.unit} of ${product.name}`);
    if (openDrawer) setIsDrawerOpen(true);
  };

  const updateItemQty = (productId, nextQty) => {
    const numeric = Number(nextQty);
    if (numeric <= 0) {
      removeItem(productId);
      return;
    }
    setItems((prev) =>
      prev.map((it) => (it.productId === productId ? { ...it, quantity: Number(numeric.toFixed(1)) } : it))
    );
  };

  const removeItem = (productId) => {
    setItems((prev) => prev.filter((it) => it.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const updateDelivery = (patch) => {
    setDelivery((prev) => ({ ...prev, ...patch }));
  };

  const detailedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = PRODUCTS.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          ...item,
          product,
          lineTotal: getLinePrice(product, item.quantity),
          estWeightTons: Number((item.quantity * (product.weightTonsPerYard || 1)).toFixed(2)),
        };
      })
      .filter(Boolean);
  }, [items]);

  const totals = useMemo(() => {
    const subtotal = detailedItems.reduce((sum, it) => sum + it.lineTotal, 0);
    const bulkItems = detailedItems.filter((it) => it.product.unit === 'yd³');
    const totalYards = Number(bulkItems.reduce((sum, it) => sum + it.quantity, 0).toFixed(1));
    const totalWeightTons = Number(detailedItems.reduce((sum, it) => sum + it.estWeightTons, 0).toFixed(2));
    const distinctBulkMaterials = bulkItems.length;
    const itemCount = detailedItems.length;

    // Each distinct bulk material needs its own truck bed (or split into max 18-yd tandem loads)
    const requiredLoads = bulkItems.reduce((loads, it) => {
      return loads + Math.max(1, Math.ceil(it.quantity / 18));
    }, 0);

    const meetsDeliveryMin = totalYards >= 3;
    const deliveryQuote = calculateDeliveryQuote({
      zip: delivery.zip,
      totalYards,
      loadCount: Math.max(1, requiredLoads),
    });

    const deliveryFee =
      delivery.mode === 'delivery' && meetsDeliveryMin && deliveryQuote.eligible
        ? deliveryQuote.totalFee
        : 0;

    return {
      subtotal,
      totalYards,
      totalWeightTons,
      distinctBulkMaterials,
      itemCount,
      requiredLoads,
      meetsDeliveryMin,
      deliveryQuote,
      deliveryFee,
      estimatedTotal: subtotal + deliveryFee,
      hasMultipleMaterials: distinctBulkMaterials > 1,
    };
  }, [detailedItems, delivery.zip, delivery.mode]);

  const submitOrder = (orderDetails) => {
    const orderNumber = `SS-${Math.floor(100000 + Math.random() * 900000)}`;
    const snapshot = {
      orderNumber,
      submittedAt: new Date().toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      }),
      items: detailedItems,
      delivery: { ...delivery, ...orderDetails },
      totals,
    };
    setLastOrder(snapshot);
    setItems([]);
    showToast(`Order request ${orderNumber} saved!`);
    return snapshot;
  };

  return (
    <CartContext.Provider
      value={{
        items: detailedItems,
        totals,
        delivery,
        updateDelivery,
        addItem,
        updateItemQty,
        removeItem,
        clearCart,
        isDrawerOpen,
        setIsDrawerOpen,
        submitOrder,
        lastOrder,
        setLastOrder,
        toast,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
