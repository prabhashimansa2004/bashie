
import { useState } from "react";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { Link } from "react-router-dom";
import "./Shop.css";
import { useShop } from "../context/ShopContext.jsx";

const products = [
  {
    id: 1,
    name: "Blush Floral Dress",
    category: "Dresses",
    price: 6490,
    image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=700",
  },
  {
    id: 2,
    name: "Cute Casual Outfit",
    category: "Tops",
    price: 4200,
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=700",
  },
  {
    id: 3,
    name: "Everyday Mini Bag",
    category: "Accessories",
    price: 3850,
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=700",
  },
  {
    id: 4,
    name: "Summer Aesthetic Dress",
    category: "Dresses",
    price: 7200,
    image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=700",
  },
];

function Shop() {
  const { addToCart, toggleWishlist, wishlist, cartCount } = useShop();

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      category === "All" || product.category === category;

    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="shop-page">

      {/* Quick Navigation */}
      <div className="shop-quick-links">
        <Link to="/">♡ Home</Link>
        <Link to="/wishlist">♡ My Wishlist</Link>
        <Link to="/cart">🛍 My Bag ({cartCount})</Link>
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
              className={category === item ? "active" : ""}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>

      </div>

      {/* Product Cards */}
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
                Rs. {product.price.toLocaleString("en-LK")}
              </p>

              {/* Add to Bag */}
              <button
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

      {/* No Products Found */}
      {filteredProducts.length === 0 && (
        <p className="no-products">
          No cute finds matched your search ♡
        </p>
      )}

    </div>
  );
}

export default Shop;
