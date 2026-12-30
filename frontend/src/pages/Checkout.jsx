import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Lock, ShoppingBag } from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";
import { supabase } from "../supabase.js";
import "./Checkout.css";

const initialForm = {
  customer_name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  postal_code: "",
};

function Checkout() {
  const { cart } = useShop();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadUser() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data?.user) {
        navigate("/login");
        return;
      }

      const user = data.user;

      setForm((current) => ({
        ...current,
        customer_name:
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          "",
        email: user.email || "",
        phone: user.user_metadata?.phone || "",
      }));

      setLoadingUser(false);
    }

    loadUser();

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!cart || cart.length === 0) {
      setError("Your cart is empty.");
      return;
    }

    setLoading(true);

    try {
      const items = cart.map((item) => ({
        product_id: Number(item.id),
        quantity: Number(item.quantity),
        selected_size: item.selectedSize || null,
        selected_color: item.selectedColor || null,
      }));

      const { data, error: orderError } = await supabase.rpc(
        "place_order",
        {
          p_customer_name: form.customer_name.trim(),
          p_email: form.email.trim(),
          p_phone: form.phone.trim(),
          p_address: form.address.trim(),
          p_city: form.city.trim(),
          p_postal_code: form.postal_code.trim(),
          p_items: items,
        }
      );

      if (orderError) throw orderError;

      const order = Array.isArray(data) ? data[0] : data;

      if (!order?.order_id) {
        throw new Error("Order was created, but its confirmation could not be loaded.");
      }

      navigate(`/order-success/${order.order_id}`);
    } catch (err) {
      console.error("Checkout error:", err);
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loadingUser) {
    return (
      <div className="checkout-message">
        Loading checkout...
      </div>
    );
  }

  if (!cart || cart.length === 0) {
    return (
      <div className="checkout-message">
        <ShoppingBag size={35} />
        <h2>Your cart is empty</h2>
        <Link to="/shop" className="checkout-back-link">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <header className="checkout-header">
        <Link to="/cart" className="checkout-back">
          <ArrowLeft size={17} />
          Back to Cart
        </Link>

        <Link to="/" className="checkout-logo">
          bashie<span>♡</span>
        </Link>

        <div className="checkout-secure">
          <Lock size={14} />
          Secure Checkout
        </div>
      </header>

      <main className="checkout-container">
        <div className="checkout-heading">
          <span>ALMOST YOURS ♡</span>
          <h1>Checkout</h1>
          <p>Just a few details before your Bashie order is ready.</p>
        </div>

        <div className="checkout-layout">
          <form className="checkout-form" onSubmit={handleSubmit}>
            <section className="checkout-section">
              <h2>01. Contact Information</h2>

              <label>
                Full Name
                <input
                  type="text"
                  name="customer_name"
                  value={form.customer_name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Email Address
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  maxLength={254}
                  required
                />
              </label>

              <label>
                Phone Number
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Your contact number"
                  maxLength={30}
                  required
                />
              </label>
            </section>

            <section className="checkout-section">
              <h2>02. Delivery Address</h2>

              <label>
                Street Address
                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House number, street name..."
                  maxLength={500}
                  rows={3}
                  required
                />
              </label>

              <div className="checkout-input-row">
                <label>
                  City
                  <input
                    type="text"
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Your city"
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Postal Code
                  <input
                    type="text"
                    name="postal_code"
                    value={form.postal_code}
                    onChange={handleChange}
                    placeholder="Postal code"
                    maxLength={20}
                    required
                  />
                </label>
              </div>
            </section>

            {error && (
              <div className="checkout-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="checkout-submit"
              disabled={loading}
            >
              {loading ? "Placing Your Order..." : "Place Order ♡"}
            </button>

            <p className="checkout-note">
              Your order will be saved securely to your Bashie account.
            </p>
          </form>

          <aside className="checkout-summary">
            <h2>Your Order</h2>

            <div className="checkout-items">
              {cart.map((item, index) => (
                <div
                  className="checkout-item"
                  key={`${item.id}-${item.selectedSize || ""}-${item.selectedColor || ""}-${index}`}
                >
                  <img
                    src={item.image}
                    alt={item.name}
                  />

                  <div className="checkout-item-info">
                    <h3>{item.name}</h3>

                    {item.selectedSize && (
                      <p>Size: {item.selectedSize}</p>
                    )}

                    {item.selectedColor && (
                      <p>Color: {item.selectedColor}</p>
                    )}

                    <p>Qty: {item.quantity}</p>
                  </div>

                  <strong>
                    Rs. {(Number(item.price) * Number(item.quantity)).toLocaleString("en-LK")}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-summary-total">
              <span>Subtotal</span>
              <strong>
                Rs. {cart.reduce(
                  (total, item) =>
                    total + Number(item.price) * Number(item.quantity),
                  0
                ).toLocaleString("en-LK")}
              </strong>
            </div>

            <p className="checkout-shipping-note">
              Delivery charges, if applicable, are not included yet.
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Checkout;