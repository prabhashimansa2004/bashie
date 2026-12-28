
import { Link } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";
import "./ShoppingPages.css";

function Wishlist() {
  const { wishlist, toggleWishlist, addToCart } = useShop();

  return (
    <main className="shopping-page">
      <nav className="shopping-nav">
        <Link to="/">♡ Bashie</Link>
        <Link to="/shop">Back to Shop →</Link>
      </nav>

      <div className="shopping-heading">
        <p>ALL YOUR FAVOURITES ♡</p>
        <h1>My Wishlist 💗</h1>
      </div>

      {wishlist.length === 0 ? (
        <div className="shopping-empty">
          <h2>No favourites yet ♡</h2>
          <p>Save the pieces you love!</p>
          <Link to="/shop" className="shopping-link">
            Find Cute Things
          </Link>
        </div>
      ) : (
        <div className="wishlist-grid">
          {wishlist.map((product) => (
            <article className="wishlist-card" key={product.id}>
              <img src={product.image} alt={product.name} />
              <h3>{product.name}</h3>
              <p>Rs. {product.price.toLocaleString("en-LK")}</p>

              <button
                className="shopping-link"
                onClick={() => addToCart(product)}
              >
                <ShoppingBag size={16} /> Add to Bag
              </button>

              <button
                className="remove-item"
                onClick={() => toggleWishlist(product)}
              >
                <Heart size={16} fill="currentColor" />
                Remove Favourite
              </button>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default Wishlist;
