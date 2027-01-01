
import { useEffect, useMemo, useState } from "react";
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
  Search,
  Eye,
  X,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  UserRound,
  CheckCircle2,
  Clock3,
  Truck,
  PackageCheck,
  Ban,
  Filter,
} from "lucide-react";

import { supabase } from "../supabase.js";
import "./AdminDashboard.css";

const ALLOWED_CATEGORIES = [
  "Dresses",
  "Tops",
  "Jeans",
  "Skirts",
];

const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const STATUS_LABELS = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_ICONS = {
  pending: Clock3,
  processing: Package,
  shipped: Truck,
  delivered: PackageCheck,
  cancelled: Ban,
};

const formatPrice = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-LK", {
    maximumFractionDigits: 2,
  })}`;

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-LK", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatMeasurementName = (name) =>
  name
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());

function OrderStatus({ status }) {
  const normalized = String(status || "").toLowerCase();
  const Icon = STATUS_ICONS[normalized] || Clock3;

  return (
    <span className={`order-status status-${normalized}`}>
      <Icon size={12} />
      {STATUS_LABELS[normalized] || status || "Unknown"}
    </span>
  );
}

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
  const [allOrders, setAllOrders] = useState([]);
  const [chartData, setChartData] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderItems, setOrderItems] = useState([]);
  const [loadingOrderDetails, setLoadingOrderDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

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

        // Load all customer details for the All Orders table.
        supabase
          .from("orders")
          .select(
            "id,customer_name,email,phone,address,city,postal_code,total,status,created_at"
          )
          .order("created_at", { ascending: false }),

        // Recent Orders displays only the latest five orders.
        supabase
          .from("orders")
          .select(
            "id,customer_name,email,phone,address,city,postal_code,total,status,created_at"
          )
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

      const allOrderRows = ordersResult.data || [];
      const recentOrderRows = recentResult.data || [];

      const orderValue = allOrderRows.reduce(
        (sum, order) => sum + Number(order.total || 0),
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
            (sum, order) => sum + Number(order.total || 0),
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
        orders: allOrderRows.length,
        orderValue,
        lowStock: lowStockCount,
      });

      setAllOrders(
        [...allOrderRows].sort(
          (a, b) =>
            new Date(b.created_at) - new Date(a.created_at)
        )
      );

      setRecentOrders(recentOrderRows);
      setChartData(days);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(err.message || "Unable to load dashboard.");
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

  async function openOrderDetails(order) {
    setSelectedOrder(order);
    setOrderItems([]);
    setDetailsError("");
    setStatusMessage("");
    setLoadingOrderDetails(true);

    try {
      const { data, error: itemsError } = await supabase
        .from("order_items")
        .select("*")
        .eq("order_id", order.id)
        .order("id", { ascending: true });

      if (itemsError) throw itemsError;

      setOrderItems(data || []);
    } catch (err) {
      console.error("Order details error:", err);

      setDetailsError(
        err.message || "Unable to load order items."
      );
    } finally {
      setLoadingOrderDetails(false);
    }
  }

  async function handleStatusUpdate(nextStatus) {
    if (!selectedOrder || updatingStatus) return;

    const currentStatus = String(
      selectedOrder.status || ""
    ).toLowerCase();

    if (
      !ORDER_STATUSES.includes(nextStatus) ||
      nextStatus === currentStatus
    ) {
      return;
    }

    setUpdatingStatus(true);
    setStatusMessage("");
    setDetailsError("");

    try {
      const { data, error: updateError } = await supabase
        .from("orders")
        .update({ status: nextStatus })
        .eq("id", selectedOrder.id)
        .select(
          "id,customer_name,email,phone,address,city,postal_code,total,status,created_at"
        )
        .single();

      if (updateError) throw updateError;

      setSelectedOrder(data);

      setAllOrders((current) =>
        current.map((order) =>
          order.id === data.id ? data : order
        )
      );

      setRecentOrders((current) =>
        current.map((order) =>
          order.id === data.id ? data : order
        )
      );

      setStatusMessage(
        `Order #${data.id} status updated to ${STATUS_LABELS[nextStatus]}.`
      );
    } catch (err) {
      console.error("Order status update error:", err);

      setDetailsError(
        err.message ||
          "Unable to update order status. Please try again."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  const filteredOrders = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return allOrders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" ||
        String(order.status || "").toLowerCase() === statusFilter;

      const matchesSearch =
        !search ||
        String(order.id).includes(search) ||
        String(order.customer_name || "")
          .toLowerCase()
          .includes(search) ||
        String(order.email || "")
          .toLowerCase()
          .includes(search) ||
        String(order.phone || "").includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [allOrders, searchTerm, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts = {
      all: allOrders.length,
      pending: 0,
      processing: 0,
      shipped: 0,
      delivered: 0,
      cancelled: 0,
    };

    allOrders.forEach((order) => {
      const status = String(order.status || "").toLowerCase();

      if (Object.prototype.hasOwnProperty.call(counts, status)) {
        counts[status] += 1;
      }
    });

    return counts;
  }, [allOrders]);

  const maxChartValue = Math.max(
    ...chartData.map((day) => day.total),
    1
  );

  if (loading) {
    return (
      <div className="admin-loading">
        <LoaderCircle size={32} className="loading-icon" />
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

        <div className="admin-menu-label">MENU</div>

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
          <p>A little love goes into every order.</p>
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
                className={refreshing ? "loading-icon" : ""}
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

        <section id="overview" className="admin-section">
          <div className="admin-heading">
            <div>
              <p className="admin-eyebrow">
                A LITTLE OVERVIEW
              </p>

              <h2>Your Store at a Glance</h2>
            </div>

            <span className="heading-decoration">✿</span>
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
              <span>Clothing products in your store</span>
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
              <span>Combined value of recorded orders</span>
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
                <p className="admin-eyebrow">THE LAST 7 DAYS</p>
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
                <div className="chart-column" key={day.key}>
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
                                (day.total / maxChartValue) * 100,
                                5
                              )
                            : 3
                        }%`,
                      }}
                    />
                  </div>

                  <span className="chart-day">{day.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="admin-panel stock-panel">
            <div className="panel-heading">
              <div>
                <p className="admin-eyebrow">INVENTORY CHECK</p>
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

              <h3>{stats.lowStock} variants need attention</h3>

              <p>
                Check your inventory and keep your favourite
                pieces available.
              </p>

              <a href="#stock">Manage Inventory ↗</a>
            </div>
          </div>
        </section>

        <section className="admin-panel recent-orders" id="recent-orders">
          <div className="panel-heading">
            <div>
              <p className="admin-eyebrow">FRESH FROM YOUR STORE</p>
              <h2>Recent Orders</h2>
            </div>

            <a href="#all-orders" className="see-all">
              View All Orders ↘
            </a>
          </div>

          {recentOrders.length === 0 ? (
            <div className="admin-empty">
              <ShoppingBag size={30} />
              <h3>No orders yet ♡</h3>
              <p>Your new orders will appear here.</p>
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
                    <th>VIEW</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>
                      <td>{order.customer_name || "Customer"}</td>
                      <td>{formatDate(order.created_at)}</td>
                      <td>{formatPrice(order.total)}</td>
                      <td>
                        <OrderStatus status={order.status} />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="order-view-button"
                          onClick={() => openOrderDetails(order)}
                          aria-label={`View order ${order.id}`}
                        >
                          <Eye size={15} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section
          className="admin-panel all-orders-panel"
          id="all-orders"
        >
          <div className="panel-heading all-orders-heading">
            <div>
              <p className="admin-eyebrow">YOUR ORDER ROOM ♡</p>
              <h2>All Orders</h2>
              <p className="all-orders-subtitle">
                Search, review and manage your customer orders.
              </p>
            </div>

            <span className="panel-icon">
              <ShoppingBag size={20} />
            </span>
          </div>

          <div className="order-filter-tabs">
            <button
              type="button"
              className={statusFilter === "all" ? "selected" : ""}
              onClick={() => setStatusFilter("all")}
            >
              All <span>{statusCounts.all}</span>
            </button>

            {ORDER_STATUSES.map((status) => (
              <button
                type="button"
                key={status}
                className={
                  statusFilter === status ? "selected" : ""
                }
                onClick={() => setStatusFilter(status)}
              >
                {STATUS_LABELS[status]}
                <span>{statusCounts[status]}</span>
              </button>
            ))}
          </div>

          <div className="orders-toolbar">
            <label className="order-search">
              <Search size={17} />

              <input
                type="search"
                value={searchTerm}
                onChange={(event) =>
                  setSearchTerm(event.target.value)
                }
                placeholder="Search order ID, customer, email or phone..."
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </label>

            <span className="orders-result-count">
              <Filter size={14} />
              {filteredOrders.length} of {allOrders.length} orders
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="admin-empty orders-no-results">
              <ShoppingBag size={30} />
              <h3>No matching orders ♡</h3>
              <p>
                Try another search or choose a different status.
              </p>

              {(searchTerm || statusFilter !== "all") && (
                <button
                  type="button"
                  className="clear-filters-button"
                  onClick={() => {
                    setSearchTerm("");
                    setStatusFilter("all");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>
          ) : (
            <div className="orders-table-wrapper">
              <table className="admin-orders-table all-orders-table">
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>CUSTOMER</th>
                    <th>EMAIL</th>
                    <th>PHONE</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>DETAILS</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td>#{order.id}</td>

                      <td>
                        <span className="order-customer-name">
                          {order.customer_name || "Customer"}
                        </span>
                      </td>

                      <td>{order.email || "—"}</td>

                      <td>{order.phone || "—"}</td>

                      <td>{formatDate(order.created_at)}</td>

                      <td>{formatPrice(order.total)}</td>

                      <td>
                        <OrderStatus status={order.status} />
                      </td>

                      <td>
                        <button
                          type="button"
                          className="order-view-button"
                          onClick={() => openOrderDetails(order)}
                        >
                          <Eye size={15} />
                          Details
                        </button>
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
              <p>Manage your Bashie collection.</p>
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
              <p>Keep track of every variant.</p>
            </div>

            <span>Coming next ♡</span>
          </a>
        </section>

        <footer className="admin-footer">
          Made with love for Bashie ♡
        </footer>
      </main>

      {selectedOrder && (
        <div
          className="order-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedOrder(null);
            }
          }}
        >
          <section
            className="order-details-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="order-modal-title"
          >
            <div className="order-modal-header">
              <div>
                <p className="admin-eyebrow">
                  BASHIE ORDER DETAILS
                </p>

                <h2 id="order-modal-title">
                  Order #{selectedOrder.id}
                </h2>

                <span>
                  Placed on {formatDateTime(selectedOrder.created_at)}
                </span>
              </div>

              <button
                type="button"
                className="order-modal-close"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="order-modal-body">
              {detailsError && (
                <div className="admin-error">
                  <AlertCircle size={17} />
                  {detailsError}
                </div>
              )}

              {statusMessage && (
                <div className="order-success-message">
                  <CheckCircle2 size={17} />
                  {statusMessage}
                </div>
              )}

              <div className="order-modal-status-card">
                <div>
                  <span>Current Order Status</span>
                  <OrderStatus status={selectedOrder.status} />
                </div>

                <div className="order-modal-total">
                  <span>Order Total</span>
                  <strong>{formatPrice(selectedOrder.total)}</strong>
                </div>
              </div>

              <section className="order-modal-section">
                <h3>
                  <UserRound size={17} />
                  Customer Information
                </h3>

                <div className="order-info-grid">
                  <div className="order-info-item">
                    <span>Full Name</span>
                    <strong>
                      {selectedOrder.customer_name || "—"}
                    </strong>
                  </div>

                  <div className="order-info-item">
                    <span>Email Address</span>
                    <strong>
                      <Mail size={13} />
                      {selectedOrder.email || "—"}
                    </strong>
                  </div>

                  <div className="order-info-item">
                    <span>Phone Number</span>
                    <strong>
                      <Phone size={13} />
                      {selectedOrder.phone || "—"}
                    </strong>
                  </div>

                  <div className="order-info-item">
                    <span>Order Date</span>
                    <strong>
                      <CalendarDays size={13} />
                      {formatDateTime(selectedOrder.created_at)}
                    </strong>
                  </div>
                </div>
              </section>

              <section className="order-modal-section">
                <h3>
                  <MapPin size={17} />
                  Delivery Information
                </h3>

                <div className="order-address-card">
                  <p>{selectedOrder.address || "No address provided"}</p>

                  <p>
                    {[
                      selectedOrder.city,
                      selectedOrder.postal_code,
                    ]
                      .filter(Boolean)
                      .join(", ") || "—"}
                  </p>
                </div>
              </section>

              <section className="order-modal-section">
                <h3>
                  <ShoppingBag size={17} />
                  Ordered Products
                </h3>

                {loadingOrderDetails ? (
                  <div className="order-items-loading">
                    <LoaderCircle
                      size={22}
                      className="loading-icon"
                    />
                    Loading order items...
                  </div>
                ) : orderItems.length === 0 ? (
                  <div className="order-items-empty">
                    No product items found for this order.
                  </div>
                ) : (
                  <div className="order-modal-items">
                    {orderItems.map((item) => {
                      const measurements = item.measurements || {};

                      return (
                        <article
                          className="order-modal-item"
                          key={item.id}
                        >
                          <img
                            src={
                              item.product_image ||
                              "/images/placeholder.png"
                            }
                            alt={item.product_name || "Product"}
                          />

                          <div className="order-modal-item-info">
                            <h4>
                              {item.product_name || "Product"}
                            </h4>

                            {item.selected_size &&
                              item.selected_size !== "Default" && (
                                <p>
                                  Size: {item.selected_size}
                                </p>
                              )}

                            {item.selected_color &&
                              item.selected_color !== "Default" && (
                                <p>
                                  Colour: {item.selected_color}
                                </p>
                              )}

                            {item.selected_material &&
                              item.selected_material !== "Default" && (
                                <p>
                                  Material: {item.selected_material}
                                </p>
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
                            {formatPrice(
                              Number(item.unit_price) *
                                Number(item.quantity)
                            )}
                          </strong>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="order-modal-section order-status-update">
                <h3>
                  <PackageCheck size={17} />
                  Update Order Status
                </h3>

                <p>
                  Choose the latest status for this customer order.
                </p>

                <label htmlFor="order-status-select">
                  Order Status
                </label>

                <select
                  id="order-status-select"
                  value={String(
                    selectedOrder.status || "pending"
                  ).toLowerCase()}
                  onChange={(event) =>
                    handleStatusUpdate(event.target.value)
                  }
                  disabled={updatingStatus}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option value={status} key={status}>
                      {STATUS_LABELS[status]}
                    </option>
                  ))}
                </select>

                {updatingStatus && (
                  <span className="status-saving">
                    <LoaderCircle
                      size={14}
                      className="loading-icon"
                    />
                    Saving status...
                  </span>
                )}
              </section>
            </div>

            <div className="order-modal-footer">
              <button
                type="button"
                className="order-modal-done"
                onClick={() => setSelectedOrder(null)}
              >
                Done ♡
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
