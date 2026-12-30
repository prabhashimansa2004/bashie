
import { useEffect, useState, useCallback } from "react";
import "./Profile.css";
import Cropper from "react-easy-crop";
import { Link, useNavigate } from "react-router-dom";
import {
  UserRound, Heart, ShoppingBag, Package, Settings,
  Pencil, Save, ArrowLeft, Sparkles, LogOut,
  ChevronRight, Mail, Phone, Flower2, Camera,
  Trash2, X, ZoomIn, Check, ChevronDown,
  CalendarDays, MapPin
} from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";
import { supabase } from "../supabase.js";

function createCroppedImage(imageSrc, pixelCrop) {
  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;
      const context = canvas.getContext("2d");

      if (!context) {
        reject(new Error("Could not prepare the cropped image."));
        return;
      }

      context.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height
      );

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Could not crop this image."));
        },
        "image/jpeg",
        0.92
      );
    };

    image.onerror = () =>
      reject(new Error("Could not load the selected image."));

    image.src = imageSrc;
  });
}

function formatPrice(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;
}

function formatDate(value) {
  if (!value) return "Date unavailable";

  return new Date(value).toLocaleDateString("en-LK", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatMeasurementName(name) {
  return name
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (letter) => letter.toUpperCase());
}

function Profile() {
  const { wishlist, cartCount } = useShop();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState(
    "Just a girl who loves fashion, pink and cute outfits ♡"
  );

  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Orders
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);

  // Crop states
  const [cropImage, setCropImage] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  // Load profile
  useEffect(() => {
    let active = true;

    async function loadProfile() {
      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        navigate("/login", { replace: true });
        return;
      }

      const currentUser = data.user;

      setUser(currentUser);
      setName(currentUser.user_metadata?.full_name || "");
      setEmail(currentUser.email || "");
      setPhone(currentUser.user_metadata?.phone || "");
      setBio(
        currentUser.user_metadata?.bio ||
          "Just a girl who loves fashion, pink and cute outfits ♡"
      );
      setAvatarUrl(currentUser.user_metadata?.avatar_url || "");
      setLoading(false);
    }

    loadProfile();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT" || !session?.user) {
        navigate("/login", { replace: true });
      } else if (event === "USER_UPDATED") {
        setUser(session.user);
        setAvatarUrl(session.user.user_metadata?.avatar_url || "");
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  // Load orders belonging to the logged-in user
  useEffect(() => {
    if (!user?.id) return;

    let active = true;

    async function loadOrders() {
      setOrdersLoading(true);
      setOrdersError("");

      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (!active) return;

      if (orderError) {
        console.error("Orders loading error:", orderError.message);
        setOrdersError("Couldn't load your orders. Please try again ♡");
        setOrdersLoading(false);
        return;
      }

      const savedOrders = orderData || [];

      if (savedOrders.length === 0) {
        setOrders([]);
        setOrdersLoading(false);
        return;
      }

      const orderIds = savedOrders.map((order) => order.id);

      const { data: itemData, error: itemError } = await supabase
        .from("order_items")
        .select("*")
        .in("order_id", orderIds);

      if (!active) return;

      if (itemError) {
        console.error("Order items loading error:", itemError.message);
        setOrdersError("Your orders loaded, but some item details couldn't be loaded.");
        setOrdersLoading(false);
        return;
      }

      const groupedOrders = savedOrders.map((order) => ({
        ...order,
        items: (itemData || []).filter(
          (item) => String(item.order_id) === String(order.id)
        ),
      }));

      setOrders(groupedOrders);
      setOrdersLoading(false);
    }

    loadOrders();

    return () => {
      active = false;
    };
  }, [user?.id]);

  // Select profile photo
  function handlePhotoSelect(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose an image file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Please choose an image smaller than 5 MB.");
      return;
    }

    setError("");
    setSaved(false);
    setCropImage(URL.createObjectURL(file));
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  }

  function closeCropper() {
    if (cropImage) URL.revokeObjectURL(cropImage);

    setCropImage(null);
    setCroppedAreaPixels(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
  }

  const onCropComplete = useCallback((_area, pixels) => {
    setCroppedAreaPixels(pixels);
  }, []);

  // Upload cropped photo
  async function handlePhotoUpload() {
    if (!cropImage || !croppedAreaPixels || !user?.id) {
      setError("Please select and crop a photo first.");
      return;
    }

    setUploadingPhoto(true);
    setError("");
    setSaved(false);

    let filePath = "";

    try {
      const croppedBlob = await createCroppedImage(
        cropImage,
        croppedAreaPixels
      );

      filePath = `${user.id}/${Date.now()}-profile.jpg`;

      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(filePath, croppedBlob, {
          cacheControl: "3600",
          upsert: false,
          contentType: "image/jpeg",
        });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from("avatars")
        .getPublicUrl(filePath);

      const newAvatarUrl = publicUrlData.publicUrl;
      const oldAvatarPath = user.user_metadata?.avatar_path;

      const { data, error: metadataError } =
        await supabase.auth.updateUser({
          data: {
            ...user.user_metadata,
            avatar_url: newAvatarUrl,
            avatar_path: filePath,
          },
        });

      if (metadataError) {
        await supabase.storage.from("avatars").remove([filePath]);
        throw metadataError;
      }

      if (oldAvatarPath) {
        await supabase.storage.from("avatars").remove([oldAvatarPath]);
      }

      setUser(data.user);
      setAvatarUrl(newAvatarUrl);
      closeCropper();
      setSaved(true);
    } catch (uploadError) {
      setError(uploadError.message || "Could not upload your photo.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  // Remove profile photo
  async function handleRemovePhoto() {
    if (!user) return;

    setUploadingPhoto(true);
    setError("");

    const oldAvatarPath = user.user_metadata?.avatar_path;

    const { data, error: metadataError } =
      await supabase.auth.updateUser({
        data: {
          ...user.user_metadata,
          avatar_url: "",
          avatar_path: "",
        },
      });

    if (metadataError) {
      setUploadingPhoto(false);
      setError(metadataError.message);
      return;
    }

    if (oldAvatarPath) {
      await supabase.storage.from("avatars").remove([oldAvatarPath]);
    }

    setUser(data.user);
    setAvatarUrl("");
    setUploadingPhoto(false);
    setSaved(true);
  }

  // Save profile details
  async function handleSave(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      setError("Please enter your name and email address.");
      return;
    }

    setSaving(true);
    setError("");
    setSaved(false);

    const { data, error: updateError } =
      await supabase.auth.updateUser({
        email: email.trim(),
        data: {
          full_name: name.trim(),
          phone: phone.trim(),
          bio: bio.trim(),
          avatar_url: avatarUrl,
          avatar_path: user?.user_metadata?.avatar_path || "",
        },
      });

    setSaving(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setUser(data.user);
    setEditing(false);
    setSaved(true);

    if (data.user?.new_email) {
      setError(
        "Please check your email to confirm your new email address."
      );
    }
  }

  function handleCancel() {
    setName(user?.user_metadata?.full_name || "");
    setEmail(user?.email || "");
    setPhone(user?.user_metadata?.phone || "");
    setBio(
      user?.user_metadata?.bio ||
        "Just a girl who loves fashion, pink and cute outfits ♡"
    );
    setEditing(false);
    setSaved(false);
    setError("");
  }

  async function handleLogout() {
    setLoggingOut(true);
    setError("");

    const { error: logoutError } = await supabase.auth.signOut();

    setLoggingOut(false);

    if (logoutError) {
      setError(logoutError.message);
      return;
    }

    navigate("/login", { replace: true });
  }

  function toggleOrder(orderId) {
    setExpandedOrder((current) =>
      String(current) === String(orderId) ? null : orderId
    );
  }

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <p>Loading your Bashie profile... ♡</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <nav className="profile-nav">
        <Link to="/" className="profile-logo">
          bashie<span>♡</span>
        </Link>

        <Link to="/" className="profile-back">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </nav>

      {/* Hero */}
      <section className="profile-hero">
        <div className="profile-hero-decoration decoration-one">♡</div>
        <div className="profile-hero-decoration decoration-two">✿</div>
        <div className="profile-hero-decoration decoration-three">♡</div>

        <div className="profile-hero-content">
          <div className="profile-avatar-wrap">
            <div className="profile-avatar">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Your Bashie profile" />
              ) : (
                <UserRound size={43} strokeWidth={1.4} />
              )}

              <span className="profile-avatar-sparkle">
                <Sparkles size={15} />
              </span>
            </div>

            <label
              className={`profile-photo-upload ${
                uploadingPhoto ? "is-uploading" : ""
              }`}
              title="Upload profile photo"
            >
              <Camera size={15} />
              <span>
                {uploadingPhoto ? "Uploading..." : "Change photo"}
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handlePhotoSelect}
                disabled={uploadingPhoto}
              />
            </label>

            {avatarUrl && (
              <button
                type="button"
                className="profile-photo-remove"
                onClick={handleRemovePhoto}
                disabled={uploadingPhoto}
                title="Remove profile photo"
              >
                <Trash2 size={14} />
                Remove
              </button>
            )}
          </div>

          <div className="profile-welcome">
            <span className="profile-welcome-label">
              <Sparkles size={14} />
              YOUR LITTLE FASHION SPACE
            </span>

            <h1>Hello, {name || "Bashie Member"}!</h1>
            <p>Welcome back to your little fashion world ♡</p>

            <span className="profile-member">
              <Flower2 size={14} />
              BASHIE MEMBER
            </span>
          </div>
        </div>
      </section>

      <div className="profile-container">
        <div className="profile-intro">
          <div>
            <p className="profile-eyebrow">YOUR DASHBOARD</p>
            <h2>My Account <span>♡</span></h2>
            <p className="profile-intro-text">
              Everything lovely, all in one place.
            </p>
          </div>
        </div>

        {/* Dashboard Cards */}
        <div className="profile-quick-grid">
          <Link to="/wishlist" className="profile-quick-card wishlist-card">
            <div className="quick-card-top">
              <div className="quick-icon"><Heart size={23} /></div>
              <ChevronRight size={19} className="quick-arrow" />
            </div>
            <h3>My Wishlist</h3>
            <p>{wishlist.length} saved favourites</p>
            <span className="quick-card-bottom">YOUR LOVELY PICKS ♡</span>
          </Link>

          <Link to="/cart" className="profile-quick-card bag-card">
            <div className="quick-card-top">
              <div className="quick-icon"><ShoppingBag size={23} /></div>
              <ChevronRight size={19} className="quick-arrow" />
            </div>
            <h3>My Shopping Bag</h3>
            <p>{cartCount} items in your bag</p>
            <span className="quick-card-bottom">READY FOR YOU ♡</span>
          </Link>

          <a href="#my-orders" className="profile-quick-card orders-card">
            <div className="quick-card-top">
              <div className="quick-icon"><Package size={23} /></div>
              <ChevronRight size={19} className="quick-arrow" />
            </div>
            <h3>My Orders</h3>
            <p>
              {ordersLoading
                ? "Loading orders..."
                : `${orders.length} ${
                    orders.length === 1 ? "order" : "orders"
                  } placed`}
            </p>
            <span className="quick-card-bottom">VIEW YOUR ORDERS ♡</span>
          </a>

          <div className="profile-quick-card settings-card">
            <div className="quick-card-top">
              <div className="quick-icon"><Settings size={23} /></div>
              <Sparkles size={18} className="quick-arrow" />
            </div>
            <h3>Settings</h3>
            <p>Coming soon ♡</p>
            <span className="quick-card-bottom">YOUR PREFERENCES</span>
          </div>
        </div>

        {/* My Orders */}
        <section className="profile-orders-section" id="my-orders">
          <div className="profile-orders-heading">
            <div>
              <p className="profile-eyebrow">YOUR BASHIE PURCHASES ♡</p>
              <h2>My Orders</h2>
              <p>All your lovely finds, together in one place.</p>
            </div>
            <Package size={28} />
          </div>

          {ordersLoading && (
            <div className="profile-orders-message">
              Loading your orders... ♡
            </div>
          )}

          {!ordersLoading && ordersError && (
            <div className="profile-orders-message profile-orders-error">
              {ordersError}
            </div>
          )}

          {!ordersLoading && !ordersError && orders.length === 0 && (
            <div className="profile-orders-empty">
              <div className="profile-orders-empty-icon">
                <ShoppingBag size={30} />
              </div>
              <h3>No orders yet ♡</h3>
              <p>Your future favourite finds will appear here.</p>
              <Link to="/shop" className="profile-orders-shop-link">
                Explore the Shop
              </Link>
            </div>
          )}

          {!ordersLoading && !ordersError && orders.length > 0 && (
            <div className="profile-orders-list">
              {orders.map((order) => {
                const isExpanded =
                  String(expandedOrder) === String(order.id);

                const status = String(order.status || "pending")
                  .toLowerCase();

                return (
                  <article className="profile-order-card" key={order.id}>
                    <button
                      type="button"
                      className="profile-order-summary"
                      onClick={() => toggleOrder(order.id)}
                      aria-expanded={isExpanded}
                    >
                      <div className="profile-order-main">
                        <div className="profile-order-icon">
                          <Package size={21} />
                        </div>

                        <div className="profile-order-heading-text">
                          <h3>Order #{order.id}</h3>
                          <p>
                            <CalendarDays size={13} />
                            {formatDate(order.created_at)}
                          </p>
                        </div>
                      </div>

                      <div className="profile-order-right">
                        <span className={`profile-order-status status-${status}`}>
                          {status}
                        </span>
                        <strong>{formatPrice(order.total)}</strong>
                        <ChevronDown
                          size={19}
                          className={isExpanded ? "order-chevron-open" : ""}
                        />
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="profile-order-details">
                        <div className="profile-order-meta">
                          <div>
                            <span>Order Number</span>
                            <strong>#{order.id}</strong>
                          </div>

                          <div>
                            <span>Order Total</span>
                            <strong>{formatPrice(order.total)}</strong>
                          </div>

                          <div>
                            <span>Customer</span>
                            <strong>{order.customer_name || name}</strong>
                          </div>

                          <div>
                            <span>Delivery City</span>
                            <strong>
                              {order.city || "Not available"}
                            </strong>
                          </div>
                        </div>

                        <h4 className="profile-order-items-title">
                          Order Items
                        </h4>

                        {order.items?.length > 0 ? (
                          <div className="profile-order-items">
                            {order.items.map((item) => {
                              const measurements =
                                item.measurements &&
                                typeof item.measurements === "object"
                                  ? item.measurements
                                  : {};

                              return (
                                <div
                                  className="profile-order-item"
                                  key={item.id}
                                >
                                  <img
                                    src={
                                      item.product_image ||
                                      "/placeholder-product.png"
                                    }
                                    alt={item.product_name}
                                  />

                                  <div className="profile-order-item-info">
                                    <h5>{item.product_name}</h5>

                                    {item.selected_size && (
                                      <p>Size: {item.selected_size}</p>
                                    )}

                                    {item.selected_color && (
                                      <p>Colour: {item.selected_color}</p>
                                    )}

                                    {item.selected_material && (
                                      <p>Material: {item.selected_material}</p>
                                    )}

                                    <p>Quantity: {item.quantity}</p>

                                    {Object.keys(measurements).length > 0 && (
                                      <div className="profile-order-measurements">
                                        <strong>Custom Measurements ♡</strong>
                                        {Object.entries(measurements).map(
                                          ([key, value]) => (
                                            <span key={key}>
                                              {formatMeasurementName(key)}: {value} cm
                                            </span>
                                          )
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  <strong className="profile-order-item-price">
                                    {formatPrice(
                                      Number(item.unit_price) *
                                      Number(item.quantity)
                                    )}
                                  </strong>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="profile-order-no-items">
                            No item details available for this order.
                          </p>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Personal Details */}
        <section className="profile-details">
          <div className="profile-section-heading">
            <div>
              <p className="profile-eyebrow">A LITTLE ABOUT YOU ♡</p>
              <h2>Personal Details</h2>
            </div>

            {!editing && (
              <button
                type="button"
                className="profile-edit-button"
                onClick={() => {
                  setEditing(true);
                  setSaved(false);
                  setError("");
                }}
              >
                <Pencil size={15} />
                Edit Profile
              </button>
            )}
          </div>

          {saved && (
            <p className="profile-success" role="status">
              <Sparkles size={16} />
              Your profile has been updated successfully ♡
            </p>
          )}

          {error && (
            <p className="profile-error" role="alert">{error}</p>
          )}

          <form onSubmit={handleSave} className="profile-form">
            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="profile-name">
                  <UserRound size={15} /> Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!editing || saving}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">
                  <Mail size={15} /> Email Address
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!editing || saving}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-phone">
                  <Phone size={15} /> Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  placeholder="Your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={!editing || saving}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-bio">
                  <Heart size={15} /> About Me
                </label>
                <input
                  id="profile-bio"
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={!editing || saving}
                />
              </div>
            </div>

            {editing && (
              <div className="profile-actions">
                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={handleCancel}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-button"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Fashion Section */}
        <section className="profile-fashion">
          <div className="fashion-decoration">✿</div>
          <div className="fashion-icon"><Sparkles size={25} /></div>
          <p className="profile-eyebrow">EXPRESS YOURSELF</p>
          <h2>Your Style, Your Story.</h2>
          <p>
            Your fashion journey is just getting started!
            Soon you'll be able to save your favourite styles,
            colours and outfit inspirations here.
          </p>
          <span className="fashion-coming-soon">
            SOMETHING LOVELY IS COMING ♡
          </span>
        </section>

        {/* Logout */}
        <div className="profile-logout-area">
          <button
            type="button"
            className="profile-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <LogOut size={17} />
            {loggingOut ? "Logging out..." : "Log Out"}
          </button>
        </div>
      </div>

      {/* Crop Photo Popup */}
      {cropImage && (
        <div
          className="profile-crop-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="crop-title"
        >
          <div className="profile-crop-modal">
            <div className="profile-crop-heading">
              <div>
                <span className="profile-eyebrow">MAKE IT YOURS ♡</span>
                <h2 id="crop-title">Crop your photo</h2>
              </div>

              <button
                type="button"
                className="profile-crop-close"
                onClick={closeCropper}
                disabled={uploadingPhoto}
                aria-label="Close crop editor"
              >
                <X size={19} />
              </button>
            </div>

            <div className="profile-crop-area">
              <Cropper
                image={cropImage}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>

            <div className="profile-zoom-control">
              <ZoomIn size={17} />
              <input
                aria-label="Zoom photo"
                type="range"
                min="1"
                max="3"
                step="0.05"
                value={zoom}
                onChange={(event) => setZoom(Number(event.target.value))}
                disabled={uploadingPhoto}
              />
            </div>

            <div className="profile-crop-actions">
              <button
                type="button"
                className="profile-crop-cancel"
                onClick={closeCropper}
                disabled={uploadingPhoto}
              >
                Cancel
              </button>

              <button
                type="button"
                className="profile-crop-save"
                onClick={handlePhotoUpload}
                disabled={uploadingPhoto || !croppedAreaPixels}
              >
                {uploadingPhoto ? "Uploading..." : (
                  <>
                    <Check size={16} />
                    Save Photo
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="profile-footer">
        <Link to="/" className="profile-logo">
          bashie<span>♡</span>
        </Link>
        <p>Made with love, just for your style ♡</p>
      </footer>
    </div>
  );
}

export default Profile;
