
import { useEffect, useMemo, useState } from "react";
import {
  Heart,
  Search,
  ShoppingBag,
  CheckCircle2,
  X,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./Shop.css";
import { useShop } from "../context/ShopContext.jsx";
import { supabase } from "../supabase.js";

const CATEGORY_CONFIG = [
  {
    label: "Dresses",
    matches: ["dress", "dresses"],
  },
  {
    label: "Tops",
    matches: ["top", "tops", "blouse", "blouses"],
  },
  {
    label: "Jeans",
    matches: ["jean", "jeans", "denim", "denims"],
  },
  {
    label: "Skirts",
    matches: ["skirt", "skirts"],
  },
];

const NEW_ARRIVAL_NAMES = [
  "Pink Petal Ruffle Dress",
  "Mint Cloud Cozy Top",
  "Soft Summer Dress",
];

function normalizeCategory(category) {
  return (category || "").trim().toLowerCase();
}

function getCategoryLabel(category) {
  const normalized = normalizeCategory(category);

  const matched = CATEGORY_CONFIG.find((item) =>
    item.matches.includes(normalized)
  );

  return matched?.label || null;
}

function isNewArrival(product) {
  return NEW_ARRIVAL_NAMES.includes(product.name);
}

function Shop() {
  const {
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

  useEffect(() => {
    if (!cartToast) return;

    const timer = setTimeout(() => {
      clearCartToast();
    }, 3500);

    return () => clearTimeout(timer);
  }, [cartToast, clearCartToast]);

  useEffect(() => {
    let isMounted = true;

    async function fetchProducts() {
      setLoading(true);
      setError("");

      const { data, error: fetchError } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

      if (!isMounted) return;

      if (fetchError) {
        console.error("Product loading error:", fetchError.message);
        setError("Couldn't load products. Please try again ♡");
        setLoading(false);
        return;
      }

      // Display only the four approved clothing categories.
      const clothingProducts = (data || []).filter(
        (product) => getCategoryLabel(product.category) !== null
      );

      setProducts(clothingProducts);
      setLoading(false);
    }

    fetchProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    let result = products.filter((product) => {
      const productName = (product.name || "").toLowerCase();
      const productCategory = getCategoryLabel(product.category) || "";

      const matchesSearch =
        productName.includes(searchValue) ||
        productCategory.toLowerCase().includes(searchValue);

      const matchesCategory =
        category === "All" ||
        (category === "New Arrivals"
          ? isNewArrival(product)
          : getCategoryLabel(product.category) === category);

      return matchesSearch && matchesCategory;
    });

    if (category === "New Arrivals") {
      result = [...result].sort(
        (a, b) =>
          NEW_ARRIVAL_NAMES.indexOf(a.name) -
          NEW_ARRIVAL_NAMES.indexOf(b.name)
      );
    }

    return result;
  }, [products, category, search]);

  return (
    <div className="shop-page">
      {cartToast && (
        <div
          key={cartToast.id}
          role="status"
          aria-live="polite"
          className="shop-toast"
        >
          <div className="shop-toast-icon">
            <CheckCircle2 size={23} />
          </div>

          <div className="shop-toast-content">
            <div className="shop-toast-title">
              Added to Bag! ♡
            </div>

            <div className="shop-toast-description">
              {cartToast.name} was added successfully.
            </div>

            <Link
              to="/cart"
              onClick={clearCartToast}
              className="shop-toast-link"
            >
              View My Bag
              <ArrowRight size={14} />
            </Link>
          </div>

          <button
            type="button"
            onClick={clearCartToast}
            aria-label="Dismiss notification"
            className="shop-toast-close"
          >
            <X size={17} />
          </button>
        </div>
      )}

      <div className="shop-quick-links">
        <Link to="/">♡ Home</Link>

        <Link to="/wishlist">
          <Heart size={16} />
          My Wishlist
        </Link>

        <Link to="/cart" className="shop-bag-link">
          <ShoppingBag size={17} />
          My Bag
          <span className="shop-cart-count">{cartCount}</span>
        </Link>
      </div>

      <div className="shop-heading">
        <p>♡ FIND YOUR FAVOURITES ♡</p>

        <h1>
          A Little Something <span>Lovely</span>
        </h1>

        <p>
          Discover pretty clothing pieces made for your everyday moments.
        </p>
      </div>

      <section className="shop-category-section">
        <div className="shop-section-heading">
          <div>
            <span>FIND YOUR STYLE</span>
            <h2>Shop by Category</h2>
          </div>
        </div>

        <div className="shop-category-tabs">
          <button
            type="button"
            className={category === "All" ? "active" : ""}
            onClick={() => setCategory("All")}
          >
            All
          </button>

          {CATEGORY_CONFIG.map((item) => (
            <button
              key={item.label}
              type="button"
              className={category === item.label ? "active" : ""}
              onClick={() => setCategory(item.label)}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            className={category === "New Arrivals" ? "active" : ""}
            onClick={() => setCategory("New Arrivals")}
          >
            <Sparkles size={15} />
            New Arrivals
          </button>
        </div>
      </section>

      <div className="shop-controls">
        <div className="shop-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search your favourite clothing..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button
              type="button"
              className="shop-clear-search"
              onClick={() => setSearch("")}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="shop-results-heading">
        <div>
          <span>
            {category === "New Arrivals"
              ? "JUST ARRIVED ♡"
              : "MADE FOR YOUR STYLE"}
          </span>

          <h2>
            {category === "All"
              ? "All Our Lovely Finds"
              : category}
          </h2>
        </div>

        {!loading && !error && (
          <p>
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "piece" : "pieces"}
          </p>
        )}
      </div>

      {loading && (
        <div className="no-products">
          Loading your cute finds... ♡
        </div>
      )}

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

      {!loading && !error && filteredProducts.length > 0 && (
        <div className="shop-products">
          {filteredProducts.map((product) => {
            const isWishlisted = wishlist.some(
              (item) => Number(item.id) === Number(product.id)
            );

            const newArrival = isNewArrival(product);

            return (
              <div className="shop-product-card" key={product.id}>
                <div className="shop-product-image">
                  <Link to={`/product/${product.id}`}>
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />
                  </Link>

                  {newArrival && (
                    <span className="shop-new-badge">
                      NEW IN ♡
                    </span>
                  )}

                  <button
                    type="button"
                    className="shop-wishlist-button"
                    aria-label={`Toggle wishlist for ${product.name}`}
                    aria-pressed={isWishlisted}
                    onClick={() => toggleWishlist(product)}
                  >
                    <Heart
                      size={19}
                      fill={isWishlisted ? "currentColor" : "none"}
                    />
                  </button>
                </div>

                <div className="shop-product-info">
                  <span className="shop-product-category">
                    {getCategoryLabel(product.category)}
                  </span>

                  <h3>
                    <Link to={`/product/${product.id}`}>
                      {product.name}
                    </Link>
                  </h3>

                  <p className="shop-product-price">
                    Rs.{" "}
                    {Number(product.price).toLocaleString("en-LK")}
                  </p>

                  <Link
                    to={`/product/${product.id}`}
                    className="shop-add-button"
                  >
                    <ShoppingBag size={16} />
                    Select Options
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="shop-empty-state">
          <Search size={30} />

          <h3>No cute clothing finds found ♡</h3>

          <p>
            Try another category or search for something else.
          </p>

          <button
            type="button"
            onClick={() => {
              setCategory("All");
              setSearch("");
            }}
          >
            View All Products
          </button>
        </div>
      )}
    </div>
  );
}

export default Shop;
