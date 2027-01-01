
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const ShopContext = createContext(null);

function loadSaved(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function normalizeMeasurements(measurements) {
  if (!measurements || typeof measurements !== "object") {
    return {};
  }

  return Object.fromEntries(
    Object.entries(measurements)
      .filter(
        ([, value]) =>
          value !== "" && value !== null && value !== undefined
      )
      .sort(([a], [b]) => a.localeCompare(b))
  );
}

function sameMeasurements(first, second) {
  return (
    JSON.stringify(normalizeMeasurements(first)) ===
    JSON.stringify(normalizeMeasurements(second))
  );
}

function isSameCartVariant(item, product) {
  return (
    String(item.id) === String(product.id) &&
    (item.selectedSize || "") === (product.selectedSize || "") &&
    (item.selectedColor || "") === (product.selectedColor || "") &&
    (item.selectedMaterial || "") ===
      (product.selectedMaterial || "") &&
    sameMeasurements(item.measurements, product.measurements)
  );
}

export function ShopProvider({ children }) {
  const [cart, setCart] = useState(() =>
    loadSaved("bashie-cart")
  );

  const [wishlist, setWishlist] = useState(() =>
    loadSaved("bashie-wishlist")
  );

  const [cartToast, setCartToast] = useState(null);

  useEffect(() => {
    localStorage.setItem("bashie-cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("bashie-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  function addToCart(product) {
    const newProduct = {
      ...product,
      measurements: normalizeMeasurements(product.measurements),
      quantity: Math.max(1, Number(product.quantity) || 1),
      availableStock: Number(product.availableStock ?? 0),
    };

    const existing = cart.find((item) =>
      isSameCartVariant(item, newProduct)
    );

    const existingQuantity = existing
      ? Number(existing.quantity || 0)
      : 0;

    const availableStock = newProduct.availableStock;

    if (existingQuantity + newProduct.quantity > availableStock) {
      return {
        success: false,
        message: `Only ${Math.max(
          0,
          availableStock - existingQuantity
        )} more item(s) available ♡`,
      };
    }

    setCart((current) => {
      const matchingItem = current.find((item) =>
        isSameCartVariant(item, newProduct)
      );

      if (matchingItem) {
        return current.map((item) =>
          isSameCartVariant(item, newProduct)
            ? {
                ...item,
                availableStock,
                quantity: item.quantity + newProduct.quantity,
              }
            : item
        );
      }

      return [...current, newProduct];
    });

    setCartToast({
      id: Date.now(),
      name: product.name,
      image: product.image,
    });

    return { success: true };
  }

  const clearCart = useCallback(() => {
    setCart([]);
    setCartToast(null);
  }, []);

  const clearCartToast = useCallback(() => {
    setCartToast(null);
  }, []);

  function removeFromCart(
    id,
    selectedSize,
    selectedColor,
    selectedMaterial,
    measurements
  ) {
    setCart((current) =>
      current.filter(
        (item) =>
          !(
            String(item.id) === String(id) &&
            (item.selectedSize || "") === (selectedSize || "") &&
            (item.selectedColor || "") === (selectedColor || "") &&
            (item.selectedMaterial || "") ===
              (selectedMaterial || "") &&
            sameMeasurements(item.measurements, measurements)
          )
      )
    );
  }

  function changeQuantity(
    id,
    amount,
    selectedSize,
    selectedColor,
    selectedMaterial,
    measurements
  ) {
    setCart((current) =>
      current
        .map((item) => {
          const matches =
            String(item.id) === String(id) &&
            (item.selectedSize || "") === (selectedSize || "") &&
            (item.selectedColor || "") === (selectedColor || "") &&
            (item.selectedMaterial || "") ===
              (selectedMaterial || "") &&
            sameMeasurements(item.measurements, measurements);

          if (!matches) return item;

          const nextQuantity = item.quantity + amount;
          const stock = Number(item.availableStock ?? Infinity);

          if (nextQuantity > stock) return item;

          return {
            ...item,
            quantity: nextQuantity,
          };
        })
        .filter((item) => item.quantity > 0)
    );
  }

  function toggleWishlist(product) {
    setWishlist((current) =>
      current.some(
        (item) => String(item.id) === String(product.id)
      )
        ? current.filter(
            (item) => String(item.id) !== String(product.id)
          )
        : [...current, product]
    );
  }

  const cartCount = cart.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  return (
    <ShopContext.Provider
      value={{
        cart,
        wishlist,
        cartCount,
        cartTotal,
        cartToast,
        addToCart,
        clearCart,
        clearCartToast,
        removeFromCart,
        changeQuantity,
        toggleWishlist,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
}

export function useShop() {
  const context = useContext(ShopContext);

  if (!context) {
    throw new Error("useShop must be used inside ShopProvider");
  }

  return context;
}
