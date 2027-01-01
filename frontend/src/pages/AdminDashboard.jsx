
import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Boxes,
  LogOut,
  LoaderCircle,
  TrendingUp,
  ArrowUpRight,
  AlertCircle,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../supabase.js";
import "./AdminDashboard.css";

const ALLOWED_CATEGORIES = [
  "Dresses",
  "Tops",
  "Jeans",
  "Skirts",
];

const formatPrice = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-LK", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function AdminDashboard() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [stats, setStats] = useState({
    products: 0,
    orders: 0,
    orderValue: 0,
    lowStock: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [chartData, setChartData] = useState([]);

  async function loadDashboard(showRefresh = false) {
    if (showRefresh) setRefreshing(true);

    setError("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        setIsAdmin(false);
        return;
      }

      const { data: adminResult, error: adminError } =
        await supabase.rpc("is_admin");

      if (adminError) throw adminError;

      if (!adminResult) {
        setIsAdmin(false);
        return;
      }

      setIsAdmin(true);

      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
      sevenDaysAgo.setHours(0, 0, 0, 0);

      const [
        productsResult,
        ordersResult,
        recentResult,
        chartResult,
      ] = await Promise.all([
        supabase
          .from("products")
          .select("id, category")
          .in("category", ALLOWED_CATEGORIES),

        supabase
          .from("orders")
          .select("id,total,status,created_at"),

        supabase
          .from("orders")
          .select("id,customer_name,email,total,status,created_at")
          .order("created_at", { ascending: false })
          .limit(5),

        supabase
          .from("orders")
          .select("total,created_at")
          .gte("created_at", sevenDaysAgo.toISOString())
          .order("created_at", { ascending: true }),
      ]);

      if (productsResult.error) throw productsResult.error;
      if (ordersResult.error) throw ordersResult.error;
      if (recentResult.error) throw recentResult.error;
      if (chartResult.error) throw chartResult.error;

      const clothingProducts = productsResult.data || [];
      const clothingProductIds = clothingProducts.map(
        (product) => product.id
      );

      let lowStockCount = 0;

      if (clothingProductIds.length > 0) {
        const { count, error: stockError } = await supabase
          .from("product_variants")
          .select("id", { count: "exact", head: true })
          .in("product_id", clothingProductIds)
          .lte("stock_quantity", 5);

        if (stockError) throw stockError;

        lowStockCount = count ?? 0;
      }

      const allOrders = ordersResult.data || [];

      const orderValue = allOrders.reduce(
        (sum, order) =>
          sum + Number(order.total || 0),
        0
      );

      const days = [];

      for (let i = 6; i >= 0; i--) {
        const date = new Date();

        date.setDate(date.getDate() - i);
        date.setHours(0, 0, 0, 0);

        const key = date.toLocaleDateString("en-CA");

        const dailyTotal = (chartResult.data || [])
          .filter((order) => {
            const orderDate = new Date(order.created_at);

            return (
              orderDate.getFullYear() === date.getFullYear() &&
              orderDate.getMonth() === date.getMonth() &&
              orderDate.getDate() === date.getDate()
            );
          })
          .reduce(
            (sum, order) =>
              sum + Number(order.total || 0),
            0
          );

        days.push({
          key,
          label: date.toLocaleDateString("en", {
            weekday: "short",
          }),
          total: dailyTotal,
        });
      }

      setStats({
        products: clothingProducts.length,
        orders: allOrders.length,
        orderValue,
        lowStock: lowStockCount,
      });

      setRecentOrders(recentResult.data || []);
      setChartData(days);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err.message || "Unable to load dashboard."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function handleLogout() {
    const { error: logoutError } =
      await supabase.auth.signOut();

    if (logoutError) {
      setError(logoutError.message);
      return;
    }

    window.location.href = "/login";
  }

  const maxChartValue = Math.max(
    ...chartData.map((day) => day.total),
    1
  );

  if (loading) {
    return (
      <div className="admin-loading">
        <LoaderCircle
          size={32}
          className="loading-icon"
        />
        <p>Preparing your little store...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link to="/" className="admin-logo">
          bashie<span>♡</span>
          <small>THE ADMIN SPACE</small>
        </Link>

        <div className="admin-menu-label">
          MENU
        </div>

        <nav className="admin-nav">
          <a href="#overview" className="active">
            <LayoutDashboard size={19} />
            Overview
          </a>

          <Link to="/admin/products">
            <Package size={19} />
            Products
          </Link>

          <a href="#stock">
            <Boxes size={19} />
            Inventory
          </a>

          <a href="#orders">
            <ShoppingBag size={19} />
            Orders
          </a>
        </nav>

        <div className="admin-sidebar-note">
          <Sparkles size={20} />
          <p>
            A little love goes into every order.
          </p>
          <span>Keep your store lovely ♡</span>
        </div>

        <button
          className="admin-logout"
          type="button"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Sign out
        </button>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-welcome">
              YOUR LITTLE BUSINESS SPACE ♡
            </p>

            <h1>Good day, Admin!</h1>

            <span>
              Here's what's happening in your store.
            </span>
          </div>

          <div className="admin-top-actions">
            <button
              type="button"
              className="refresh-button"
              onClick={() => loadDashboard(true)}
              disabled={refreshing}
            >
              <RefreshCw
                size={16}
                className={
                  refreshing ? "loading-icon" : ""
                }
              />
              Refresh
            </button>

            <Link to="/" className="view-store">
              Visit Store ↗
            </Link>
          </div>
        </header>

        {error && (
          <div className="admin-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        <section
          id="overview"
          className="admin-section"
        >
          <div className="admin-heading">
            <div>
              <p className="admin-eyebrow">
                A LITTLE OVERVIEW
              </p>

              <h2>Your Store at a Glance</h2>
            </div>

            <span className="heading-decoration">
              ✿
            </span>
          </div>

          <div className="admin-stats-grid">
            <article className="admin-stat-card card-pink">
              <div className="stat-top">
                <div className="stat-icon">
                  <Package size={22} />
                </div>
                <ArrowUpRight size={19} />
              </div>

              <p>Total Products</p>
              <h3>{stats.products}</h3>
              <span>
                Clothing products in your store
              </span>
            </article>

            <article className="admin-stat-card card-lavender">
              <div className="stat-top">
                <div className="stat-icon">
                  <ShoppingBag size={22} />
                </div>
                <ArrowUpRight size={19} />
              </div>

              <p>Total Orders</p>
              <h3>{stats.orders}</h3>
              <span>All recorded orders</span>
            </article>

            <article className="admin-stat-card card-peach">
              <div className="stat-top">
                <div className="stat-icon">
                  <TrendingUp size={22} />
                </div>
                <ArrowUpRight size={19} />
              </div>

              <p>Total Order Value</p>
              <h3>{formatPrice(stats.orderValue)}</h3>
              <span>
                Combined value of recorded orders
              </span>
            </article>

            <article className="admin-stat-card card-green">
              <div className="stat-top">
                <div className="stat-icon">
                  <Boxes size={22} />
                </div>
                <ArrowUpRight size={19} />
              </div>

              <p>Low Stock Variants</p>
              <h3>{stats.lowStock}</h3>
              <span>
                Clothing variants with 5 or fewer items
              </span>
            </article>
          </div>
        </section>

        <section className="admin-content-grid">
          <div className="admin-panel sales-panel">
            <div className="panel-heading">
              <div>
                <p className="admin-eyebrow">
                  THE LAST 7 DAYS
                </p>

                <h2>Order Activity ♡</h2>
              </div>

              <span className="panel-icon">
                <TrendingUp size={20} />
              </span>
            </div>

            <p className="chart-description">
              Daily value of orders placed in your store.
            </p>

            <div className="sales-chart">
              {chartData.map((day) => (
                <div
                  className="chart-column"
                  key={day.key}
                >
                  <span className="chart-tooltip">
                    {formatPrice(day.total)}
                  </span>

                  <div className="chart-bar-area">
                    <div
                      className="chart-bar"
                      style={{
                        height: `${
                          day.total > 0
                            ? Math.max(
                                (day.total / maxChartValue) *
                                  100,
                                5
                              )
                            : 3
                        }%`,
                      }}
                    />
                  </div>

                  <span className="chart-day">
                    {day.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel stock-panel">
            <div className="panel-heading">
              <div>
                <p className="admin-eyebrow">
                  INVENTORY CHECK
                </p>

                <h2>Stock Reminder</h2>
              </div>

              <span className="panel-icon">
                <Boxes size={20} />
              </span>
            </div>

            <div className="stock-reminder">
              <div className="stock-reminder-icon">
                <AlertCircle size={25} />
              </div>

              <h3>
                {stats.lowStock} variants need attention
              </h3>

              <p>
                Check your inventory and keep your
                favourite pieces available.
              </p>

              <a href="#stock">
                Manage Inventory ↗
              </a>
            </div>
          </div>
        </section>

        <section
          id="orders"
          className="admin-panel recent-orders"
        >
          <div className="panel-heading">
            <div>
              <p className="admin-eyebrow">
                FRESH FROM YOUR STORE
              </p>

              <h2>Recent Orders</h2>
            </div>

            <a href="#orders" className="see-all">
              Latest 5
            </a>
          </div>

          {recentOrders.length === 0 ? (
            <div className="admin-empty">
              <ShoppingBag size={30} />

              <h3>No orders yet ♡</h3>

              <p>
                Your new orders will appear here.
              </p>
            </div>
          ) : (
            <div className="orders-table-wrapper">
              <table className="admin-orders-table">
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>CUSTOMER</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>

                      <td>
                        {order.customer_name || "Customer"}
                      </td>

                      <td>
                        {formatDate(order.created_at)}
                      </td>

                      <td>
                        {formatPrice(order.total)}
                      </td>

                      <td>
                        <span className="order-status">
                          {order.status || "Unknown"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="admin-shortcuts">
          <Link
            to="/admin/products"
            id="products"
            className="shortcut-card"
          >
            <Package size={24} />

            <div>
              <h3>Product Studio</h3>
              <p>
                Manage your Bashie collection.
              </p>
            </div>

            <span>Explore Studio ↗</span>
          </Link>

          <a
            href="#stock"
            id="stock"
            className="shortcut-card"
          >
            <Boxes size={24} />

            <div>
              <h3>Inventory Room</h3>
              <p>
                Keep track of every variant.
              </p>
            </div>

            <span>Coming next ♡</span>
          </a>
        </section>

        <footer className="admin-footer">
          Made with love for Bashie ♡
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
