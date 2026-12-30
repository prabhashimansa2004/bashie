import { useEffect, useState } from "react";
import {
  Heart,
  Search,
  ShoppingBag,
  CheckCircle2,
  X,
  ArrowRight,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./Shop.css";
import { useShop } from "../context/ShopContext.jsx";
import { supabase } from "../supabase.js";

function Shop() {
  const {
    addToCart,
    toggleWishlist,
    wishlist,
    cartCount,
    cartToast,
    clearCartToast,
  } = useShop();

  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Automatically hide notification
  useEffect(() => {
    if (!cartToast) return;

    const timer = setTimeout(() => {
      clearCartToast();
    }, 3500);

    return () => clearTimeout(timer);
  }, [cartToast, clearCartToast]);

  // Fetch products from Supabase
  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      setLoading(true);
      setError("");

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

      if (!isMounted) return;

      if (error) {
        console.error("Product loading error:", error.message);
        setError("Couldn't load products. Please try again ♡");
        setLoading(false);
        return;
      }

      setProducts(data || []);
      setLoading(false);
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Search and category filtering
  const filteredProducts = products.filter((product) => {
    const productName = (product.name || "").toLowerCase();
    const productCategory = (product.category || "").toLowerCase();
    const searchValue = search.toLowerCase();

    const matchesCategory =
      category === "All" || product.category === category;

    const matchesSearch =
      productName.includes(searchValue) ||
      productCategory.includes(searchValue);

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="shop-page">

      {/* Add to Bag Notification */}
      {cartToast && (
        <div
          key={cartToast.id}
          role="status"
          aria-live="polite"
          style={{
            position: "fixed",
            top: "22px",
            right: "22px",
            zIndex: 9999,
            width: "min(370px, calc(100vw - 32px))",
            background: "#fff",
            border: "1px solid #f0d9e4",
            borderRadius: "16px",
            padding: "15px",
            boxShadow: "0 10px 35px rgba(126, 75, 99, 0.16)",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            animation: "bashieToastIn 0.3s ease",
          }}
        >
          <div
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              background: "#fcecf3",
              color: "#bd7897",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <CheckCircle2 size={23} />
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                color: "#a96988",
                fontSize: "13px",
                fontWeight: 700,
                marginBottom: "4px",
              }}
            >
              Added to Bag! ♡
            </div>

            <div
              style={{
                color: "#927b88",
                fontSize: "12px",
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {cartToast.name} was added successfully.
            </div>

            <Link
              to="/cart"
              onClick={clearCartToast}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "5px",
                marginTop: "9px",
                color: "#b66e90",
                fontSize: "12px",
                fontWeight: 700,
                textDecoration: "none",
              }}
            >
              View My Bag
              <ArrowRight size={14} />
            </Link>
          </div>

          <button
            type="button"
            onClick={clearCartToast}
            aria-label="Dismiss notification"
            style={{
              border: "none",
              background: "transparent",
              color: "#b99baa",
              cursor: "pointer",
              padding: "5px",
              alignSelf: "flex-start",
            }}
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Quick Navigation */}
      <div className="shop-quick-links">
        <Link to="/">♡ Home</Link>

        <Link to="/wishlist">
          ♡ My Wishlist
        </Link>

        <Link
          to="/cart"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "7px",
          }}
        >
          <ShoppingBag size={17} />
          My Bag

          <span
            style={{
              minWidth: "21px",
              height: "21px",
              padding: "0 6px",
              borderRadius: "50px",
              background: cartCount > 0 ? "#c982a2" : "#f5e7ee",
              color: cartCount > 0 ? "#fff" : "#a78395",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "11px",
              fontWeight: 700,
            }}
          >
            {cartCount}
          </span>
        </Link>
      </div>

      {/* Shop Heading */}
      <div className="shop-heading">
        <p>♡ FIND YOUR FAVOURITES ♡</p>

        <h1>
          Shop All the <span>Cute Things</span>
        </h1>

        <p>
          Pretty pieces for every mood, moment and style.
        </p>
      </div>

      {/* Search and Category Filters */}
      <div className="shop-controls">
        <div className="shop-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search cute finds..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="shop-filters">
          {["All", "Dresses", "Tops", "Accessories"].map((item) => (
            <button
              key={item}
              type="button"
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="no-products">
          Loading your cute finds... ♡
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="no-products">
          <p>{error}</p>

          <button
            type="button"
            className="shop-add-button"
            onClick={() => window.location.reload()}
          >
            Try Again
          </button>
        </div>
      )}

      {/* Product Cards */}
      {!loading && !error && (
        <div className="shop-products">
          {filteredProducts.map((product) => {
            const isWishlisted = wishlist.some(
              (item) => item.id === product.id
            );

            return (
              <div className="shop-product-card" key={product.id}>

                {/* Product Image and Wishlist */}
                <div className="shop-product-image">
                  <Link to={`/product/${product.id}`}>
                    <img
                      src={product.image}
                      alt={product.name}
                    />
                  </Link>

                  <button
                    type="button"
                    aria-label={`Toggle wishlist for ${product.name}`}
                    aria-pressed={isWishlisted}
                    onClick={() => toggleWishlist(product)}
                    style={{
                      color: isWishlisted ? "#e65b93" : "#333",
                    }}
                  >
                    <Heart
                      size={19}
                      fill={
                        isWishlisted ? "currentColor" : "none"
                      }
                    />
                  </button>
                </div>

                {/* Product Information */}
                <h3>
                  <Link
                    to={`/product/${product.id}`}
                    style={{
                      color: "inherit",
                      textDecoration: "none",
                    }}
                  >
                    {product.name}
                  </Link>
                </h3>

                <p>
                  Rs. {Number(product.price).toLocaleString("en-LK")}
                </p>

                {/* Add to Bag */}
                <button
                  type="button"
                  className="shop-add-button"
                  onClick={() => addToCart(product)}
                >
                  <ShoppingBag size={16} />
                  Add to Bag
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* No Products Found */}
      {!loading && !error && filteredProducts.length === 0 && (
        <p className="no-products">
          No cute finds matched your search ♡
        </p>
      )}

      <style>
        {`
          @keyframes bashieToastIn {
            from {
              opacity: 0;
              transform: translateY(-12px);
            }

            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
        `}
      </style>

    </div>
  );
}

export default Shop;