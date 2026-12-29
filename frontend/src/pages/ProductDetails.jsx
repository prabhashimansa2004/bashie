
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
} from "lucide-react";
import { useShop } from "../context/ShopContext.jsx";
import "./ProductDetails.css";

const products = [
  {
    id: 1,
    name: "Blush Floral Dress",
    category: "Dresses",
    price: 6490,
    image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=900",
    description:
      "A sweet floral dress for pretty everyday moments. Style it with your favourite accessories for a lovely look.",
    colors: ["Pink", "White"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: 2,
    name: "Cute Casual Outfit",
    category: "Tops",
    price: 4200,
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=900",
    description:
      "A cute casual fashion piece that is easy to style for everyday outfits.",
    colors: ["White", "Pink", "Black"],
    sizes: ["S", "M", "L", "XL"],
  },
  {
    id: 3,
    name: "Everyday Mini Bag",
    category: "Accessories",
    price: 3850,
    image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900",
    description:
      "A lovely mini bag to complete your everyday fashion look.",
    colors: ["Pink", "Brown", "Black"],
    sizes: [],
  },
  {
    id: 4,
    name: "Summer Aesthetic Dress",
    category: "Dresses",
    price: 7200,
    image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=900",
    description:
      "A beautiful summer-inspired dress for a fresh and pretty outfit.",
    colors: ["White", "Pink"],
    sizes: ["S", "M", "L", "XL"],
  },
];

function getReviews(productId) {
  try {
    const saved = localStorage.getItem(`bashie-reviews-${productId}`);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function ProductDetails() {
  const { id } = useParams();
  const { addToCart, toggleWishlist, wishlist, cartCount } = useShop();

  const product = products.find((item) => item.id === Number(id));

  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  // Review states
  const [reviews, setReviews] = useState(() => getReviews(id));
  const [loadedReviewProduct, setLoadedReviewProduct] = useState(id);
  const [reviewName, setReviewName] = useState("");
  const [reviewComment, setReviewComment] = useState("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewPhoto, setReviewPhoto] = useState("");
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const photoInputRef = useRef(null);

  // Load the correct reviews when opening another product.
  useEffect(() => {
    setReviews(getReviews(id));
    setLoadedReviewProduct(id);
    setReviewName("");
    setReviewComment("");
    setReviewRating(5);
    setReviewPhoto("");
    setReviewMessage("");
    setReviewError("");
  }, [id]);

  // Save reviews separately for each product.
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

  if (!product) {
    return (
      <main className="product-not-found">
        <h2>Product not found ♡</h2>
        <Link to="/shop">Back to Shop</Link>
      </main>
    );
  }

  const isWishlisted = wishlist.some(
    (item) => item.id === product.id
  );

  const totalReviews = reviews.length;

  const averageRating =
    totalReviews > 0
      ? reviews.reduce((total, review) => total + review.rating, 0) /
        totalReviews
      : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map((rating) => ({
    rating,
    count: reviews.filter((review) => review.rating === rating).length,
  }));

  function handleAddToCart() {
    if (product.sizes.length > 0 && !selectedSize) {
      alert("Please select a size first ♡");
      return;
    }

    if (!selectedColor) {
      alert("Please select a colour first ♡");
      return;
    }

    addToCart({
      ...product,
      selectedSize,
      selectedColor,
      quantity,
    });

    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  function handlePhotoChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setReviewError("Please select a valid image file.");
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

        const alreadyMarked = review.helpfulBy?.includes("visitor");

        return {
          ...review,
          helpful: Math.max(
            0,
            (review.helpful || 0) + (alreadyMarked ? -1 : 1)
          ),
          helpfulBy: alreadyMarked
            ? review.helpfulBy.filter((item) => item !== "visitor")
            : [...(review.helpfulBy || []), "visitor"],
        };
      })
    );
  }

  return (
    <main className="product-details-page">
      <nav className="product-details-nav">
        <Link to="/shop" className="back-to-shop">
          <ArrowLeft size={17} /> Back to Shop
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
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-information">
          <p className="product-category">
            {product.category} Collection ♡
          </p>

          <h1>{product.name}</h1>

          <h2>Rs. {product.price.toLocaleString("en-LK")}</h2>

          <p className="product-description">
            {product.description}
          </p>

          <div className="product-option">
            {product.sizes.length > 0 && (
              <>
                <h3>
                  Select Size <span>{selectedSize}</span>
                </h3>

                <div className="product-size-options">
                  {product.sizes.map((size) => (
                    <button
                      type="button"
                      key={size}
                      className={selectedSize === size ? "selected" : ""}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="product-option">
            <h3>
              Select Colour <span>{selectedColor}</span>
            </h3>

            <div className="product-color-options">
              {product.colors.map((color) => (
                <button
                  type="button"
                  key={color}
                  className={selectedColor === color ? "selected" : ""}
                  onClick={() => setSelectedColor(color)}
                >
                  {color}
                  {selectedColor === color && <Check size={14} />}
                </button>
              ))}
            </div>
          </div>

          <div className="product-option">
            <h3>Quantity</h3>

            <div className="product-quantity">
              <button
                type="button"
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                onClick={() => setQuantity((current) => current + 1)}
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          <div className="product-action-buttons">
            <button
              type="button"
              className="product-add-to-bag"
              onClick={handleAddToCart}
            >
              <ShoppingBag size={18} />
              {added ? "Added to Bag ♡" : "Add to Bag"}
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

      {/* CUSTOMER REVIEWS SECTION */}
      <section className="reviews-section">
        <div className="reviews-heading">
          <p className="reviews-eyebrow">THE BASHIE COMMUNITY</p>
          <h2>Customer Reviews <span>♡</span></h2>
          <p>Little love notes from people who adore this piece.</p>
        </div>

        <div className="reviews-summary">
          <div className="reviews-average">
            <strong>{totalReviews ? averageRating.toFixed(1) : "—"}</strong>

            <div className="reviews-average-stars">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  size={17}
                  fill={star <= Math.round(averageRating) ? "currentColor" : "none"}
                />
              ))}
            </div>

            <span>
              {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
            </span>
          </div>

          <div className="reviews-breakdown">
            {ratingCounts.map(({ rating, count }) => (
              <div className="rating-row" key={rating}>
                <span>{rating} <Star size={12} fill="currentColor" /></span>

                <div className="rating-bar">
                  <div
                    className="rating-bar-fill"
                    style={{
                      width: `${totalReviews ? (count / totalReviews) * 100 : 0}%`,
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
              <span className="review-small-label">SHARE YOUR LOVE</span>
              <h3>Write a Review <span>♡</span></h3>
              <p>Tell everyone what you think about this product.</p>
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
                    fill={star <= reviewRating ? "currentColor" : "none"}
                  />
                </button>
              ))}

              <span>
                {["", "Not great", "Could be better", "Good", "Very good", "Loved it!"][reviewRating]}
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
            <span>{totalReviews} {totalReviews === 1 ? "review" : "reviews"}</span>
          </div>

          {totalReviews === 0 ? (
            <div className="no-reviews-card">
              <div className="no-reviews-icon">
                <Heart size={27} />
              </div>
              <h3>No reviews yet ♡</h3>
              <p>Be the first to share your thoughts about this lovely piece!</p>
            </div>
          ) : (
            reviews.map((review) => {
              const markedHelpful =
                review.helpfulBy?.includes("visitor") || false;

              return (
                <article className="customer-review-card" key={review.id}>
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
                          fill={star <= review.rating ? "currentColor" : "none"}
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
                      className={markedHelpful ? "helpful-active" : ""}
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
