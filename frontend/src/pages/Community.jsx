
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import Cropper from "react-easy-crop";
import {
  Heart,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  X,
  Send,
  Pencil,
Trash2,
} from "lucide-react";
import "./Community.css";

const starterPosts = [
  {
    id: 1,
    user: "Sophie",
    handle: "@sophielooks",
    category: "Soft Girl",
    caption: "Pink cardigan + white skirt = my favourite cozy look ♡",
    image:
       "https://atimg.sonyunara.com/files/attrangs/goods/158174/65963f34c0235.jpg",
    likes: 124,
    liked: false,
    comments: ["This is so cute! 💗"],
  },
  {
    id: 2,
    user: "Mia",
    handle: "@miastyle",
    category: "Casual",
    caption: "Simple everyday outfit for a coffee date ☕",
    image:
      "https://image.4yuuu.com/article/203887/npcmJJKKvOEU2n6rxWXg0owGnZfcRk6QEQr3idEz.jpeg",
    likes: 89,
    liked: false,
    comments: [],
  },
  {
    id: 3,
    user: "Lily",
    handle: "@lilyfits",
    category: "Korean",
    caption: "Inspired by my favourite Korean street-style looks 🎀",
    image:
      "https://i.pinimg.com/originals/03/f9/1d/03f91d48e520586102dd7656c60e3525.jpg",
    likes: 215,
    liked: false,
    comments: ["Love this outfit!"],
  },
  {
    id: 4,
    user: "Ella",
    handle: "@ellafashion",
    category: "Minimal",
    caption: "Neutral tones for a calm and pretty day 🤍",
    image:
     "https://elnove.com/cdn/shop/articles/flat-lay-arrangement-of-five-timeless-knitwear-pieces-on-a-cream-linen-background-including-a-crewneck-sweater-open-front-cardigan-ribbed-knit-top-cable-knit-sweater-and-v-neck-cardig_edaa7093-ecc5-4831-bd9c-e1af54f90e37.png?v=1772090165&width=1248",
    liked: false,
    comments: [],
  },
];

const categories = [
  "All",
  "Soft Girl",
  "Casual",
  "Korean",
  "Minimal",
  "Streetwear",
];

function Community() {
  
const [posts, setPosts] = useState(() => {
  try {
    const savedPosts = localStorage.getItem("bashie_community_posts");

    if (savedPosts) {
      const parsedPosts = JSON.parse(savedPosts);

      if (Array.isArray(parsedPosts)) {
        
return parsedPosts.map((post) => {
  const starterPost = starterPosts.find(
    (starter) => starter.id === post.id
  );

  if (starterPost && !post.isOwnPost) {
    return {
      ...post,
      image: starterPost.image,
    };
  }

  return post;
});

      }
    }

    return starterPosts;
  } catch {
    return starterPosts;
  } 
});

useEffect(() => {
  try {
    localStorage.setItem(
      "bashie_community_posts",
      JSON.stringify(posts)
    );
  } catch (error) {
    console.error("Could not save community posts:", error);
  }
}, [posts]);

const [editingPost, setEditingPost] = useState(null);
const [postToDelete, setPostToDelete] = useState(null);
const [editCaption, setEditCaption] = useState("");
const [editCategory, setEditCategory] = useState("");
const [editImage, setEditImage] = useState("");

const [showCrop, setShowCrop] = useState(false);
const [crop, setCrop] = useState({ x: 0, y: 0 });
const [zoom, setZoom] = useState(1);
const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);


  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [newCaption, setNewCaption] = useState("");
  const [newImage, setNewImage] = useState("");
  const [newCategory, setNewCategory] = useState("Casual");
  const [openComments, setOpenComments] = useState(null);
  const [commentText, setCommentText] = useState("");

  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      category === "All" || post.category === category;
    const matchesSearch =
      post.caption.toLowerCase().includes(search.toLowerCase()) ||
      post.user.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  function toggleLike(id) {
    setPosts((current) =>
      current.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post
      )
    );
  }

  function createPost(e) {
    e.preventDefault();

    if (!newCaption.trim() || !newImage.trim()) {
      return;
    }

    const post = {
      id: Date.now(),
      isOwnPost: true,
      user: "Bashie Girl",
      handle: "@bashiegirl",
      category: newCategory,
      caption: newCaption.trim(),
      image: newImage.trim(),
      likes: 0,
      liked: false,
      comments: [],
    };

    setPosts((current) => [post, ...current]);
    setCategory("All");
    setSearch("");
    setShowCreate(false);
    setNewCaption("");
    setNewImage("");
  }


function editPost(postId) {
  const post = posts.find((item) => item.id === postId);

  if (!post || !post.isOwnPost) return;

  setEditingPost(post.id);
  setEditCaption(post.caption);
  setEditCategory(post.category);
  setEditImage(post.image);
}

async function saveCroppedImage() {
  if (!croppedAreaPixels || !editImage) {
    alert("Please select an area to crop 💗");
    return;
  }

  try {
    const image = new Image();
    image.src = editImage;

    await new Promise((resolve, reject) => {
      image.onload = resolve;
      image.onerror = reject;
    });

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Could not create image canvas");
    }

    const { x, y, width, height } = croppedAreaPixels;

    canvas.width = Math.round(width);
    canvas.height = Math.round(height);

    ctx.drawImage(
      image,
      Math.round(x),
      Math.round(y),
      Math.round(width),
      Math.round(height),
      0,
      0,
      canvas.width,
      canvas.height
    );

    const croppedImage = canvas.toDataURL("image/jpeg", 0.85);

    setEditImage(croppedImage);
    setShowCrop(false);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
  } catch (error) {
    console.error("Image cropping failed:", error);
    alert("Couldn't crop the image. Please try again 💗");
  }
}

function saveEditedPost(e) {
  e.preventDefault();

  if (!editCaption.trim() || !editImage || !editCategory) {
    alert("Please complete all fields! 💗");
    return;
  }

  setPosts((current) =>
    current.map((post) =>
      post.id === editingPost && post.isOwnPost
        ? {
            ...post,
            caption: editCaption.trim(),
            category: editCategory,
            image: editImage,
          }
        : post
    )
  );

  setEditingPost(null);
}


function deletePost(postId) {
  const post = posts.find((item) => item.id === postId);

  if (!post || !post.isOwnPost) return;

  setPostToDelete(postId);
}

function confirmDeletePost() {
  if (postToDelete === null) return;

  setPosts((current) =>
    current.filter(
      (item) => item.id !== postToDelete || !item.isOwnPost
    )
  );

  setPostToDelete(null);
}

  function addComment(postId) {
    if (!commentText.trim()) return;

    setPosts((current) =>
      current.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [...post.comments, commentText.trim()],
            }
          : post
      )
    );

    setCommentText("");
  }

  return (
    <div className="community-page">
      
<style>{`
  @keyframes bashieHeartPop {
    0% {
      transform: scale(1);
    }
    40% {
      transform: scale(1.6);
    }
    70% {
      transform: scale(0.85);
    }
    100% {
      transform: scale(1);
    }
  }

  .bashie-heart-pop {
    animation: bashieHeartPop 0.6s ease-out;
    transform-origin: center;
    display: inline-block;
  }

  @media (prefers-reduced-motion: reduce) {
    .bashie-heart-pop {
      animation: none;
    }
  }
    
@keyframes bashieCommentsAppear {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 🎀 Bashie Pink Comment Bubbles */

.community-comments .bashie-comment-bubble {
  background: #fff0f6;
  border: 1px solid #f7dce8;
  border-radius: 16px 16px 16px 5px;
  padding: 12px 15px;
  margin: 10px 0;
  color: #80536a;
  font-size: 13px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

.community-comments .bashie-comment-heart {
  color: #d88eac;
  font-size: 17px;
  margin-right: 8px;
}
<CodeBlock language="css" editable>
/* 🌸 Bashie Fashion Card Hover */

.community-feed .community-post {
transition: transform 0.35s ease,
box-shadow 0.35s ease !important;
}
@media (hover: hover) {
.community-feed .community-post:hover {
transform: translateY(-10px) !important;
box-shadow: 0 18px 40px rgba(220, 140, 175, 0.3) !important;
}
}
@media (prefers-reduced-motion: reduce) {
.community-feed .community-post {
transition: none !important;
}
}
</CodeBlock>
  /* 🎀 Soft outfit image zoom */

  .community-post-image {
    transition: transform 0.45s ease !important;
    transform-origin: center;
  }

  @media (hover: hover) {
    .community-post:hover .community-post-image {
      transform: scale(1.035);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .community-post-image {
      transition: none !important;
    }
  }

`}
`</style>

      {/* Navigation */}
      <nav className="community-nav">
        <Link to="/" className="community-logo">
          bashie<span>♡</span>
        </Link>

        <div className="community-nav-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/profile">My Profile</Link>
        </div>
      </nav>

      {/* Hero */}
      <header className="community-hero">
        <div className="community-hero-icon">
          <Sparkles size={24} />
        </div>

        <p>YOUR FASHION BESTIES ARE HERE ♡</p>
        <h1>
          The Bashie <span>Community</span>
        </h1>
        <p className="community-hero-description">
          Share your looks, discover cute outfits, and inspire each other!
        </p>

        <button
          className="community-create-button"
          onClick={() => setShowCreate(true)}
        >
          <Plus size={18} />
          Share Your Look
        </button>
      </header>

      {/* Search and Filters */}
      <section className="community-controls">
        <div className="community-search">
          <Search size={18} />
          <input
            type="text"
            placeholder="Search outfits or creators..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="community-categories">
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
      </section>

      {/* Fashion Feed */}
      <main className="community-feed">
        {filteredPosts.map((post) => (
          <article className="community-post" key={post.id}>
           
<div className="community-post-user">
  <div className="community-avatar">
    {post.user.charAt(0)}
  </div>

  <div className="community-user-info">
    <h3>{post.user}</h3>
    <p>{post.handle}</p>
  </div>

  <div
  className="community-post-header-actions"
  style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: "10px",
    marginLeft: "auto",
    flexWrap: "nowrap",
  }}
>
    <span className="community-post-category">
      {post.category}
    </span>

    {post.isOwnPost && (
      <div
  className="community-owner-actions"
  style={{
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    gap: "10px",
    marginLeft: "8px",
    flexWrap: "nowrap",
    flexShrink: 0,
  }}
>
        <button
          type="button"
          className="community-edit-button"
          style={{
  backgroundColor: "#fff0f5",
  color: "#c47798",
  border: "none",
  borderRadius: "50%",
  width: "34px",
  height: "34px",
  padding: 0,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}}
          onClick={() => editPost(post.id)}
          aria-label="Edit post"
          title="Edit post"
        >
          <Pencil size={15} strokeWidth={1.8} />
        </button>

        <button
          type="button"
          className="community-delete-button"
          style={{
    backgroundColor: "#fff0f5",
    color: "#c47798",
    border: "none",
    borderRadius: "50%",
    width: "34px",
    height: "34px",
    padding: 0,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  }}
          onClick={() => deletePost(post.id)}
          aria-label="Delete post"
          title="Delete post"
        >
          <Trash2 size={15} strokeWidth={1.8} />
        </button>
      </div>
    )}
  </div>
</div>


            <img
              className="community-post-image"
              src={post.image}
              alt={post.caption}
            />

            <div className="community-post-content">
              <div className="community-post-actions">
                
<button
  className={post.liked ? "liked" : ""}
  onClick={() => toggleLike(post.id)}
  aria-label="Like post"
>
  <Heart
    className={post.liked ? "bashie-heart-pop" : ""}
    size={21}
    fill={post.liked ? "currentColor" : "none"}
  />
  <span>{post.likes}</span>
</button>


                <button
                  onClick={() =>
                    setOpenComments(
                      openComments === post.id ? null : post.id
                    )
                  }
                  aria-label="Show comments"
                >
                  <MessageCircle size={21} />
                  <span>{post.comments.length}</span>
                </button>
              </div>

              <p className="community-caption">{post.caption}</p>

              {openComments === post.id && (
                <div
  className="community-comments"
  style={{
    animation: "bashieCommentsAppear 0.35s ease-out both",
  }}
>
                  {post.comments.length === 0 ? (
                    <p>No comments yet. Be the first! ♡</p>
                  ) : (
                    post.comments.map((comment, index) => (
                      <p key={index} className="bashie-comment-bubble">
  <span className="bashie-comment-heart">♡</span>
  {comment}
</p>
                    ))
                  )}

<div
  className="community-comment-input"
  style={{
    display: "flex",
    alignItems: "center",
    gap: "10px",
    marginTop: "15px",
  }}
>
  <input
    type="text"
    placeholder="Write a sweet comment... ♡"
    value={commentText}
    onChange={(e) => setCommentText(e.target.value)}
    style={{
      flex: 1,
      minWidth: 0,
      padding: "12px 16px",
      borderRadius: "25px",
      border: "1px solid #f0cadb",
      backgroundColor: "#fff8fb",
      color: "#80536a",
      fontSize: "13px",
      outlineColor: "#e5a1bd",
      boxSizing: "border-box",
      margin: 0,
    }}
  />
  <button
    type="button"
    onClick={() => addComment(post.id)}
    aria-label="Send comment"
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexShrink: 0,
      width: "42px",
      height: "42px",
      padding: 0,
      borderRadius: "50%",
      border: "none",
      backgroundColor: "#e5a1bd",
      color: "#ffffff",
      cursor: "pointer",
    }}
  >
    <Send size={18} />
  </button>
</div>

                </div>
              )}
            </div>
          </article>
        ))}
      </main>

      {filteredPosts.length === 0 && (
        <p className="community-empty">
          No outfits found. Try another style ♡
        </p>
      )}

      {/* Create Post Modal */}
      {showCreate && (
        <div className="community-modal-overlay">
          <div
            className="community-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-post-title"
          >
            <div className="community-modal-header">
              <h2 id="create-post-title">Share Your Look ♡</h2>
              <button
                onClick={() => setShowCreate(false)}
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createPost}>
              <label htmlFor="community-caption">Your Caption</label>
              <textarea
                id="community-caption"
                placeholder="Tell us about your outfit..."
                value={newCaption}
                onChange={(e) => setNewCaption(e.target.value)}
                required
              />

              <label htmlFor="community-image">Upload Outfit Photo 📸</label>
              
<input
  id="community-image"
  type="file"
  accept="image/png, image/jpeg, image/webp"
  required={!newImage}
  onChange={(e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Please choose an image smaller than 2 MB 💗");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setNewImage(reader.result);
    };

    reader.readAsDataURL(file);
  }}
/>


              <label htmlFor="community-category">Style Category</label>
              <select
                id="community-category"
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

              <button type="submit" className="community-submit">
                <Plus size={17} />
                Publish Post
              </button>
            </form>
          </div>
        </div>
      )}
      <style>{`
  @keyframes bashieModalAppear {
    0% {
      opacity: 0;
      transform: translateY(25px) scale(0.94);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .community-edit-modal {
      animation: none !important;
    }
  }
`}</style>

{postToDelete !== null && (
  <div
    className="community-modal-overlay"
    style={{
      zIndex: 2000,
      backdropFilter: "blur(5px)",
    }}
    onClick={() => setPostToDelete(null)}
  >
    <div
      className="community-modal"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="bashie-delete-title"
      aria-describedby="bashie-delete-description"
      style={{
        width: "360px",
        maxWidth: "90vw",
        padding: "30px 25px",
        boxSizing: "border-box",
        backgroundColor: "#fff7fb",
        borderRadius: "24px",
        border: "1px solid #f5dce7",
        boxShadow: "0 20px 60px rgba(120, 60, 90, 0.25)",
        textAlign: "center",
        animation: "bashieModalAppear 0.4s ease-out both",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ fontSize: "38px", marginBottom: "10px" }}>
        🥺
      </div>

      <h2
        id="bashie-delete-title"
        style={{
          color: "#b76e91",
          fontSize: "23px",
          marginBottom: "12px",
        }}
      >
        Delete Your Post? ♡
      </h2>

      <p
        id="bashie-delete-description"
        style={{
          color: "#98788a",
          fontSize: "13px",
          lineHeight: "1.7",
          marginBottom: "25px",
        }}
      >
        Are you sure you want to delete this post?
        This action cannot be undone.
      </p>

      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "12px",
        }}
      >
        <button
          type="button"
          onClick={() => setPostToDelete(null)}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "30px",
            border: "1px solid #efc8d9",
            backgroundColor: "#fff0f5",
            color: "#b76e91",
            fontSize: "13px",
            fontWeight: "600",
            cursor: "pointer",
          }}
        >
          Cancel ♡
        </button>

        <button
          type="button"
          onClick={confirmDeletePost}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "30px",
            border: "none",
            backgroundColor: "#e5a1bd",
            color: "#ffffff",
            fontSize: "13px",
            fontWeight: "700",
            cursor: "pointer",
          }}
        >
          Yes, Delete
        </button>
      </div>
    </div>
  </div>
)}

{editingPost !== null && (
  <div
    className="community-modal-overlay"
    onClick={() => setEditingPost(null)}
  >
    
<div
  className="community-modal community-edit-modal"
  style={{
    backgroundColor: "#fff7fb",
    width: "420px",
    maxWidth: "92vw",
    maxHeight: "85vh",
    overflowY: "auto",
    scrollbarWidth: "none",
    msOverflowStyle: "none",
    borderRadius: "24px",
    padding: "24px 26px 30px",
    boxSizing: "border-box",
    border: "1px solid #f5dce7",
    boxShadow: "0 20px 60px rgba(120, 60, 90, 0.25)",
    animation: "bashieModalAppear 0.5s ease-out both",
  }}
  onClick={(e) => e.stopPropagation()}
>

<div
  className="community-edit-heading"
  style={{
    display: "flex",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    marginBottom: "20px",
  }}
>
  <h2
    style={{
      margin: 0,
      color: "#b76e91",
      fontSize: "23px",
      fontWeight: "700",
    }}
  >
    Edit Your Post ♡
  </h2>

  <button
    type="button"
    onClick={() => setEditingPost(null)}
    aria-label="Close edit popup"
    style={{
      width: "34px",
      height: "34px",
      minWidth: "34px",
      padding: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: "#fce5ef",
      color: "#b76e91",
      border: "none",
      borderRadius: "50%",
      cursor: "pointer",
    }}
  >
    <X size={18} />
  </button>
</div>


      <form onSubmit={saveEditedPost}>
        <label htmlFor="edit-post-photo">Outfit Photo</label>

<div
  className="community-edit-photo-preview"
  style={{
    width: "100%",
    height: "180px",
    marginBottom: "6px",
    borderRadius: "16px",
    overflow: "hidden",
    backgroundColor: "#fceaf1",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "1px solid #f4dbe5",
  }}
>
  <img
    src={editImage}
    alt="Outfit preview"
    style={{
      display: "block",
      width: "100%",
      height: "100%",
      objectFit: "contain",
    }}
  />
</div>

<div
  style={{
    display: "flex",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    marginTop: "0px",
    marginBottom: "16px",
  }}
>


<button
  type="button"
  onClick={() => {
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setCroppedAreaPixels(null);
    setShowCrop(true);
  }}
  style={{
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  width: "150px",
  height: "42px",
  boxSizing: "border-box",
  padding: "0 12px",
  margin: 0,
  backgroundColor: "#fff0f5",
  color: "#b76e91",
  border: "1px solid #efc8d9",
  borderRadius: "30px",
  fontSize: "13px",
  fontWeight: "600",
  fontFamily: "inherit",
  whiteSpace: "nowrap",
  cursor: "pointer",
}}
  
>
  ✂️ Crop Photo
  
</button>

{showCrop && (
  <div
    style={{
      position: "fixed",
      inset: 0,
      backgroundColor: "rgba(50, 25, 40, 0.65)",
      zIndex: 9999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "16px",
    }}
  >
    <div
      style={{
        width: "100%",
        maxWidth: "440px",
        backgroundColor: "#fff7fb",
        borderRadius: "24px",
        padding: "20px",
        boxSizing: "border-box",
      }}
    >
      <h3 style={{ color: "#b76e91", marginTop: 0 }}>
        Crop Your Outfit ♡
      </h3>

      <div
        style={{
          position: "relative",
          width: "100%",
          height: "300px",
          backgroundColor: "#fce5ef",
          borderRadius: "15px",
          overflow: "hidden",
        }}
      >
        <Cropper
          image={editImage}
          crop={crop}
          zoom={zoom}
          aspect={4 / 5}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(_, pixels) => setCroppedAreaPixels(pixels)}
        />
      </div>

      <label
        htmlFor="bashie-crop-zoom"
        style={{
          display: "block",
          marginTop: "18px",
          color: "#a86a88",
        }}
      >
        Zoom
      </label>

      <input
        id="bashie-crop-zoom"
        type="range"
        min={1}
        max={3}
        step={0.1}
        value={zoom}
        onChange={(e) => setZoom(Number(e.target.value))}
        style={{ width: "100%", accentColor: "#d88eac" }}
      />

      <div
        style={{
          display: "flex",
          gap: "10px",
          marginTop: "16px",
        }}
      >
        <button
          type="button"
          onClick={() => setShowCrop(false)}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "30px",
            border: "1px solid #e8b8cb",
            backgroundColor: "#fff",
            color: "#b76e91",
            cursor: "pointer",
          }}
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={saveCroppedImage}
          style={{
            flex: 1,
            padding: "12px",
            borderRadius: "30px",
            border: "none",
            backgroundColor: "#e5a1bd",
            color: "white",
            fontWeight: "700",
            cursor: "pointer",
          }}
        >
          Save Crop ♡
        </button>
      </div>
    </div>
  </div>
)}

<label
  htmlFor="edit-post-photo"
  style={{
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "6px",
  width: "150px",
  height: "42px",
  boxSizing: "border-box",
  padding: "0 12px",
  margin: 0,
  backgroundColor: "#fff0f5",
  color: "#b76e91",
  border: "1px solid #efc8d9",
  borderRadius: "30px",
  fontSize: "13px",
  fontWeight: "600",
  fontFamily: "inherit",
  whiteSpace: "nowrap",
  cursor: "pointer",
}}
>
  <span>📸</span>
  Change Photo
</label>


        <input
          id="edit-post-photo"
          type="file"
           style={{ display: "none" }}
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (!file) return;

            if (file.size > 2 * 1024 * 1024) {
              alert("Please choose an image smaller than 2 MB 💗");
              e.target.value = "";
              return;
            }

            const reader = new FileReader();

            reader.onload = () => {
              setEditImage(reader.result);
            };

            reader.readAsDataURL(file);
          }}
        />
        </div>
<label
  htmlFor="edit-post-category"
  style={{
    display: "block",
    marginTop: "12px",
  }}
>
  Style Category
</label>

        <select
          id="edit-post-category"
          value={editCategory}
          onChange={(e) => setEditCategory(e.target.value)}
          required
        >
          {categories
            .filter((category) => category !== "All")
            .map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
        </select>

        <label htmlFor="edit-post-caption">
          Caption
        </label>

        <textarea
          id="edit-post-caption"
          value={editCaption}
          onChange={(e) => setEditCaption(e.target.value)}
          placeholder="Tell us about your outfit..."
          rows={3}
          required
        />

<button
  type="submit"
  className="community-edit-save"
  style={{
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    width: "auto",
    padding: "11px 28px",
    margin: "14px auto 0",
    backgroundColor: "#e5a1bd",
    color: "#ffffff",
    border: "none",
    borderRadius: "30px",
    fontSize: "13px",
    fontWeight: "700",
    fontFamily: "inherit",
    cursor: "pointer",
    boxShadow: "0 5px 15px rgba(229, 161, 189, 0.25)",
  }}
>
  Save Changes ♡
</button>

      </form>
    </div>
  </div>
)}

    </div>
  );
}

export default Community;
