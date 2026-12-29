
import { Heart, Search, ShoppingBag, UserRound, ArrowRight, Camera } from "lucide-react";
import "./App.css";

const categories = [
  {
    name: "Dresses",
    image: "/images/bashie-dresses.jpg",
  },
  {
    name: "Tops",
    image: "/images/bashie-tops.jpg",
  },
  {
    name: "Accessories",
    image: "/images/bashie-accessories.jpg",
  },
];

const products = [
  {
    id: 1,
    name: "Pink Petal Ruffle Dress 🎀",
    price: 5500,
    image: "/images/bashie-dresses.jpg",
  },
  {
    id: 2,
    name: "Mint Cloud Cozy Top 🌿",
    price: 2500,
    image: "/images/bashie-tops.jpg",
  },
  {
    id: 3,
    name: "Elegant Mini Bag 👜",
    price: 1890,
    image: "/images/bashie-accessories.jpg",
  },
  {
    id: 4,
    name: "Soft Summer Dress 🌸",
    price: 3200,
    image: "/images/bashie-frock.jpg",
  },
];

function App() {
  return (
    <div className="app">

      <div className="announcement">
        A little pink, a lot of style ♡ Welcome to Bashie
      </div>

      <header className="header">
        <a href="/" className="logo">
          bashie<span>♡</span>
        </a>

        <nav className="navigation">
          <a href="/">Home</a>
          <a href="/shop">Shop</a>
          <a href="/#arrivals">New Arrivals</a>
          <a href="/community">Community</a>
          <a href="/wardrobe">Wardrobe</a>
          <a href="/stylist">AI Stylist</a>
        </nav>

        <div className="header-icons">
          <a href="/shop" aria-label="Search">
            <Search size={20} />
          </a>
          <a href="/wishlist" aria-label="Wishlist">
            <Heart size={20} />
          </a>
          <a href="/cart" aria-label="Shopping Bag">
            <ShoppingBag size={20} />
          </a>
          <a href="/login" aria-label="Login">
            <UserRound size={20} />
          </a>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">WELCOME TO BASHIE</p>
            <h1>Your Style.<br /><em>Your Story.</em></h1>
            <p className="hero-description">
              Discover pieces that feel like you. Beautiful fashion,
              everyday inspiration, and a little extra pink.
            </p>
            <a href="#arrivals" className="primary-button">
              Explore Collection <ArrowRight size={17} />
            </a>
          </div>

          <div className="hero-image">
            <img
              src="/images/bashie-hero.jpg.png"
              alt="Fashion editorial"
            />
          </div>
        </section>

        <section className="section" id="categories">
          <p className="section-eyebrow">FIND YOUR FAVOURITES</p>
          <h2>Shop by <em>Category</em></h2>
          <p className="section-description">
            Something lovely for every mood and moment.
          </p>

          <div className="category-grid">
            {categories.map((category) => (
              <a href="/shop" className="category-card" key={category.name}>
                <img src={category.image} alt={category.name} />
                <div className="category-label">
                  <h3>{category.name}</h3>
                  <ArrowRight size={18} />
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="section arrivals" id="arrivals">
          <p className="section-eyebrow">JUST LANDED</p>
          <h2>New <em>Arrivals</em></h2>
          <p className="section-description">
            Fresh finds you'll fall in love with.
          </p>

          <div className="product-grid">
            {products.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-image">
                  <img src={product.image} alt={product.name} />
                  <span className="new-tag">NEW</span>
                  <button
                    className="wishlist"
                    aria-label={`Wishlist ${product.name}`}
                  >
                    <Heart size={19} />
                  </button>
                </div>
                <h3>{product.name}</h3>
                <p>Rs. {product.price.toLocaleString("en-LK")}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="stylist-banner" id="stylist">
          <p className="section-eyebrow">COMING SOON</p>
          <h2>Meet Your Personal <em>Style Bestie</em></h2>
          <p>
            Outfit inspiration made just for you. Discover a new way
            to express your style with Bashie's future AI stylist.
          </p>
          <span className="coming-soon">
            Something lovely is on the way ♡
          </span>
        </section>
      </main>

      <footer className="footer">
        <div>
          <a href="/" className="logo">
            bashie<span>♡</span>
          </a>
          <p>Your Style. Your Story.</p>
        </div>

        <div className="footer-links">
          <a href="/">Home</a>
          <a href="/shop">Shop</a>
          <a href="/#arrivals">New Arrivals</a>
          <a href="/stylist">AI Stylist</a>
        </div>

        <Camera size={22} />

        <p className="copyright">
          © 2026 Bashie. Made with love ♡
        </p>
      </footer>

    </div>
  );
}

export default App;
