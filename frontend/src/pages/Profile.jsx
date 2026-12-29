
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Heart,
  ShoppingBag,
  Package,
  Settings,
  Pencil,
  Save,
  ArrowLeft,
  Sparkles,
  LogOut,
  ChevronRight,
  Mail,
  Phone,
  Flower2,
} from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";
import "./Profile.css";

function Profile() {
  const { wishlist, cartCount } = useShop();

  const currentUser = JSON.parse(
    localStorage.getItem("bashie_demo_user") || "null"
  );

  const [name, setName] = useState(currentUser?.name || "Bashie Girl");
  const [email, setEmail] = useState(
    currentUser?.email || "hello@example.com"
  );
  const [phone, setPhone] = useState("");
  const [bio, setBio] = useState(
    "Just a girl who loves fashion, pink and cute outfits ♡"
  );

  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  function handleSave(e) {
    e.preventDefault();

    if (!name.trim() || !email.trim()) return;

    const updatedUser = {
      ...currentUser,
      name: name.trim(),
      email: email.trim(),
    };

    localStorage.setItem(
      "bashie_demo_user",
      JSON.stringify(updatedUser)
    );

    setEditing(false);
    setSaved(true);
  }

  function handleCancel() {
    setName(currentUser?.name || "Bashie Girl");
    setEmail(currentUser?.email || "hello@example.com");
    setPhone("");
    setBio("Just a girl who loves fashion, pink and cute outfits ♡");
    setEditing(false);
    setSaved(false);
  }

  function handleLogout() {
    localStorage.removeItem("bashie_demo_user");
    window.location.href = "/login";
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

      {/* Welcome Banner */}
      <section className="profile-hero">
        <div className="profile-hero-decoration decoration-one">♡</div>
        <div className="profile-hero-decoration decoration-two">✿</div>
        <div className="profile-hero-decoration decoration-three">♡</div>

        <div className="profile-hero-content">
          <div className="profile-avatar">
            <UserRound size={43} strokeWidth={1.4} />
            <span className="profile-avatar-sparkle">
              <Sparkles size={15} />
            </span>
          </div>

          <div className="profile-welcome">
            <span className="profile-welcome-label">
              <Sparkles size={14} />
              YOUR LITTLE FASHION SPACE
            </span>

            <h1>Hello, {name}!</h1>

            <p>
              Welcome back to your little fashion world ♡
            </p>

            <span className="profile-member">
              <Flower2 size={14} />
              BASHIE MEMBER
            </span>
          </div>
        </div>
      </section>

      {/* Dashboard */}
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

        {/* Quick Access */}
        <div className="profile-quick-grid">

          <Link to="/wishlist" className="profile-quick-card wishlist-card">
            <div className="quick-card-top">
              <div className="quick-icon">
                <Heart size={23} />
              </div>
              <ChevronRight size={19} className="quick-arrow" />
            </div>

            <h3>My Wishlist</h3>
            <p>{wishlist.length} saved favourites</p>
            <span className="quick-card-bottom">YOUR LOVELY PICKS ♡</span>
          </Link>

          <Link to="/cart" className="profile-quick-card bag-card">
            <div className="quick-card-top">
              <div className="quick-icon">
                <ShoppingBag size={23} />
              </div>
              <ChevronRight size={19} className="quick-arrow" />
            </div>

            <h3>My Shopping Bag</h3>
            <p>{cartCount} items in your bag</p>
            <span className="quick-card-bottom">READY FOR YOU ♡</span>
          </Link>

          <div className="profile-quick-card orders-card">
            <div className="quick-card-top">
              <div className="quick-icon">
                <Package size={23} />
              </div>
              <Sparkles size={18} className="quick-arrow" />
            </div>

            <h3>My Orders</h3>
            <p>Coming soon ♡</p>
            <span className="quick-card-bottom">ORDER UPDATES</span>
          </div>

          <div className="profile-quick-card settings-card">
            <div className="quick-card-top">
              <div className="quick-icon">
                <Settings size={23} />
              </div>
              <Sparkles size={18} className="quick-arrow" />
            </div>

            <h3>Settings</h3>
            <p>Coming soon ♡</p>
            <span className="quick-card-bottom">YOUR PREFERENCES</span>
          </div>

        </div>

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

          <form onSubmit={handleSave} className="profile-form">

            <div className="profile-form-grid">

              <div className="profile-field">
                <label htmlFor="profile-name">
                  <UserRound size={15} />
                  Full Name
                </label>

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
                <label htmlFor="profile-email">
                  <Mail size={15} />
                  Email Address
                </label>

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
                <label htmlFor="profile-phone">
                  <Phone size={15} />
                  Phone Number
                </label>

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
                <label htmlFor="profile-bio">
                  <Heart size={15} />
                  About Me
                </label>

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
                  onClick={handleCancel}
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
          <div className="fashion-decoration">✿</div>

          <div className="fashion-icon">
            <Sparkles size={25} />
          </div>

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
          >
            <LogOut size={17} />
            Log Out
          </button>
        </div>

      </div>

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
