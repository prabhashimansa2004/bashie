
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Heart,
  ShoppingBag,
  Package,
  Settings,
  Camera,
  Pencil,
  Save,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";
import "./Profile.css";

function Profile() {
  const { wishlist, cartCount } = useShop();

  const [name, setName] = useState("Bashie Girl");
  const [email, setEmail] = useState("hello@example.com");
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState(
    "Just a girl who loves fashion, pink and cute outfits ♡"
  );

  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) {
      return;
    }

    setEditing(false);
    setSaved(true);
  }

  return (
    <div className="profile-page">
      {/* Navigation */}
      <nav className="profile-nav">
        <Link to="/" className="profile-logo">
          bashie<span>♡</span>
        </Link>

        <Link to="/" className="profile-back">
          <ArrowLeft size={16} />
          Back to Home
        </Link>
      </nav>

      {/* Profile Header */}
      <div className="profile-banner">
        <div className="profile-avatar">
          <UserRound size={42} />
          <span className="profile-camera">
            <Camera size={15} />
          </span>
        </div>

        <h1>{name}</h1>
        <p>Welcome to your little fashion world ♡</p>

        <span className="profile-member">
          <Sparkles size={14} />
          Bashie Member
        </span>
      </div>

      {/* Main Content */}
      <div className="profile-container">
        {/* Quick Access Cards */}
        <div className="profile-quick-grid">
          <Link to="/wishlist" className="profile-quick-card">
            <Heart size={25} />
            <h3>My Wishlist</h3>
            <p>{wishlist.length} saved favourites</p>
          </Link>

          <Link to="/cart" className="profile-quick-card">
            <ShoppingBag size={25} />
            <h3>My Bag</h3>
            <p>{cartCount} items</p>
          </Link>

          <div className="profile-quick-card">
            <Package size={25} />
            <h3>My Orders</h3>
            <p>Coming soon ♡</p>
          </div>

          <div className="profile-quick-card">
            <Settings size={25} />
            <h3>Settings</h3>
            <p>Coming soon ♡</p>
          </div>
        </div>

        {/* Personal Information */}
        <section className="profile-details">
          <div className="profile-section-heading">
            <div>
              <p>GET TO KNOW YOU ♡</p>
              <h2>My Personal Details</h2>
            </div>

            {!editing && (
              <button
                type="button"
                className="profile-edit-button"
                onClick={() => {
                  setEditing(true);
                  setSaved(false);
                }}
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          {saved && (
            <p className="profile-success" role="status">
              Profile updated for this session ♡
            </p>
          )}

          <form onSubmit={handleSave} className="profile-form">
            <div className="profile-form-grid">
              <div className="profile-field">
                <label htmlFor="profile-name">Full Name</label>
                <input
                  id="profile-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!editing}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-email">Email Address</label>
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={!editing}
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-phone">Phone Number</label>
                <input
                  id="profile-phone"
                  type="tel"
                  placeholder="Your phone number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  disabled={!editing}
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profile-bio">About Me</label>
                <input
                  id="profile-bio"
                  type="text"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  disabled={!editing}
                />
              </div>
            </div>

            {editing && (
              <div className="profile-actions">
                <button
                  type="button"
                  className="profile-cancel-button"
                  onClick={() => setEditing(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="profile-save-button">
                  <Save size={16} />
                  Save Changes
                </button>
              </div>
            )}
          </form>
        </section>

        {/* Fashion Preferences */}
        <section className="profile-fashion">
          <Sparkles size={24} />
          <h2>My Fashion Preferences</h2>
          <p>
            Soon you'll be able to save your favourite styles,
            colours and fashion inspirations here!
          </p>

          <span>Coming Soon ♡</span>
        </section>
      </div>
    </div>
  );
}

export default Profile;
