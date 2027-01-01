
import { useEffect, useRef, useState } from "react";
import { supabase } from "../supabase.js";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  ArrowLeft,
  Minus,
  Plus,
  Check,
  Star,
  Camera,
  ThumbsUp,
  MessageCircle,
  Ruler,
  X,
  Info,
  PackageCheck,
  AlertCircle,
} from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";
import "./ProductDetails.css";

const COLOR_HEX = {
  "Dusty Rose": "#C9859D",
  "Soft Ivory": "#F3E9D8",
  "Peach Blush": "#E8B4A5",
  "Cloud White": "#F5F3EF",
  "Ballet Pink": "#E8B5C5",
  "Classic Black": "#29252A",
  "Pearl White": "#F4EFE6",
  "Petal Pink": "#E7AFC2",
  "Lavender Mist": "#C9BEDD",
  "Mint Green": "#B8D8C1",
  "Soft Pink": "#F1C5D3",
  "Sky Blue": "#B9D3E8",
  "Chocolate Brown": "#806052",
  Red: "#C94A55",
  Navy: "#283A63",
  Grey: "#A7A7A7",
  Beige: "#D8C3A5",
};

const measurementFields = {
  dresses: [
    { key: "bust", label: "Bust" },
    { key: "waist", label: "Waist" },
    { key: "hip", label: "Hip" },
    { key: "shoulder", label: "Shoulder" },
    { key: "dressLength", label: "Dress Length" },
  ],
  tops: [
    { key: "bust", label: "Bust" },
    { key: "shoulder", label: "Shoulder" },
    { key: "sleeveLength", label: "Sleeve Length" },
    { key: "topLength", label: "Top Length" },
  ],
};

const sizeCharts = {
  dresses: {
    title: "Dress Size Chart",
    columns: ["Size", "Bust", "Waist", "Hip", "Length"],
    rows: [
      { size: "S", values: [86, 68, 94, 90] },
      { size: "M", values: [91, 73, 99, 92] },
      { size: "L", values: [96, 78, 104, 94] },
      { size: "XL", values: [101, 83, 109, 96] },
    ],
    tips: [
      {
        label: "Bust",
        description: "Measure around the fullest part of the bust.",
      },
      {
        label: "Waist",
        description: "Measure around the natural waistline.",
      },
      {
        label: "Hip",
        description: "Measure around the fullest part of the hips.",
      },
      {
        label: "Dress Length",
        description: "Measure from the shoulder down to the desired hemline.",
      },
    ],
  },

  tops: {
    title: "Top Size Chart",
    columns: ["Size", "Bust", "Shoulder", "Sleeve", "Length"],
    rows: [
      { size: "S", values: [86, 36, 58, 56] },
      { size: "M", values: [91, 37, 59, 58] },
      { size: "L", values: [96, 38, 60, 60] },
      { size: "XL", values: [101, 39, 61, 62] },
    ],
    tips: [
      {
        label: "Bust",
        description: "Measure around the fullest part of the bust.",
      },
      {
        label: "Shoulder",
        description: "Measure from one shoulder point to the other.",
      },
      {
        label: "Sleeve",
        description: "Measure from the shoulder seam to the sleeve end.",
      },
      {
        label: "Top Length",
        description: "Measure from the highest shoulder point to the hem.",
      },
    ],
  },
};

function normalizeCategory(category = "") {
  const value = String(category).trim().toLowerCase();

  if (["dress", "dresses"].includes(value)) return "Dresses";
  if (["top", "tops", "blouse", "blouses"].includes(value)) return "Tops";
  if (["jean", "jeans", "denim"].includes(value)) return "Jeans";
  if (["skirt", "skirts"].includes(value)) return "Skirts";

  return null;
}

function getMeasurementFields(category = "") {
  const normalized = normalizeCategory(category);

  if (normalized === "Dresses") return measurementFields.dresses;
  if (normalized === "Tops") return measurementFields.tops;

  return [];
}

function getSizeChart(category = "") {
  const normalized = normalizeCategory(category);

  if (normalized === "Dresses") return sizeCharts.dresses;
  if (normalized === "Tops") return sizeCharts.tops;

  return null;
}

function getReviews(productId) {
  try {
    const saved = localStorage.getItem(`bashie-reviews-${productId}`);
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function isDefaultOption(value) {
  const normalized = String(value || "").trim().toLowerCase();

  return (
    !normalized ||
    normalized === "default" ||
    normalized === "one size"
  );
}

function getUniqueValues(variants, key) {
  return [
    ...new Set(
      variants
        .map((variant) => String(variant[key] || "").trim())
        .filter((value) => !isDefaultOption(value))
    ),
  ];
}

function sameOption(first, second) {
  return (
    String(first || "").trim().toLowerCase() ===
    String(second || "").trim().toLowerCase()
  );
}

function ProductDetails() {
  const { id } = useParams();

  const {
    addToCart,
    toggleWishlist,
    wishlist,
    cartCount,
  } = useShop();

  const [product, setProduct] = useState(null);
  const [productLoading, setProductLoading] = useState(true);
  const [productError, setProductError] = useState("");

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState(null);
  const [selectedMaterial, setSelectedMaterial] = useState("");
  const [measurements, setMeasurements] = useState({});
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [sizeUnit, setSizeUnit] = useState("cm");
  const sizeGuideRef = useRef(null);

  const [stockVariants, setStockVariants] = useState([]);
  const [stockLoading, setStockLoading] = useState(true);
  const [stockError, setStockError] = useState("");

  const [colorImages, setColorImages] = useState([]);

  const [reviews, setReviews] = useState(() => getReviews(id));
  const [loadedReviewProduct, setLoadedReviewProduct] = useState(id);
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewPhoto, setReviewPhoto] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const photoInputRef = useRef(null);

  // Load product.
  useEffect(() => {
    let isMounted = true;

    async function loadProduct() {
      setProductLoading(true);
      setProductError("");
      setProduct(null);

      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", Number(id))
        .maybeSingle();

      if (!isMounted) return;

      if (error) {
        console.error("Product loading error:", error);
        setProductError("Unable to load this product. Please try again.");
        setProductLoading(false);
        return;
      }

      if (!data) {
        setProduct(null);
        setProductLoading(false);
        return;
      }

      const category = normalizeCategory(data.category);

      if (!category) {
        setProduct(null);
        setProductLoading(false);
        return;
      }

      setProduct({
        ...data,
        id: Number(data.id),
        price: Number(data.price),
        category,
      });

      setProductLoading(false);
    }

    if (!id || Number.isNaN(Number(id))) {
      setProduct(null);
      setProductLoading(false);
      return;
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Load stock variants.
  useEffect(() => {
    let isMounted = true;

    async function loadStock() {
      setStockLoading(true);
      setStockError("");
      setStockVariants([]);

      const { data, error } = await supabase
        .from("product_variants")
        .select("id, product_id, size, color, material, stock_quantity")
        .eq("product_id", Number(id));

      if (!isMounted) return;

      if (error) {
        console.error("Stock loading error:", error);
        setStockError("Unable to load stock availability. Please try again.");
        setStockLoading(false);
        return;
      }

      setStockVariants(data || []);
      setStockLoading(false);
    }

    if (product) {
      loadStock();
    } else {
      setStockVariants([]);
      setStockLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [id, product]);

  // Load colour images.
  useEffect(() => {
    let isMounted = true;

    async function loadColorImages() {
      const { data, error } = await supabase
        .from("product_colors")
        .select("color_name, image")
        .eq("product_id", Number(id));

      if (!isMounted) return;

      if (error) {
        console.error("Colour image loading error:", error);
        setColorImages([]);
        return;
      }

      setColorImages(data || []);
    }

    if (product) {
      loadColorImages();
    } else {
      setColorImages([]);
    }

    return () => {
      isMounted = false;
    };
  }, [id, product]);

  // Reset selections when the product changes.
  useEffect(() => {
    setSelectedSize("");
    setSelectedColor(null);
    setSelectedMaterial("");
    setMeasurements({});
    setQuantity(1);
    setAdded(false);
    setShowSizeGuide(false);
    setSizeUnit("cm");

    setReviews(getReviews(id));
    setLoadedReviewProduct(id);
    setReviewName("");
    setReviewComment("");
    setReviewRating(5);
    setReviewPhoto("");
    setReviewMessage("");
    setReviewError("");
  }, [id]);

  // Prevent background scrolling while size guide is open.
  useEffect(() => {
    if (!showSizeGuide) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event) {
      if (event.key === "Escape") {
        setShowSizeGuide(false);
      }
    }

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleEscape);
    };
  }, [showSizeGuide]);

  useEffect(() => {
    if (showSizeGuide) {
      sizeGuideRef.current?.focus();
    }
  }, [showSizeGuide]);

  // Save local reviews.
  useEffect(() => {
    if (loadedReviewProduct !== id) return;

    try {
      localStorage.setItem(
        `bashie-reviews-${id}`,
        JSON.stringify(reviews)
      );
    } catch {
      setReviewError("Storage is full. Please try a smaller photo.");
    }
  }, [reviews, id, loadedReviewProduct]);

  if (productLoading) {
    return (
      <main className="product-not-found">
        <h2>Loading your lovely find... ♡</h2>
      </main>
    );
  }

  if (productError) {
    return (
      <main className="product-not-found">
        <h2>{productError}</h2>
        <Link to="/shop">Back to Shop</Link>
      </main>
    );
  }

  if (!product) {
    return <Navigate to="/shop" replace />;
  }

  // Build the colour list.
  const stockColors = getUniqueValues(stockVariants, "color").map(
    (name) => ({
      name,
      hex: COLOR_HEX[name] || "#E8B5C5",
      image: "",
    })
  );

  const colorMap = new Map();

  stockColors.forEach((color) => {
    colorMap.set(color.name.toLowerCase(), color);
  });

  colorImages.forEach((item) => {
    if (!item.color_name) return;

    const key = item.color_name.trim().toLowerCase();
    const existing = colorMap.get(key);

    colorMap.set(key, {
      name: item.color_name.trim(),
      hex:
        existing?.hex ||
        COLOR_HEX[item.color_name] ||
        "#E8B5C5",
      image: item.image || existing?.image || "",
    });
  });

  const colors = Array.from(colorMap.values());

  // A product only requires colour selection if real colours exist.
  const hasColorOptions = colors.length > 0;

  // A product only requires material selection if real materials exist.
  const selectedColorKey = hasColorOptions
    ? selectedColor?.name
    : "Default";

  const colorScopedVariants = hasColorOptions
    ? selectedColor
      ? stockVariants.filter((variant) =>
          sameOption(variant.color, selectedColorKey)
        )
      : []
    : stockVariants.filter((variant) =>
        isDefaultOption(variant.color)
      );

  // Sizes available for the current colour.
  const sizes = getUniqueValues(
    colorScopedVariants,
    "size"
  );

  // Products without colours can show sizes immediately.
  const hasSizes = sizes.length > 0;

  // Materials available for the current colour.
  const materialSourceVariants = colorScopedVariants;

  const allMaterials = getUniqueValues(
    materialSourceVariants,
    "material"
  );

  const hasMaterialOptions = allMaterials.length > 0;

  // Show materials matching the selected size.
  const materialVariants = hasSizes
    ? selectedSize
      ? materialSourceVariants.filter((variant) =>
          sameOption(variant.size, selectedSize)
        )
      : []
    : materialSourceVariants;

  const materials = getUniqueValues(
    materialVariants,
    "material"
  );

  const selectedColorImage =
    colorImages.find((item) =>
      sameOption(item.color_name, selectedColor?.name)
    )?.image || "";

  const displayedProductImage =
    selectedColorImage || product.image;

  const fields = getMeasurementFields(product.category);
  const sizeChart = getSizeChart(product.category);

  const isWishlisted = wishlist.some(
    (item) => Number(item.id) === Number(product.id)
  );

  // Default values are used internally when options do not exist.
  const stockSize = hasSizes ? selectedSize : "One Size";
  const stockColor = hasColorOptions
    ? selectedColor?.name
    : "Default";
  const stockMaterial = hasMaterialOptions
    ? selectedMaterial
    : "Default";

  // Find the exact stock combination.
  const matchingStock =
    (!hasColorOptions || selectedColor) &&
    (!hasSizes || selectedSize) &&
    (!hasMaterialOptions || selectedMaterial)
      ? stockVariants.find(
          (variant) =>
            sameOption(variant.size, stockSize) &&
            sameOption(variant.color, stockColor) &&
            sameOption(variant.material, stockMaterial)
        )
      : null;

  const availableStock = matchingStock
    ? Math.max(
        0,
        Number(matchingStock.stock_quantity) || 0
      )
    : 0;

  // Only require options that actually exist for this product.
  const hasAllOptions =
    (!hasColorOptions || Boolean(selectedColor)) &&
    (!hasSizes || Boolean(selectedSize)) &&
    (!hasMaterialOptions || Boolean(selectedMaterial));

  const stockReady =
    !stockLoading &&
    !stockError &&
    hasAllOptions &&
    Boolean(matchingStock);

  const isOutOfStock =
    stockReady && availableStock <= 0;

  const totalReviews = reviews.length;

  const averageRating =
    totalReviews > 0
      ? reviews.reduce(
          (total, review) =>
            total + Number(review.rating || 0),
          0
        ) / totalReviews
      : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter(
      (review) => Number(review.rating) === rating
    ).length,
  }));

  function handleMeasurementChange(key, value) {
    setMeasurements((current) => ({
      ...current,
      [key]: value,
    }));
  }

  function formatChartMeasurement(value) {
    return sizeUnit === "in"
      ? (value / 2.54).toFixed(1)
      : value;
  }

  function handleColorSelect(color) {
    setSelectedColor(color);
    setSelectedSize("");
    setSelectedMaterial("");
    setMeasurements({});
    setQuantity(1);
    setAdded(false);
  }

  function handleSizeSelect(size) {
    setSelectedSize(size);
    setSelectedMaterial("");
    setMeasurements({});
    setQuantity(1);
    setAdded(false);
  }

  function handleMaterialSelect(material) {
    setSelectedMaterial(material);
    setQuantity(1);
    setAdded(false);
  }

  function handleAddToCart() {
    if (hasColorOptions && !selectedColor) {
      alert("Please select a colour shade first ♡");
      return;
    }

    if (hasSizes && !selectedSize) {
      alert("Please select a size first ♡");
      return;
    }

    if (hasMaterialOptions && !selectedMaterial) {
      alert("Please select a material first ♡");
      return;
    }

    if (stockLoading) {
      alert("Please wait while we check stock availability ♡");
      return;
    }

    if (stockError) {
      alert("Stock information is unavailable. Please refresh and try again.");
      return;
    }

    if (!matchingStock || availableStock <= 0) {
      alert("This selected combination is currently unavailable ♡");
      return;
    }

    if (quantity > availableStock) {
      alert(`Only ${availableStock} item(s) are currently available.`);
      setQuantity(Math.max(1, availableStock));
      return;
    }

    const cleanedMeasurements = Object.fromEntries(
      Object.entries(measurements).filter(
        ([, value]) => value !== "" && value !== null
      )
    );

    const result = addToCart({
      ...product,
      selectedSize: stockSize,
      selectedColor: stockColor,
      selectedColorHex: selectedColor?.hex || "",
      selectedMaterial: stockMaterial,
      measurements: cleanedMeasurements,
      quantity,
      availableStock,
    });

    if (result?.success === false) {
      alert(
        result.message || "Unable to add this quantity to your bag."
      );
      return;
    }

    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setReviewError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 1024 * 1024) {
      setReviewError("Please choose an image smaller than 1 MB.");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setReviewPhoto(reader.result);
      setReviewError("");
    };

    reader.onerror = () => {
      setReviewError("Could not read this image. Please try again.");
    };

    reader.readAsDataURL(file);
  }

  function handleSubmitReview(event) {
    event.preventDefault();
    setReviewError("");
    setReviewMessage("");

    if (!reviewName.trim() || !reviewComment.trim()) {
      setReviewError("Please enter your name and review.");
      return;
    }

    if (reviewName.trim().length > 40) {
      setReviewError("Name must be 40 characters or fewer.");
      return;
    }

    if (reviewComment.trim().length > 500) {
      setReviewError("Review must be 500 characters or fewer.");
      return;
    }

    const newReview = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: reviewName.trim(),
      comment: reviewComment.trim(),
      rating: reviewRating,
      photo: reviewPhoto,
      date: new Date().toLocaleDateString("en-LK", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      helpful: 0,
      helpfulBy: [],
    };

    setReviews((current) => [newReview, ...current]);

    setReviewName("");
    setReviewComment("");
    setReviewRating(5);
    setReviewPhoto("");

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }

    setReviewMessage("Your review has been added. Thank you! ♡");
  }

  function handleHelpful(reviewId) {
    setReviews((current) =>
      current.map((review) => {
        if (review.id !== reviewId) return review;

        const alreadyMarked =
          review.helpfulBy?.includes("visitor");

        return {
          ...review,
          helpful: Math.max(
            0,
            (review.helpful || 0) + (alreadyMarked ? -1 : 1)
          ),
          helpfulBy: alreadyMarked
            ? review.helpfulBy.filter(
                (item) => item !== "visitor"
              )
            : [...(review.helpfulBy || []), "visitor"],
        };
      })
    );
  }

  return (
    <main className="product-details-page">
      <nav className="product-details-nav">
        <Link to="/shop" className="back-to-shop">
          <ArrowLeft size={17} />
          Back to Shop
        </Link>

        <Link to="/" className="product-logo">
          bashie<span>♡</span>
        </Link>

        <Link to="/cart" className="product-cart-link">
          <ShoppingBag size={19} />
          Bag ({cartCount})
        </Link>
      </nav>

      <section className="product-details-container">
        <div className="product-gallery">
          <img
            src={displayedProductImage}
            alt={`${product.name}${
              selectedColor ? ` - ${selectedColor.name}` : ""
            }`}
          />
        </div>

        <div className="product-information">
          <p className="product-category">
            {product.category} Collection ♡
          </p>

          <h1>{product.name}</h1>

          <h2>
            Rs. {Number(product.price).toLocaleString("en-LK")}
          </h2>

          <p className="product-description">
            {product.description}
          </p>

          {/* SIZE */}
          {hasSizes && (
            <div className="product-option">
              <div className="size-selection-heading">
                <h3>
                  Select Size <span>{selectedSize}</span>
                </h3>

                {sizeChart && (
                  <button
                    type="button"
                    className="size-guide-trigger"
                    onClick={() => setShowSizeGuide(true)}
                  >
                    <Ruler size={15} />
                    Size Guide ♡
                  </button>
                )}
              </div>

              {hasColorOptions && !selectedColor ? (
                <p className="stock-select-message">
                  Choose a colour first to see its available sizes.
                </p>
              ) : sizes.length === 0 ? (
                <p className="stock-error-message">
                  <AlertCircle size={15} />
                  No sizes are available for this product.
                </p>
              ) : (
                <div className="product-size-options">
                  {sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      className={selectedSize === size ? "selected" : ""}
                      onClick={() => handleSizeSelect(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* MEASUREMENTS */}
          {fields.length > 0 && hasSizes && selectedSize && (
            <div className="product-option measurement-option">
              <div className="measurement-heading">
                <div>
                  <h3>
                    <Ruler size={16} />
                    Custom Measurements
                  </h3>

                  <p>
                    Optional · Enter your measurements in centimetres.
                  </p>
                </div>

                <span className="measurement-size-label">
                  Size {selectedSize}
                </span>
              </div>

              <div className="measurement-grid">
                {fields.map((field) => (
                  <label key={field.key}>
                    <span>{field.label}</span>

                    <div className="measurement-input-wrap">
                      <input
                        type="number"
                        min="0"
                        max="300"
                        step="0.1"
                        value={measurements[field.key] || ""}
                        onChange={(event) =>
                          handleMeasurementChange(
                            field.key,
                            event.target.value
                          )
                        }
                        placeholder="Optional"
                      />

                      <span>cm</span>
                    </div>
                  </label>
                ))}
              </div>

              <p className="measurement-note">
                ♡ You can leave any or all fields blank.
              </p>
            </div>
          )}

          {/* COLOUR */}
          {hasColorOptions && (
            <div className="product-option">
              <h3>
                Select Colour Shade{" "}
                <span>{selectedColor?.name || ""}</span>
              </h3>

              <div className="product-shade-options">
                {colors.map((color) => (
                  <button
                    type="button"
                    key={color.name}
                    className={
                      selectedColor?.name === color.name
                        ? "selected"
                        : ""
                    }
                    onClick={() => handleColorSelect(color)}
                  >
                    <span
                      className="shade-dot"
                      style={{ backgroundColor: color.hex }}
                    />

                    {color.name}

                    {selectedColor?.name === color.name && (
                      <Check size={14} />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* MATERIAL */}
          {hasMaterialOptions && (
            <div className="product-option">
              <h3>
                Select Material{" "}
                <span>{selectedMaterial}</span>
              </h3>

              {hasSizes && !selectedSize ? (
                <p className="stock-select-message">
                  Select a size to see available materials.
                </p>
              ) : materials.length > 0 ? (
                <div className="product-material-options">
                  {materials.map((material) => (
                    <button
                      type="button"
                      key={material}
                      className={
                        selectedMaterial === material
                          ? "selected"
                          : ""
                      }
                      onClick={() => handleMaterialSelect(material)}
                    >
                      {material}

                      {selectedMaterial === material && (
                        <Check size={14} />
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="stock-error-message">
                  <AlertCircle size={15} />
                  No materials are available for this selection.
                </p>
              )}
            </div>
          )}

          {/* STOCK AVAILABILITY */}
          <div className="product-stock-card">
            <div className="product-stock-heading">
              <PackageCheck size={17} />
              <span>Stock Availability</span>
            </div>

            {stockLoading ? (
              <p className="stock-loading-message">
                Checking availability...
              </p>
            ) : stockError ? (
              <p className="stock-error-message">
                <AlertCircle size={15} />
                {stockError}
              </p>
            ) : stockVariants.length === 0 ? (
              <p className="stock-error-message">
                <AlertCircle size={15} />
                No stock variants have been added for this product.
              </p>
            ) : !hasAllOptions ? (
              <p className="stock-select-message">
                {hasColorOptions && !selectedColor
                  ? "Select a colour to check availability."
                  : hasSizes && !selectedSize
                    ? "Select a size to check availability."
                    : hasMaterialOptions && !selectedMaterial
                      ? "Select a material to check availability."
                      : "Select your options to check availability."}
              </p>
            ) : !matchingStock ? (
              <p className="stock-error-message">
                <AlertCircle size={15} />
                This combination is not available.
              </p>
            ) : availableStock <= 0 ? (
              <p className="stock-out-message">
                <AlertCircle size={15} />
                Currently out of stock
              </p>
            ) : availableStock <= 3 ? (
              <p className="stock-low-message">
                <AlertCircle size={15} />
                Only {availableStock} left in stock!
              </p>
            ) : (
              <p className="stock-available-message">
                <Check size={15} />
                In stock · {availableStock} available
              </p>
            )}
          </div>

          {/* QUANTITY */}
          <div className="product-option product-quantity-section">
            <h3>Quantity</h3>

            <div className="product-quantity">
              <button
                type="button"
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(current + 1, availableStock)
                  )
                }
                disabled={
                  !stockReady ||
                  availableStock <= 0 ||
                  quantity >= availableStock
                }
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>

            {stockReady && availableStock > 0 && (
              <p className="stock-quantity-hint">
                Maximum available quantity: {availableStock}
              </p>
            )}
          </div>

          {/* ACTION BUTTONS */}
          <div className="product-action-buttons">
            <button
              type="button"
              className={`product-add-to-bag ${added ? "added" : ""}`}
              onClick={handleAddToCart}
              disabled={
                stockLoading ||
                Boolean(stockError) ||
                !hasAllOptions ||
                !matchingStock ||
                availableStock <= 0
              }
            >
              {added ? (
                <Check size={18} />
              ) : (
                <ShoppingBag size={18} />
              )}

              {added
                ? "Added to Bag ♡"
                : isOutOfStock
                  ? "Out of Stock"
                  : "Add to Bag"}
            </button>

            <button
              type="button"
              className={`product-wishlist-button ${
                isWishlisted ? "wishlisted" : ""
              }`}
              onClick={() => toggleWishlist(product)}
              aria-label="Toggle wishlist"
            >
              <Heart
                size={20}
                fill={isWishlisted ? "currentColor" : "none"}
              />
            </button>
          </div>

          <p className="product-note">
            ♡ A little something pretty, just for you.
          </p>
        </div>
      </section>

      {/* SIZE GUIDE */}
      {showSizeGuide && sizeChart && (
        <div
          className="size-guide-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setShowSizeGuide(false);
            }
          }}
        >
          <section
            className="size-guide-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="size-guide-title"
            ref={sizeGuideRef}
            tabIndex={-1}
          >
            <button
              type="button"
              className="size-guide-close"
              onClick={() => setShowSizeGuide(false)}
              aria-label="Close size guide"
            >
              <X size={19} />
            </button>

            <div className="size-guide-top">
              <div className="size-guide-icon">
                <Ruler size={23} />
              </div>

              <span className="size-guide-eyebrow">
                A LITTLE HELP FROM BASHIE
              </span>

              <h2 id="size-guide-title">Find Your Fit ♡</h2>

              <p>
                A little guide to understanding our{" "}
                {product.category.toLowerCase()} sizes.
              </p>
            </div>

            <div className="size-guide-unit-row">
              <span>Measurements</span>

              <div className="size-guide-unit-toggle">
                <button
                  type="button"
                  className={sizeUnit === "cm" ? "active" : ""}
                  onClick={() => setSizeUnit("cm")}
                >
                  CM
                </button>

                <button
                  type="button"
                  className={sizeUnit === "in" ? "active" : ""}
                  onClick={() => setSizeUnit("in")}
                >
                  Inches
                </button>
              </div>
            </div>

            <div className="size-guide-table-wrap">
              <table className="size-guide-table">
                <thead>
                  <tr>
                    {sizeChart.columns.map((column) => (
                      <th key={column}>{column}</th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {sizeChart.rows.map((row) => (
                    <tr
                      key={row.size}
                      className={
                        selectedSize === row.size
                          ? "current-size-row"
                          : ""
                      }
                    >
                      <td>
                        <span className="size-guide-size-pill">
                          {row.size}
                        </span>
                      </td>

                      {row.values.map((value, index) => (
                        <td key={`${row.size}-${index}`}>
                          {formatChartMeasurement(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="size-guide-unit-note">
              All measurements are displayed in{" "}
              {sizeUnit === "cm"
                ? "centimetres (cm)"
                : "inches (in)"}.
            </p>

            <div className="size-guide-demo-note">
              <Info size={16} />

              <p>
                Sample size-chart values for demonstration only.
                Actual garment measurements should be confirmed before ordering.
              </p>
            </div>

            <div className="size-guide-howto">
              <h3>
                <Heart size={16} />
                How to Measure
              </h3>

              <div className="size-guide-tips">
                {sizeChart.tips.map((tip) => (
                  <div className="size-guide-tip" key={tip.label}>
                    <span>{tip.label}</span>
                    <p>{tip.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <button
              type="button"
              className="size-guide-done"
              onClick={() => setShowSizeGuide(false)}
            >
              Got it, thank you ♡
            </button>

            <p className="size-guide-footer">
              Made with love by Bashie 🌷
            </p>
          </section>
        </div>
      )}

      {/* CUSTOMER REVIEWS */}
      <section className="reviews-section">
        <div className="reviews-heading">
          <p className="reviews-eyebrow">
            THE BASHIE COMMUNITY
          </p>

          <h2>
            Customer Reviews <span>♡</span>
          </h2>

          <p>
            Little love notes from people who adore this piece.
          </p>
        </div>

        <div className="reviews-summary">
          <div className="reviews-average">
            <strong>
              {totalReviews ? averageRating.toFixed(1) : "—"}
            </strong>

            <div className="reviews-average-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={17}
                  fill={
                    star <= Math.round(averageRating)
                      ? "currentColor"
                      : "none"
                  }
                />
              ))}
            </div>

            <span>
              {totalReviews}{" "}
              {totalReviews === 1 ? "review" : "reviews"}
            </span>
          </div>

          <div className="reviews-breakdown">
            {ratingCounts.map(({ rating, count }) => (
              <div className="rating-row" key={rating}>
                <span>
                  {rating} <Star size={12} fill="currentColor" />
                </span>

                <div className="rating-bar">
                  <div
                    className="rating-bar-fill"
                    style={{
                      width: `${
                        totalReviews ? (count / totalReviews) * 100 : 0
                      }%`,
                    }}
                  />
                </div>

                <span className="rating-count">{count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="write-review-card">
          <div className="write-review-heading">
            <div>
              <span className="review-small-label">
                SHARE YOUR LOVE
              </span>

              <h3>
                Write a Review <span>♡</span>
              </h3>

              <p>
                Tell everyone what you think about this product.
              </p>
            </div>

            <div className="review-heading-icon">
              <MessageCircle size={25} />
            </div>
          </div>

          <form onSubmit={handleSubmitReview} className="review-form">
            <label>Your Rating</label>

            <div className="review-star-picker">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  className={star <= reviewRating ? "active" : ""}
                  onClick={() => setReviewRating(star)}
                  aria-label={`Rate ${star} out of 5 stars`}
                >
                  <Star
                    size={25}
                    fill={
                      star <= reviewRating ? "currentColor" : "none"
                    }
                  />
                </button>
              ))}

              <span>
                {
                  [
                    "",
                    "Not great",
                    "Could be better",
                    "Good",
                    "Very good",
                    "Loved it!",
                  ][reviewRating]
                }
              </span>
            </div>

            <label htmlFor="review-name">Your Name</label>

            <input
              id="review-name"
              type="text"
              placeholder="Enter your name"
              value={reviewName}
              onChange={(event) => setReviewName(event.target.value)}
              maxLength={40}
            />

            <label htmlFor="review-comment">Your Review</label>

            <textarea
              id="review-comment"
              placeholder="Share your experience with this product..."
              value={reviewComment}
              onChange={(event) => setReviewComment(event.target.value)}
              maxLength={500}
              rows={4}
            />

            <div className="review-character-count">
              {reviewComment.length}/500
            </div>

            <div className="review-upload-area">
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                hidden
                id="review-photo"
              />

              <button
                type="button"
                className="review-upload-button"
                onClick={() => photoInputRef.current?.click()}
              >
                <Camera size={17} />
                {reviewPhoto ? "Change Photo" : "Add a Photo"}
              </button>

              <span>Optional · Max 1 MB</span>

              {reviewPhoto && (
                <div className="review-photo-preview">
                  <img src={reviewPhoto} alt="Review upload preview" />

                  <button
                    type="button"
                    onClick={() => {
                      setReviewPhoto("");

                      if (photoInputRef.current) {
                        photoInputRef.current.value = "";
                      }
                    }}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {reviewError && (
              <p className="review-error">{reviewError}</p>
            )}

            {reviewMessage && (
              <p className="review-success">{reviewMessage}</p>
            )}

            <button type="submit" className="submit-review-button">
              Submit Review <Heart size={16} />
            </button>
          </form>
        </div>

        <div className="customer-reviews-list">
          <div className="customer-reviews-title">
            <h3>What People Are Saying</h3>

            <span>
              {totalReviews}{" "}
              {totalReviews === 1 ? "review" : "reviews"}
            </span>
          </div>

          {totalReviews === 0 ? (
            <div className="no-reviews-card">
              <div className="no-reviews-icon">
                <Heart size={27} />
              </div>

              <h3>No reviews yet ♡</h3>

              <p>
                Be the first to share your thoughts about this lovely piece!
              </p>
            </div>
          ) : (
            reviews.map((review) => {
              const markedHelpful =
                review.helpfulBy?.includes("visitor") || false;

              return (
                <article
                  className="customer-review-card"
                  key={review.id}
                >
                  <div className="customer-review-top">
                    <div className="reviewer-avatar">
                      {review.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="reviewer-details">
                      <h4>{review.name}</h4>
                      <span>{review.date}</span>
                    </div>

                    <div className="customer-review-stars">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          size={14}
                          fill={
                            star <= review.rating
                              ? "currentColor"
                              : "none"
                          }
                        />
                      ))}
                    </div>
                  </div>

                  <p className="customer-review-comment">
                    {review.comment}
                  </p>

                  {review.photo && (
                    <img
                      className="customer-review-photo"
                      src={review.photo}
                      alt={`Photo shared by ${review.name}`}
                    />
                  )}

                  <div className="customer-review-bottom">
                    <button
                      type="button"
                      className={
                        markedHelpful ? "helpful-active" : ""
                      }
                      onClick={() => handleHelpful(review.id)}
                    >
                      <ThumbsUp size={15} />
                      Helpful ({review.helpful || 0})
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
}

export default ProductDetails;
