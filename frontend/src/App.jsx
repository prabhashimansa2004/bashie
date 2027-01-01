
import {
  Heart,
  Search,
  ShoppingBag,
  UserRound,
  ArrowRight,
} from "lucide-react";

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
    name: "Jeans",
    image: "/images/wide leg jeans.jpeg",
  },
  {
    name: "Skirts",
    image: "/images/pink-floral-skirt.jpeg",
  },
];

const products = [
  {
    id: 5,
    name: "Pink Petal Ruffle Dress 🎀",
    price: 5500,
    image: "/images/bashie-dresses.jpg",
  },
  {
    id: 6,
    name: "Mint Cloud Cozy Top 🌿",
    price: 2500,
    image: "/images/bashie-tops.jpg",
  },
  {
    id: 7,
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
          <a href="/shop?collection=new">New Arrivals</a>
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

          <a href="/login" aria-label="Profile">
            <UserRound size={20} />
          </a>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">WELCOME TO BASHIE</p>

            <h1>
              Your Style.
              <br />
              <em>Your Story.</em>
            </h1>

            <p className="hero-description">
              Discover pieces that feel like you. Beautiful fashion,
              everyday inspiration, and a little extra pink.
            </p>

            <a href="/shop" className="primary-button">
              Explore Collection
              <ArrowRight size={17} />
            </a>
          </div>

          <div className="hero-image">
            <img
              src="/images/bashie-hero.jpg.png"
              alt="Bashie fashion collection"
            />
          </div>
        </section>

        <section className="section" id="categories">
          <p className="section-eyebrow">
            FIND YOUR FAVOURITES
          </p>

          <h2>
            Shop by <em>Category</em>
          </h2>

          <p className="section-description">
            Something lovely for every mood and moment.
          </p>

          <div className="category-grid">
            {categories.map((category) => (
              <a
                href={`/shop?category=${encodeURIComponent(
                  category.name
                )}`}
                className="category-card"
                key={category.name}
              >
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.visibility = "hidden";
                  }}
                />

                <div className="category-overlay">
                  <div className="category-label">
                    <div>
                      <h3>{category.name}</h3>
                      <p>{category.description}</p>
                    </div>

                    <span className="category-arrow">
                      <ArrowRight size={18} />
                    </span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </section>

        <section className="section arrivals" id="arrivals">
          <p className="section-eyebrow">JUST LANDED</p>

          <h2>
            New <em>Arrivals</em>
          </h2>

          <p className="section-description">
            Fresh clothing finds for your little collection.
          </p>

          <div className="product-grid">
            {products.map((product) => (
              <article
                className="product-card"
                key={product.id}
              >
                <div className="product-image">
                  <a href={`/product/${product.id}`}>
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                    />
                  </a>

                  <span className="new-tag">NEW</span>

                  <a
                    href="/wishlist"
                    className="wishlist"
                    aria-label="View wishlist"
                  >
                    <Heart size={19} />
                  </a>
                </div>

                <div className="product-card-info">
                  <h3>
                    <a href={`/product/${product.id}`}>
                      {product.name}
                    </a>
                  </h3>

                  <p>
                    Rs. {product.price.toLocaleString("en-LK")}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="arrivals-shop-link">
            <a
              href="/shop?collection=new"
              className="primary-button"
            >
              Shop All New Arrivals
              <ArrowRight size={17} />
            </a>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <a href="/" className="logo">
            bashie<span>♡</span>
          </a>

          <p>Your Style. Your Story.</p>
        </div>

        <div className="footer-links">
          <a href="/">Home</a>
          <a href="/shop">Shop</a>
          <a href="/shop?collection=new">New Arrivals</a>
        </div>

        <p className="copyright">
          © 2027 Bashie. Made with love ♡
        </p>
      </footer>
    </div>
  );
}

export default App;
