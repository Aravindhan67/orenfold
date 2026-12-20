import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext.jsx';

const CartContext = createContext(null);
const STORAGE_KEY = 'orenfold_bag_v1';
export const FREE_SHIPPING_THRESHOLD = 1999;
export const FLAT_SHIPPING_FEE = 99;

function getItemKey(item) {
  return `${item.productId}::${item.size}::${item.color}`;
}

export function CartProvider({ children }) {
  const { user } = useAuth();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isOpen, setIsOpen] = useState(false);
  const [authPromptProduct, setAuthPromptProduct] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota issues in private browsing modes
    }
  }, [items]);

  /**
   * Adds a garment to the bag. Requires a signed-in customer account —
   * if the visitor is signed out, opens the Sign in / Create account prompt.
   */
  function addItem(product, { size, color, quantity = 1 }) {
    if (!user) {
      setAuthPromptProduct({
        name: product.name,
        image: product.colors?.find((c) => c.name === color)?.image || product.images?.[0],
        price: Number(product.price),
      });
      return false;
    }

    const chosenColor = color || product.colors?.[0]?.name || 'Standard';
    const chosenSize = size || product.sizes?.[0] || 'M';
    const variantImage =
      product.colors?.find((c) => c.name === chosenColor)?.image || product.images?.[0];

    const newItem = {
      productId: product._id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price),
      size: chosenSize,
      color: chosenColor,
      image: variantImage,
      quantity,
    };

    const key = getItemKey(newItem);
    setItems((prev) => {
      const existing = prev.find((i) => getItemKey(i) === key);
      if (existing) {
        return prev.map((i) =>
          getItemKey(i) === key ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, newItem];
    });
    setIsOpen(true);
    return true;
  }

  function updateQuantity(productId, size, color, delta) {
    const key = `${productId}::${size}::${color}`;
    setItems((prev) =>
      prev
        .map((item) =>
          getItemKey(item) === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeItem(productId, size, color) {
    const key = `${productId}::${size}::${color}`;
    setItems((prev) => prev.filter((item) => getItemKey(item) !== key));
  }

  function clearCart() {
    setItems([]);
  }

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shippingFee = itemCount === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
    const total = subtotal + shippingFee;
    const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
    const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

    return { itemCount, subtotal, shippingFee, total, remainingForFreeShipping, progressPct };
  }, [items]);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        setIsOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
        authPromptProduct,
        closeAuthPrompt: () => setAuthPromptProduct(null),
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        ...summary,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
