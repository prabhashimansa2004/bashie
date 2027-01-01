
import { useEffect, useMemo, useState } from "react";
import Cropper from "react-easy-crop";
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
  Camera,
  Check,
  ZoomIn,
} from "lucide-react";

import { supabase } from "../supabase.js";
import "./AdminProducts.css";

const BUCKET = "product-images";

const ALLOWED_CATEGORIES = [
  "Dresses",
  "Tops",
  "Jeans",
  "Skirts",
];

const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const JEANS_SIZES = ["28", "30", "32", "34", "36", "38"];

const emptyProduct = {
  name: "",
  category: "Dresses",
  price: "",
  image: "",
  description: "",
};

const formatPrice = (value) =>
  `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;

const splitOptions = (value) =>
  [...new Set(
    String(value || "")
      .split(/[,;\n]/)
      .map((item) => item.trim())
      .filter(Boolean)
  )];

const stockKey = (size, color, material) =>
  `${size}|||${color}|||${material}`;

function defaultSizes(category) {
  return category === "Jeans" ? JEANS_SIZES : CLOTHING_SIZES;
}

async function createCroppedImage(imageSrc, pixelCrop) {
  const image = new Image();
  image.src = imageSrc;

  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () =>
      reject(new Error("Could not load this image."));
  });

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(pixelCrop.width);
  canvas.height = Math.round(pixelCrop.height);

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Your browser could not crop this image.");
  }

  context.drawImage(
    image,
    pixelCrop.x,
    pixelCrop.y,
    pixelCrop.width,
    pixelCrop.height,
    0,
    0,
    canvas.width,
    canvas.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not create the cropped image."));
      },
      "image/jpeg",
      0.92
    );
  });
}

function AdminProducts() {
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProduct);

  const [productColors, setProductColors] = useState([]);
  const [materialsText, setMaterialsText] = useState("Cotton Blend");
  const [mainSizes, setMainSizes] = useState(CLOTHING_SIZES);
  const [variantStocks, setVariantStocks] = useState({});

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Crop editor
  const [cropOpen, setCropOpen] = useState(false);
  const [cropImage, setCropImage] = useState("");
  const [cropFileName, setCropFileName] = useState("");
  const [cropTarget, setCropTarget] = useState("main");
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [cropping, setCropping] = useState(false);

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

  async function loadProducts() {
    const { data, error: productsError } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: false });

    if (productsError) throw productsError;

    setProducts(
      (data || []).filter((item) =>
        ALLOWED_CATEGORIES.includes(item.category)
      )
    );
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

        if (active) setIsAdmin(Boolean(admin));

        if (!admin) return;

        const { data, error: productsError } = await supabase
          .from("products")
          .select("*")
          .order("id", { ascending: false });

        if (productsError) throw productsError;

        if (active) {
          setProducts(
            (data || []).filter((item) =>
              ALLOWED_CATEGORIES.includes(item.category)
            )
          );
        }
      } catch (err) {
        if (active) setError(err.message || "Unable to load products.");
      } finally {
        if (active) setLoading(false);
      }
    }

    initialise();

    return () => {
      active = false;
    };
  }, []);

  function resetForm() {
    setForm(emptyProduct);
    setProductColors([]);
    setMainSizes(CLOTHING_SIZES);
    setMaterialsText("Cotton Blend");
    setVariantStocks({});
    setEditingId(null);
    setError("");
  }

  function openAddModal() {
    resetForm();
    setMainSizes(CLOTHING_SIZES);
    setModalOpen(true);
  }


  async function openEditModal(product) {
    resetForm();

    setEditingId(product.id);
    setForm({
      name: product.name || "",
      category: product.category || "Dresses",
      price: String(product.price ?? ""),
      image: product.image || "",
      description: product.description || "",
    });

    const categorySizes = defaultSizes(product.category);
    setMainSizes(categorySizes);
    setModalOpen(true);

    try {
      const [
        { data: colors, error: colorsError },
        { data: variants, error: variantsError },
      ] = await Promise.all([
        supabase
          .from("product_colors")
          .select("id, color_name, image")
          .eq("product_id", product.id)
          .order("id", { ascending: true }),

        supabase
          .from("product_variants")
          .select("size, color, material, stock_quantity")
          .eq("product_id", product.id),
      ]);

      if (colorsError) throw colorsError;
      if (variantsError) throw variantsError;

      const savedColors = colors || [];
      const savedVariants = variants || [];

      const loadedStocks = {};

      savedVariants.forEach((variant) => {
        loadedStocks[
          stockKey(
            variant.size,
            variant.color,
            variant.material
          )
        ] = variant.stock_quantity;
      });

      setVariantStocks(loadedStocks);

      const savedMaterials = [
        ...new Set(
          savedVariants
            .map((item) => item.material?.trim())
            .filter((item) => item && item !== "Default")
        ),
      ];

      setMaterialsText(
        savedMaterials.length
          ? savedMaterials.join(", ")
          : "Cotton Blend"
      );

      if (savedColors.length) {
        setProductColors(
          savedColors.map((item) => {
            const colorVariants = savedVariants.filter(
              (variant) =>
                variant.color?.trim().toLowerCase() ===
                item.color_name?.trim().toLowerCase()
            );

            const savedSizes = [
              ...new Set(
                colorVariants
                  .map((variant) => variant.size?.trim())
                  .filter(Boolean)
              ),
            ];

            return {
              name: item.color_name,
              image: item.image || "",
              sizes: savedSizes.length
                ? savedSizes
                : categorySizes,
            };
          })
        );
      } else {
        const defaultVariants = savedVariants.filter(
          (item) => item.color?.trim() === "Default"
        );

        if (defaultVariants.length) {
          setMainSizes([
            ...new Set(
              defaultVariants.map((item) => item.size)
            ),
          ]);
        } else {
          setMainSizes(categorySizes);
        }
      }
    } catch (err) {
      setError(err.message || "Could not load product options.");
    }
  }


  function closeModal() {
    if (saving || cropping) return;
    setModalOpen(false);
    resetForm();
  }

  function updateField(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (name === "category" && productColors.length === 0) {
      setMainSizes(defaultSizes(value));
    }
  }

  function addProductColor() {
    setProductColors((current) => [
      ...current,
      {
        name: "",
        image: "",
        sizes: defaultSizes(form.category),
      },
    ]);
  }

  function updateProductColor(index, field, value) {
    setProductColors((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    );
  }

  function removeProductColor(index) {
    setProductColors((current) =>
      current.filter((_, i) => i !== index)
    );
  }

  function toggleSize(colorIndex, size) {
    if (colorIndex === null) {
      setMainSizes((current) =>
        current.includes(size)
          ? current.filter((item) => item !== size)
          : [...current, size]
      );
      return;
    }

    setProductColors((current) =>
      current.map((item, index) => {
        if (index !== colorIndex) return item;

        const sizes = item.sizes || [];

        return {
          ...item,
          sizes: sizes.includes(size)
            ? sizes.filter((value) => value !== size)
            : [...sizes, size],
        };
      })
    );
  }

  function updateStock(size, color, material, value) {
    const key = stockKey(size, color, material);

    setVariantStocks((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function openCrop(file, target) {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please choose a valid image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Please choose an image smaller than 10 MB.");
      return;
    }

    const imageUrl = URL.createObjectURL(file);

    setCropImage(imageUrl);
    setCropFileName(file.name);
    setCropTarget(target);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setCropOpen(true);
    setError("");
  }

  function closeCrop() {
    if (cropImage) URL.revokeObjectURL(cropImage);

    setCropImage("");
    setCropOpen(false);
    setCroppedAreaPixels(null);
  }

  async function saveCrop() {
    if (!cropImage || !croppedAreaPixels) {
      setError("Please adjust the image before saving the crop.");
      return;
    }

    setCropping(true);
    setError("");

    try {
      const blob = await createCroppedImage(
        cropImage,
        croppedAreaPixels
      );

      const safeName = cropFileName
        .replace(/\.[^/.]+$/, "")
        .replace(/[^a-zA-Z0-9-_]/g, "-")
        .toLowerCase();

      const filePath =
        `${Date.now()}-${safeName || "bashie-image"}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from(BUCKET)
        .upload(filePath, blob, {
          contentType: "image/jpeg",
          upsert: false,
        });

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from(BUCKET).getPublicUrl(filePath);

      if (cropTarget === "main") {
        setForm((previous) => ({
          ...previous,
          image: publicUrl,
        }));
      } else {
        const colorIndex = Number(cropTarget);

        updateProductColor(colorIndex, "image", publicUrl);
      }

      closeCrop();
    } catch (err) {
      setError(
        err.message ||
          "Could not upload the cropped image. Please try again."
      );
    } finally {
      setCropping(false);
    }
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
      setError("Please select a valid clothing category.");
      return;
    }

    if (!Number.isFinite(price) || price <= 0) {
      setError("Please enter a valid price.");
      return;
    }

    if (!form.image.trim()) {
      setError("Please upload or enter the main product image.");
      return;
    }

    const cleanColors = productColors.map((item) => ({
      name: item.name.trim(),
      image: item.image.trim(),
      sizes: [...new Set(item.sizes || [])],
    }));

    if (
      cleanColors.some(
        (item) => !item.name || !item.image || !item.sizes.length
      )
    ) {
      setError(
        "Each colour needs a name, image and at least one selected size."
      );
      return;
    }

    const colorNames = cleanColors.map((item) =>
      item.name.toLowerCase()
    );

    if (new Set(colorNames).size !== colorNames.length) {
      setError("Each colour name must be unique.");
      return;
    }

    if (!cleanColors.length && !mainSizes.length) {
      setError("Please select at least one product size.");
      return;
    }

    const materials = splitOptions(materialsText);

    if (!materials.length) {
      setError("Please enter at least one material option.");
      return;
    }

    // Validate and prepare ALL stock values before changing database records.
    const colorOptions = cleanColors.length
      ? cleanColors
      : [
          {
            name: "Default",
            sizes: mainSizes,
          },
        ];

    const variantsToSave = [];

    for (const color of colorOptions) {
      for (const size of color.sizes) {
        for (const material of materials) {
          const key = stockKey(size, color.name, material);
          const rawStock = variantStocks[key];

          const stock =
            rawStock === undefined || rawStock === ""
              ? 0
              : Number(rawStock);

          if (!Number.isInteger(stock) || stock < 0) {
            setError(
              `Enter a valid stock quantity for ${color.name} / ${size} / ${material}.`
            );
            return;
          }

          variantsToSave.push({
            size,
            color: color.name,
            material,
            stock_quantity: stock,
          });
        }
      }
    }

    if (!variantsToSave.length) {
      setError("Please configure at least one size and stock option.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        name: form.name.trim(),
        category: form.category,
        price,
        image: form.image.trim(),
        description: form.description.trim(),
      };

      let productId = editingId;

      // Save product details first.
      if (editingId !== null) {
        const { error: updateError } = await supabase
          .from("products")
          .update(payload)
          .eq("id", editingId);

        if (updateError) throw updateError;
      } else {
        const { data: inserted, error: insertError } =
          await supabase
            .from("products")
            .insert(payload)
            .select("id")
            .single();

        if (insertError) throw insertError;

        productId = inserted.id;
      }

      if (!productId) {
        throw new Error("Could not identify the saved product.");
      }

      // Prepare records before replacing existing records.
      const colorsToSave = cleanColors.map((item) => ({
        product_id: productId,
        color_name: item.name,
        image: item.image,
      }));

      const finalVariants = variantsToSave.map((item) => ({
        product_id: productId,
        size: item.size,
        color: item.color,
        material: item.material,
        stock_quantity: item.stock_quantity,
      }));

      // Replace colour records.
      const { error: removeColorsError } = await supabase
        .from("product_colors")
        .delete()
        .eq("product_id", productId);

      if (removeColorsError) throw removeColorsError;

      if (colorsToSave.length) {
        const { error: addColorsError } = await supabase
          .from("product_colors")
          .insert(colorsToSave);

        if (addColorsError) throw addColorsError;
      }

      // Replace variant records only after all values are validated.
      const { error: removeVariantsError } = await supabase
        .from("product_variants")
        .delete()
        .eq("product_id", productId);

      if (removeVariantsError) throw removeVariantsError;

      const { error: insertVariantsError } = await supabase
        .from("product_variants")
        .insert(finalVariants);

      if (insertVariantsError) throw insertVariantsError;

      await loadProducts();

      setMessage(
        editingId !== null
          ? "Product updated successfully ♡"
          : "New clothing product added successfully ♡"
      );

      setModalOpen(false);
      resetForm();
    } catch (err) {
      setError(
        err.message || "Unable to save this product."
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
      setMessage("Product deleted successfully ♡");
    } catch (err) {
      setError(err.message || "Unable to delete this product.");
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

  const availableSizes = defaultSizes(form.category);
  const materials = splitOptions(materialsText);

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
              <article className="studio-product-card" key={product.id}>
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
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      className="delete-product-action"
                      onClick={() => handleDelete(product)}
                      disabled={deletingId === product.id}
                      aria-label={`Delete ${product.name}`}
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
            if (event.target === event.currentTarget) closeModal();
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
                  placeholder="e.g. Pink Petal Ruffle Dress"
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

              <section className="studio-image-card">
                <div className="studio-section-heading">
                  <div>
                    <strong>Main Product Image</strong>
                    <small>Upload and crop your main product photo.</small>
                  </div>
                  <Camera size={19} />
                </div>

                <label className="studio-upload-button">
                  <ImagePlus size={17} />
                  Upload & Crop Main Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      if (file) openCrop(file, "main");
                      event.target.value = "";
                    }}
                  />
                </label>

                {form.image && (
                  <div className="studio-main-preview">
                    <img src={form.image} alt="Main product preview" />
                    <span>
                      <Check size={14} /> Main image ready
                    </span>
                  </div>
                )}

                <label className="studio-url-label">
                  Or enter an existing image URL
                  <input
                    name="image"
                    value={form.image}
                    onChange={updateField}
                    placeholder="https://... or /images/..."
                    required
                  />
                </label>
              </section>

              <section className="product-colors-editor">
                <div className="product-colors-editor-heading">
                  <div>
                    <strong>Available Colours ♡</strong>
                    <small>
                      Each shade has its own image and size selection.
                    </small>
                  </div>

                  <button
                    type="button"
                    className="add-product-color"
                    onClick={addProductColor}
                  >
                    <Plus size={15} />
                    Add Colour
                  </button>
                </div>

                {productColors.length === 0 ? (
                  <p className="no-product-colors">
                    No colour options added. This product will use the main
                    image and the sizes below.
                  </p>
                ) : (
                  productColors.map((item, index) => (
                    <div className="studio-colour-card" key={index}>
                      <div className="studio-colour-card-heading">
                        <span>COLOUR {index + 1}</span>
                        <button
                          type="button"
                          className="remove-product-color"
                          onClick={() => removeProductColor(index)}
                          aria-label="Remove colour"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>

                      <label>
                        Colour name
                        <input
                          value={item.name}
                          onChange={(event) =>
                            updateProductColor(
                              index,
                              "name",
                              event.target.value
                            )
                          }
                          placeholder="e.g. Dusty Rose"
                          maxLength={40}
                        />
                      </label>

                      <label className="studio-upload-button">
                        <Camera size={16} />
                        Upload & Crop Colour Image
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(event) => {
                            const file = event.target.files?.[0];
                            if (file) openCrop(file, String(index));
                            event.target.value = "";
                          }}
                        />
                      </label>

                      {item.image && (
                        <div className="studio-colour-preview">
                          <img
                            src={item.image}
                            alt={`${item.name || "Colour"} preview`}
                          />
                          <span>
                            <Check size={13} /> Image ready
                          </span>
                        </div>
                      )}

                      <label className="studio-url-label">
                        Or enter an existing image URL
                        <input
                          value={item.image}
                          onChange={(event) =>
                            updateProductColor(
                              index,
                              "image",
                              event.target.value
                            )
                          }
                          placeholder="https://... or /images/..."
                        />
                      </label>

                      <div className="studio-size-section">
                        <strong>Sizes for {item.name || "this colour"}</strong>
                        <small>
                          Select only the sizes available in this shade.
                        </small>

                        <div className="studio-size-options">
                          {availableSizes.map((size) => (
                            <button
                              type="button"
                              key={size}
                              className={
                                item.sizes?.includes(size) ? "active" : ""
                              }
                              onClick={() => toggleSize(index, size)}
                            >
                              {size}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </section>

              {productColors.length === 0 && (
                <section className="studio-size-section studio-main-sizes">
                  <strong>Available Sizes</strong>
                  <small>Select the sizes available for this product.</small>

                  <div className="studio-size-options">
                    {availableSizes.map((size) => (
                      <button
                        type="button"
                        key={size}
                        className={mainSizes.includes(size) ? "active" : ""}
                        onClick={() => toggleSize(null, size)}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section className="studio-material-card">
                <div className="studio-section-heading">
                  <div>
                    <strong>Material Options</strong>
                    <small>Separate multiple materials with commas.</small>
                  </div>
                  <Sparkles size={18} />
                </div>

                <input
                  value={materialsText}
                  onChange={(event) => setMaterialsText(event.target.value)}
                  placeholder="Cotton Blend, Chiffon"
                />

                <div className="studio-material-chips">
                  {materials.map((material) => (
                    <span key={material}>{material}</span>
                  ))}
                </div>
              </section>

              <section className="product-variants-editor">
                <div className="studio-section-heading">
                  <div>
                    <strong>Stock Quantities ♡</strong>
                    <small>
                      Each size, colour and material has independent stock.
                    </small>
                  </div>
                  <Package size={19} />
                </div>

                {(productColors.length
                  ? productColors
                  : [{
                      name: "Default",
                      sizes: mainSizes,
                    }]
                ).map((colour, colorIndex) => (
                  <div
                    className="studio-stock-colour"
                    key={`${colour.name}-${colorIndex}`}
                  >
                    <h4>{colour.name || `Colour ${colorIndex + 1}`}</h4>

                    {(colour.sizes || []).map((size) => (
                      <div className="studio-stock-size" key={size}>
                        <strong>{size}</strong>

                        <div className="studio-stock-materials">
                          {materials.map((material) => {
                            const key = stockKey(
                              size,
                              colour.name,
                              material
                            );

                            return (
                              <label key={key}>
                                <span>{material}</span>
                                <input
                                  type="number"
                                  min="0"
                                  step="1"
                                  value={variantStocks[key] ?? 0}
                                  onChange={(event) =>
                                    updateStock(
                                      size,
                                      colour.name,
                                      material,
                                      event.target.value
                                    )
                                  }
                                />
                              </label>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    {!colour.sizes?.length && (
                      <p className="studio-no-stock">
                        Select sizes above to configure stock.
                      </p>
                    )}
                  </div>
                ))}
              </section>

              <label>
                Description
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  placeholder="Write a lovely product description..."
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

      {cropOpen && (
        <div className="studio-crop-backdrop">
          <div className="studio-crop-modal">
            <div className="studio-crop-heading">
              <div>
                <span>IMAGE EDITOR ♡</span>
                <h2>Crop your photo</h2>
                <p>Drag to reposition and zoom to adjust.</p>
              </div>

              <button
                type="button"
                onClick={closeCrop}
                disabled={cropping}
                aria-label="Close crop editor"
              >
                <X size={19} />
              </button>
            </div>

            <div className="studio-crop-area">
              <Cropper
                image={cropImage}
                crop={crop}
                zoom={zoom}
                aspect={4 / 5}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={(_, pixels) =>
                  setCroppedAreaPixels(pixels)
                }
              />
            </div>

            <label className="studio-crop-zoom">
              <span>
                <ZoomIn size={16} />
                Zoom
                <strong>{zoom.toFixed(1)}×</strong>
              </span>

              <input
                type="range"
                min={1}
                max={3}
                step={0.1}
                value={zoom}
                onChange={(event) =>
                  setZoom(Number(event.target.value))
                }
              />
            </label>

            <div className="studio-crop-actions">
              <button
                type="button"
                className="cancel-product-button"
                onClick={closeCrop}
                disabled={cropping}
              >
                Cancel
              </button>

              <button
                type="button"
                className="save-product-button"
                onClick={saveCrop}
                disabled={cropping}
              >
                {cropping ? (
                  <>
                    <LoaderCircle
                      size={16}
                      className="products-spinner"
                    />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    Save Crop
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminProducts;
