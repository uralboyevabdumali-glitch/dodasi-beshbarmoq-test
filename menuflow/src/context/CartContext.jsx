import { createContext, useContext, useState, useEffect, useCallback } from 'react';

const CartContext = createContext(null);

function buildCartKey(menuItemId, selectedExtras = []) {
  const extraIds = selectedExtras.map((e) => e.id).sort().join(',');
  return `${menuItemId}::${extraIds}`;
}

export function CartProvider({ children }) {
  const [restaurantSlug, setRestaurantSlug] = useState(null);
  const [tableNumber, setTableNumber] = useState('');
  const [items, setItems] = useState([]);

  const initCart = useCallback((slug, initialTable = '') => {
    setRestaurantSlug(slug);
    if (initialTable) {
      setTableNumber(String(initialTable));
    }
    try {
      const saved = localStorage.getItem(`menuflow_cart_${slug}`);
      if (saved) {
        setItems(JSON.parse(saved));
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    }
  }, []);

  useEffect(() => {
    if (!restaurantSlug) return;
    try {
      localStorage.setItem(`menuflow_cart_${restaurantSlug}`, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, restaurantSlug]);

  const addItem = (menuItem, quantity = 1, selectedExtras = []) => {
    const key = buildCartKey(menuItem.id, selectedExtras);
    const extrasPrice = selectedExtras.reduce((sum, e) => sum + Number(e.price || 0), 0);
    const unitTotal = Number(menuItem.price) + extrasPrice;

    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) =>
          i.key === key ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          key,
          menuItemId: menuItem.id,
          menuItem,
          selectedExtras,
          unitPrice: unitTotal,
          quantity,
        },
      ];
    });
  };

  const updateQuantity = (key, delta) => {
    setItems((prev) =>
      prev
        .map((item) => (item.key === key ? { ...item, quantity: item.quantity + delta } : item))
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (key) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  };

  const clearCart = () => {
    setItems([]);
    if (restaurantSlug) {
      localStorage.removeItem(`menuflow_cart_${restaurantSlug}`);
    }
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        restaurantSlug,
        tableNumber,
        setTableNumber,
        items,
        totalItems,
        totalAmount,
        initCart,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
