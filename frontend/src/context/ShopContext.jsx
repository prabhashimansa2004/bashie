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
    setCart((current) => {
      const existing = current.find(
        (item) =>
          item.id === product.id &&
          item.selectedSize === product.selectedSize &&
          item.selectedColor === product.selectedColor
      );

      if (existing) {
        return current.map((item) =>
          item === existing
            ? {
                ...item,
                quantity: item.quantity + (product.quantity || 1),
              }
            : item
        );
      }

      return [
        ...current,
        {
          ...product,
          quantity: product.quantity || 1,
        },
      ];
    });

    setCartToast({
      id: Date.now(),
      name: product.name,
      image: product.image,
    });
  }

  const clearCartToast = useCallback(() => {
    setCartToast(null);
  }, []);

  function removeFromCart(id, selectedSize, selectedColor) {
    setCart((current) =>
      current.filter(
        (item) =>
          !(
            item.id === id &&
            item.selectedSize === selectedSize &&
            item.selectedColor === selectedColor
          )
      )
    );
  }

  function changeQuantity(id, amount, selectedSize, selectedColor) {
    setCart((current) =>
      current
        .map((item) =>
          item.id === id &&
          item.selectedSize === selectedSize &&
          item.selectedColor === selectedColor
            ? {
                ...item,
                quantity: item.quantity + amount,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function toggleWishlist(product) {
    setWishlist((current) =>
      current.some((item) => item.id === product.id)
        ? current.filter((item) => item.id !== product.id)
        : [...current, product]
    );
  }

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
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