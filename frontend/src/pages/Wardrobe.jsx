import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Shirt,
  Plus,
  Heart,
  Trash2,
  Sparkles,
  X,
  Search,
} from "lucide-react";
import "./Wardrobe.css";

const categories = [
  "All",
  "Tops",
  "Bottoms",
  "Dresses",
  "Shoes",
  "Bags",
  "Accessories",
];

const starterClothes = [
  {
    id: 1,
    name: "Pink Knit Cardigan",
    category: "Tops",
    color: "Pink",
    image:
      "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600",
  },
  {
    id: 2,
    name: "Classic Denim Jeans",
    category: "Bottoms",
    color: "Blue",
    image:
      "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600",
  },
  {
    id: 3,
    name: "Summer Floral Dress",
    category: "Dresses",
    color: "Pink",
    image:
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=600",
  },
  {
    id: 4,
    name: "Everyday Sneakers",
    category: "Shoes",
    color: "White",
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600",
  },
];

function Wardrobe() {
  
const [clothes, setClothes] = useState(() => {
  try {
    const savedClothes = localStorage.getItem("bashie_wardrobe");

    return savedClothes
      ? JSON.parse(savedClothes)
      : starterClothes;
  } catch {
    return starterClothes;
  }
});

useEffect(() => {
  localStorage.setItem(
    "bashie_wardrobe",
    JSON.stringify(clothes)
  );
}, [clothes]);

  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);

  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("Tops");
  const [newColor, setNewColor] = useState("");
  const [newImage, setNewImage] = useState("");

  
const [outfit, setOutfit] = useState(() => {
  try {
    const savedOutfit = localStorage.getItem("bashie_outfit");
    const parsedOutfit = savedOutfit ? JSON.parse(savedOutfit) : [];

    return Array.isArray(parsedOutfit) ? parsedOutfit : [];
  } catch {
    return [];
  }
});

useEffect(() => {
  localStorage.setItem("bashie_outfit", JSON.stringify(outfit));
}, [outfit]);


const [savedOutfits, setSavedOutfits] = useState(() => {
  try {
    const saved = localStorage.getItem("bashie_saved_outfits");
    const parsed = saved ? JSON.parse(saved) : [];

    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
});

useEffect(() => {
  localStorage.setItem(
    "bashie_saved_outfits",
    JSON.stringify(savedOutfits)
  );
}, [savedOutfits]);

function saveCurrentOutfit() {
  if (outfit.length === 0) {
    alert("Please select some clothes first! 💗");
    return;
  }

  const name = prompt("Give your outfit a cute name! 🎀");

  if (!name || !name.trim()) return;

  const newOutfit = {
    id: crypto.randomUUID(),
    name: name.trim(),
    items: [...outfit],
  };

  setSavedOutfits((current) => [newOutfit, ...current]);
  alert("Your outfit has been saved! 💕");
}

function deleteSavedOutfit(id) {
  setSavedOutfits((current) =>
    current.filter((item) => item.id !== id)
  );
}


  const filteredClothes = clothes.filter((item) => {
    const matchesCategory =
      category === "All" || item.category === category;

    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  function addClothing(e) {
    e.preventDefault();

    if (!newName.trim() || !newImage.trim()) return;

    const item = {
      id: Date.now(),
      name: newName.trim(),
      category: newCategory,
      color: newColor.trim() || "Not specified",
      image: newImage.trim(),
    };

    setClothes((current) => [item, ...current]);
    setShowAdd(false);
    setNewName("");
    setNewColor("");
    setNewImage("");
  }

  function deleteClothing(id) {
    setClothes((current) =>
      current.filter((item) => item.id !== id)
    );

    setOutfit((current) =>
      current.filter((item) => item.id !== id)
    );
  }

  function toggleOutfit(item) {
    setOutfit((current) =>
      current.some((piece) => piece.id === item.id)
        ? current.filter((piece) => piece.id !== item.id)
        : [...current, item]
    );
  }

  return (
    <div className="wardrobe-page">
      {/* Navigation */}
      <nav className="wardrobe-nav">
        <Link to="/" className="wardrobe-logo">
          bashie<span>♡</span>
        </Link>

        <div className="wardrobe-nav-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/community">Community</Link>
        </div>
      </nav>

      {/* Hero */}
      <header className="wardrobe-hero">
        <Sparkles size={28} />

        <p>YOUR LITTLE FASHION CLOSET ♡</p>

        <h1>
          My Digital <span>Wardrobe</span>
        </h1>

        <p className="wardrobe-description">
          Organize your clothes, mix your favourites,
          and create outfits you'll love!
        </p>

        <button
          className="wardrobe-add-button"
          onClick={() => setShowAdd(true)}
        >
          <Plus size={18} />
          Add Clothing
        </button>
      </header>

      {/* Wardrobe Content */}
      <div className="wardrobe-container">
        {/* Search and Filters */}
        <div className="wardrobe-controls">
          <div className="wardrobe-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search your wardrobe..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="wardrobe-categories">
            {categories.map((item) => (
              <button
                key={item}
                className={category === item ? "active" : ""}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Clothing Grid */}
        <div className="wardrobe-grid">
          {filteredClothes.map((item) => (
            <div className="wardrobe-card" key={item.id}>
              <div className="wardrobe-card-image">
                <img src={item.image} alt={item.name} />

                <button
                  className="wardrobe-delete"
                  onClick={() => deleteClothing(item.id)}
                  aria-label={`Delete ${item.name}`}
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="wardrobe-card-info">
                <span>{item.category}</span>
                <h3>{item.name}</h3>
                <p>Colour: {item.color}</p>

                <button
                  className={
                    outfit.some((piece) => piece.id === item.id)
                      ? "wardrobe-outfit-button selected"
                      : "wardrobe-outfit-button"
                  }
                  onClick={() => toggleOutfit(item)}
                >
                  <Heart
                    size={16}
                    fill={
                      outfit.some((piece) => piece.id === item.id)
                        ? "currentColor"
                        : "none"
                    }
                  />

                  {outfit.some((piece) => piece.id === item.id)
                    ? "Added to Outfit"
                    : "Add to Outfit"}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredClothes.length === 0 && (
          <p className="wardrobe-empty">
            No clothing found. Add something cute! ♡
          </p>
        )}

        {/* Outfit Builder */}
        <section className="wardrobe-outfit-section">
          <div className="wardrobe-outfit-heading">
            <Sparkles size={25} />
            <h2>My Outfit Builder ♡</h2>
            <p>Mix and match pieces from your wardrobe!</p>
          </div>

          {outfit.length === 0 ? (
            <p className="wardrobe-outfit-empty">
              Select clothes above to create your outfit ♡
            </p>
          ) : (
            <div className="wardrobe-outfit-grid">
              {outfit.map((item) => (
                <div key={item.id} className="wardrobe-outfit-item">
                  <img src={item.image} alt={item.name} />
                  <p>{item.name}</p>
                </div>
              ))}
            </div>
          )}

          
{outfit.length > 0 && (
  <div className="wardrobe-outfit-actions">
    <button
      className="wardrobe-save-button"
      onClick={saveCurrentOutfit}
    >
      <Heart size={17} />
      Save Outfit ♡
    </button>

    <button
      className="wardrobe-clear-button"
      onClick={() => setOutfit([])}
    >
      Clear Outfit
    </button>
  </div>
)}

        </section>
      </div>

{/* Saved Outfits Section */}
<section className="wardrobe-saved-section">
  <div className="wardrobe-saved-heading">
    <Sparkles size={25} />
    <h2>My Saved Outfits ♡</h2>
    <p>Your favourite looks, all in one place! 🎀</p>
  </div>

  {savedOutfits.length === 0 ? (
    <p className="wardrobe-saved-empty">
      No saved outfits yet. Create your first look! 💗
    </p>
  ) : (
    <div className="wardrobe-saved-grid">
      {savedOutfits.map((saved) => (
        <div className="wardrobe-saved-card" key={saved.id}>
          <div className="wardrobe-saved-images">
            {saved.items.map((item) => (
              <img
                key={item.id}
                src={item.image}
                alt={item.name}
              />
            ))}
          </div>

          <div className="wardrobe-saved-info">
            <h3>{saved.name}</h3>
            <p>{saved.items.length} clothing pieces</p>

            <div className="wardrobe-saved-actions">
              <button
                className="wardrobe-load-button"
                onClick={() => {
                  setOutfit(saved.items);
                  window.scrollTo({
                    top: 0,
                    behavior: "smooth",
                  });
                }}
              >
                Wear This Look ♡
              </button>

              <button
                className="wardrobe-remove-button"
                onClick={() => deleteSavedOutfit(saved.id)}
                aria-label={`Delete ${saved.name}`}
              >
                <Trash2 size={17} />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  )}
</section>

      {/* Add Clothing Modal */}
      {showAdd && (
        <div className="wardrobe-modal-overlay">
          <div
            className="wardrobe-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="wardrobe-add-title"
          >
            <div className="wardrobe-modal-header">
              <h2 id="wardrobe-add-title">Add to My Wardrobe ♡</h2>
              <button
                onClick={() => setShowAdd(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={addClothing}>
              <label htmlFor="wardrobe-name">Clothing Name</label>
              <input
                id="wardrobe-name"
                type="text"
                placeholder="e.g. Pink Summer Dress"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />

              <label htmlFor="wardrobe-category">Category</label>
              <select
                id="wardrobe-category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              >
                {categories
                  .filter((item) => item !== "All")
                  .map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
              </select>

              <label htmlFor="wardrobe-color">Colour</label>
              <input
                id="wardrobe-color"
                type="text"
                placeholder="e.g. Baby Pink"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
              />

              <label htmlFor="wardrobe-image">Image URL</label>
              <input
                id="wardrobe-image"
                type="url"
                placeholder="https://example.com/clothing.jpg"
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                required
              />

              <button type="submit" className="wardrobe-submit">
                <Plus size={17} />
                Add to Wardrobe
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Wardrobe;
