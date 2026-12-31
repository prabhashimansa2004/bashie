
import { useEffect, useMemo, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Package,
  ImagePlus,
  LoaderCircle,
  Sparkles,
  RefreshCw,
} from "lucide-react";

import { supabase } from "../supabase.js";
import "./AdminProducts.css";

const emptyProduct = {
  name: "",
  category: "Dresses",
  price: "",
  image: "",
  description: "",
};

const ALLOWED_CATEGORIES = [
  "Dresses",
  "Tops",
  "Jeans",
  "Skirts",
];

const formatPrice = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;

function AdminProducts() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProducts() {
    setError("");

    const { data, error: productsError } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });

    if (productsError) throw productsError;

    // Only show the four approved clothing categories.
    const clothingProducts = (data || []).filter((product) =>
      ALLOWED_CATEGORIES.includes(product.category)
    );

    setProducts(clothingProducts);
  }

  useEffect(() => {
    let active = true;

    async function initialise() {
      try {
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        if (!user) {
          if (active) setLoading(false);
          return;
        }

        const { data: admin, error: adminError } =
          await supabase.rpc("is_admin");

        if (adminError) throw adminError;

        if (!admin) {
          if (active) setLoading(false);
          return;
        }

        if (active) setIsAdmin(true);

        const { data, error: productsError } = await supabase
          .from("products")
          .select("*")
          .order("id", { ascending: false });

        if (productsError) throw productsError;

        if (active) {
          setProducts(
            (data || []).filter((product) =>
              ALLOWED_CATEGORIES.includes(product.category)
            )
          );
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Unable to load products.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    initialise();

    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch =
        product.name?.toLowerCase().includes(search.toLowerCase()) ||
        String(product.id).includes(search);

      const matchesCategory =
        category === "All" || product.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [products, search, category]);

  function openAddModal() {
    setEditingId(null);
    setForm(emptyProduct);
    setError("");
    setModalOpen(true);
  }

  function openEditModal(product) {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      category: ALLOWED_CATEGORIES.includes(product.category)
        ? product.category
        : "Dresses",
      price: String(product.price ?? ""),
      image: product.image || "",
      description: product.description || "",
    });
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm(emptyProduct);
    setError("");
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const price = Number(form.price);

    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    if (!ALLOWED_CATEGORIES.includes(form.category)) {
      setError(
        "Please select Dresses, Tops, Jeans, or Skirts."
      );
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!form.image.trim()) {
      setError("Please enter a product image path or URL.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price,
      image: form.image.trim(),
      description: form.description.trim(),
    };

    setSaving(true);

    try {
      if (editingId !== null) {
        const { error: updateError } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingId);

        if (updateError) throw updateError;

        setMessage("Product updated successfully ♡");
      } else {
        const { error: insertError } = await supabase
          .from("products")
          .insert(payload);

        if (insertError) throw insertError;

        setMessage("New clothing product added successfully ♡");
      }

      await loadProducts();
      setModalOpen(false);
      setEditingId(null);
      setForm(emptyProduct);
    } catch (err) {
      setError(
        err.message ||
          "Unable to save product. Please check your permissions."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(product) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setDeletingId(product.id);
    setError("");
    setMessage("");

    try {
      const { error: deleteError } = await supabase
        .from("products")
        .delete()
        .eq("id", product.id);

      if (deleteError) throw deleteError;

      await loadProducts();
      setMessage("Product deleted successfully.");
    } catch (err) {
      setError(
        err.message ||
          "Unable to delete this product. It may be linked to existing orders."
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="products-loading">
        <LoaderCircle size={32} className="products-spinner" />
        <p>Opening your Product Studio...</p>
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="products-admin">
      <header className="products-topbar">
        <Link to="/admin" className="products-back">
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        <div className="products-brand">
          bashie<span>♡</span>
          <small>PRODUCT STUDIO</small>
        </div>

        <Link to="/" className="products-store-link">
          Visit Store ↗
        </Link>
      </header>

      <main className="products-content">
        <section className="products-hero">
          <div>
            <span className="products-eyebrow">
              <Sparkles size={14} />
              YOUR LITTLE COLLECTION
            </span>

            <h1>
              Product Studio<span>♡</span>
            </h1>

            <p>
              Keep your Bashie clothing collection beautiful and up to date.
            </p>
          </div>

          <div className="products-hero-decoration">✿</div>
        </section>

        <section className="products-toolbar">
          <div className="products-count">
            <Package size={19} />
            <span>
              <strong>{products.length}</strong> clothing products
            </span>
          </div>

          <button
            type="button"
            className="add-product-button"
            onClick={openAddModal}
          >
            <Plus size={18} />
            Add New Product
          </button>
        </section>

        {message && (
          <div className="products-success">{message}</div>
        )}

        {error && !modalOpen && (
          <div className="products-error">{error}</div>
        )}

        <section className="products-filters">
          <label className="products-search">
            <Search size={18} />

            <input
              type="search"
              placeholder="Search your clothing products..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <div className="category-filters">
            {["All", ...ALLOWED_CATEGORIES].map((item) => (
              <button
                type="button"
                key={item}
                className={category === item ? "selected" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="products-refresh"
            onClick={() =>
              loadProducts().catch((err) => setError(err.message))
            }
            title="Refresh products"
          >
            <RefreshCw size={17} />
          </button>
        </section>

        {filteredProducts.length === 0 ? (
          <div className="products-empty">
            <Package size={35} />
            <h2>No clothing products found ♡</h2>
            <p>
              Try another search or add a lovely new clothing product.
            </p>
          </div>
        ) : (
          <section className="products-grid">
            {filteredProducts.map((product) => (
              <article
                className="studio-product-card"
                key={product.id}
              >
                <div className="studio-product-image">
                  <img
                    src={product.image}
                    alt={product.name}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />

                  <span className="studio-product-category">
                    {product.category}
                  </span>

                  <div className="studio-product-actions">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      aria-label={`Edit ${product.name}`}
                      title="Edit product"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      className="delete-product-action"
                      onClick={() => handleDelete(product)}
                      disabled={deletingId === product.id}
                      aria-label={`Delete ${product.name}`}
                      title="Delete product"
                    >
                      {deletingId === product.id ? (
                        <LoaderCircle
                          size={16}
                          className="products-spinner"
                        />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                </div>

                <div className="studio-product-info">
                  <span>PRODUCT #{product.id}</span>
                  <h3>{product.name}</h3>
                  <p>{formatPrice(product.price)}</p>
                </div>
              </article>
            ))}
          </section>
        )}

        <footer className="products-footer">
          Curated with love for Bashie ♡
        </footer>
      </main>

      {modalOpen && (
        <div
          className="product-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeModal();
            }
          }}
        >
          <div
            className="product-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
          >
            <div className="product-modal-heading">
              <div>
                <span>YOUR COLLECTION ♡</span>

                <h2 id="product-modal-title">
                  {editingId !== null
                    ? "Edit Product"
                    : "Add a New Product"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            <form className="product-form" onSubmit={handleSubmit}>
              <label>
                Product Name

                <input
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="e.g. Pink Petal Dress"
                  maxLength={120}
                  required
                />
              </label>

              <div className="product-form-row">
                <label>
                  Category

                  <select
                    name="category"
                    value={form.category}
                    onChange={updateField}
                  >
                    {ALLOWED_CATEGORIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Price (Rs.)

                  <input
                    name="price"
                    type="number"
                    min="1"
                    step="0.01"
                    value={form.price}
                    onChange={updateField}
                    placeholder="5500"
                    required
                  />
                </label>
              </div>

              <label>
                Product Image Path / URL

                <div className="product-image-input">
                  <ImagePlus size={18} />

                  <input
                    name="image"
                    value={form.image}
                    onChange={updateField}
                    placeholder="/images/bashie-dresses.jpg"
                    required
                  />
                </div>

                <small>
                  Use an existing image path or a direct image URL.
                </small>
              </label>

              {form.image && (
                <div className="product-image-preview">
                  <img
                    src={form.image}
                    alt="Product preview"
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                </div>
              )}

              <label>
                Description

                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Write a lovely description..."
                  rows={4}
                />
              </label>

              {error && (
                <div className="products-error">{error}</div>
              )}

              <div className="product-form-actions">
                <button
                  type="button"
                  className="cancel-product-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="save-product-button"
                  disabled={saving}
                >
                  {saving ? (
                    <>
                      <LoaderCircle
                        size={17}
                        className="products-spinner"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      {editingId !== null
                        ? "Save Changes"
                        : "Add Product"}
                      <Sparkles size={16} />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
