
import { Link } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";
import "./ShoppingPages.css";

function Cart() {
  const {
    cart,
    cartTotal,
    removeFromCart,
    changeQuantity,
  } = useShop();

  return (
    <main className="shopping-page">
      <nav className="shopping-nav">
        <Link to="/">♡ Bashie</Link>
        <Link to="/shop">Continue Shopping →</Link>
      </nav>

      <div className="shopping-heading">
        <p>YOUR LITTLE FASHION FINDS ♡</p>
        <h1>My Shopping Bag 🛍️</h1>
      </div>

      {cart.length === 0 ? (
        <div className="shopping-empty">
          <h2>Your bag is empty ♡</h2>
          <p>Let's find something cute!</p>
          <Link to="/shop" className="shopping-link">
            Explore the Shop
          </Link>
        </div>
      ) : (
        <div className="shopping-layout">
          <div className="shopping-items">
            {cart.map((item) => (
              <article
                className="shopping-item"
                key={`${item.id}-${item.selectedSize || "default"}-${item.selectedColor || "default"}`}
              >
                <img src={item.image} alt={item.name} />

                <div className="shopping-item-info">
                  <h3>{item.name}</h3>

                  <p>
                    Rs. {item.price.toLocaleString("en-LK")}
                  </p>

                  {item.selectedSize && (
                    <p>Size: {item.selectedSize}</p>
                  )}

                  {item.selectedColor && (
                    <p>Colour: {item.selectedColor}</p>
                  )}

                  <div className="quantity-controls">
                    <button
                      aria-label="Decrease quantity"
                      onClick={() =>
                        changeQuantity(
                          item.id,
                          -1,
                          item.selectedSize,
                          item.selectedColor
                        )
                      }
                    >
                      <Minus size={15} />
                    </button>

                    <span>{item.quantity}</span>

                    <button
                      aria-label="Increase quantity"
                      onClick={() =>
                        changeQuantity(
                          item.id,
                          1,
                          item.selectedSize,
                          item.selectedColor
                        )
                      }
                    >
                      <Plus size={15} />
                    </button>
                  </div>

                  <button
                    className="remove-item"
                    onClick={() =>
                      removeFromCart(
                        item.id,
                        item.selectedSize,
                        item.selectedColor
                      )
                    }
                  >
                    <Trash2 size={15} /> Remove
                  </button>
                </div>
              </article>
            ))}
          </div>

          <aside className="order-summary">
            <h2>Order Summary ♡</h2>

            <div className="summary-line">
              <span>Subtotal</span>
              <strong>
                Rs. {cartTotal.toLocaleString("en-LK")}
              </strong>
            </div>

            <p>Shipping and discounts will be calculated later.</p>

            <button disabled className="shopping-link">
              Checkout Coming Soon
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
