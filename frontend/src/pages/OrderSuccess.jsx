import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  CheckCircle2,
  Package,
  ShoppingBag,
} from "lucide-react";
import { supabase } from "../supabase.js";
import "./OrderSuccess.css";

function formatMeasurementName(name) {
  return name
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function OrderSuccess() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function loadOrder() {
      try {
        const { data: authData, error: authError } =
          await supabase.auth.getUser();

        if (authError || !authData?.user) {
          throw new Error("Please log in to view your order.");
        }

        const { data: orderData, error: orderError } =
          await supabase
            .from("orders")
            .select("*")
            .eq("id", id)
            .single();

        if (orderError) throw orderError;

        const { data: itemData, error: itemError } =
          await supabase
            .from("order_items")
            .select("*")
            .eq("order_id", id);

        if (itemError) throw itemError;

        if (active) {
          setOrder(orderData);
          setItems(itemData || []);
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || "Unable to load order details."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadOrder();

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="order-success-loading">
        Loading your order...
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-success-loading">
        <h2>Unable to load order</h2>
        <p>{error || "Order not found."}</p>
        <Link to="/profile">Go to My Profile</Link>
      </div>
    );
  }

  return (
    <main className="order-success-page">
      <div className="order-success-card">
        <div className="order-success-icon">
          <CheckCircle2 size={45} />
        </div>

        <span className="order-success-eyebrow">
          THANK YOU FOR SHOPPING WITH BASHIE ♡
        </span>

        <h1>Order Placed!</h1>

        <p className="order-success-description">
          Your order has been successfully placed. Thank you for
          choosing Bashie!
        </p>

        <div className="order-success-number">
          <span>ORDER NUMBER</span>
          <strong>#{order.id}</strong>
        </div>

        <div className="order-success-details">
          <div>
            <span>Order Status</span>
            <strong className="order-status">
              {order.status}
            </strong>
          </div>

          <div>
            <span>Order Total</span>
            <strong>
              Rs. {Number(order.total).toLocaleString("en-LK")}
            </strong>
          </div>

          <div>
            <span>Customer</span>
            <strong>{order.customer_name}</strong>
          </div>

          <div>
            <span>Delivery City</span>
            <strong>{order.city}</strong>
          </div>
        </div>

        <div className="order-success-items">
          <h2>
            <Package size={18} />
            Order Items
          </h2>

          {items.map((item) => {
            const measurements = item.measurements || {};

            return (
              <div
                className="order-success-item"
                key={item.id}
              >
                <img
                  src={
                    item.product_image ||
                    "/images/placeholder.png"
                  }
                  alt={item.product_name}
                />

                <div className="order-success-item-info">
                  <h3>{item.product_name}</h3>

                  {item.selected_size && (
                    <p>Size: {item.selected_size}</p>
                  )}

                  {item.selected_color && (
                    <p>Colour: {item.selected_color}</p>
                  )}

                  {item.selected_material && (
                    <p>Material: {item.selected_material}</p>
                  )}

                  {Object.entries(measurements).map(
                    ([name, value]) => (
                      <p key={name}>
                        {formatMeasurementName(name)}: {value} cm
                      </p>
                    )
                  )}

                  <p>Quantity: {item.quantity}</p>
                </div>

                <strong>
                  Rs.{" "}
                  {(
                    Number(item.unit_price) *
                    Number(item.quantity)
                  ).toLocaleString("en-LK")}
                </strong>
              </div>
            );
          })}
        </div>

        <div className="order-success-actions">
          <Link
            to="/profile"
            className="order-profile-button"
          >
            View My Orders
          </Link>

          <Link
            to="/shop"
            className="order-shop-button"
          >
            <ShoppingBag size={16} />
            Continue Shopping
          </Link>
        </div>
      </div>
    </main>
  );
}

export default OrderSuccess;