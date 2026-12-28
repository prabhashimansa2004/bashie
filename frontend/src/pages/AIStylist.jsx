
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Send,
  Bot,
  UserRound,
  Heart,
  Shirt,
} from "lucide-react";
import "./AIStylist.css";

const suggestions = [
  "What should I wear to university?",
  "Suggest a cute casual outfit",
  "Help me style a pink cardigan",
  "Give me a Korean-inspired outfit",
];

function getStylingReply(message) {
  const text = message.toLowerCase();

  if (
    text.includes("university") ||
    text.includes("college") ||
    text.includes("campus")
  ) {
    return "For a comfy university look, try straight-leg jeans, a soft cardigan, and white sneakers! Add a cute tote bag for your essentials. 🎀";
  }

  if (
    text.includes("korean") ||
    text.includes("k-fashion")
  ) {
    return "For a Korean-inspired outfit, try a pastel cardigan with a pleated skirt, simple sneakers, and a mini shoulder bag. Keep the colours soft and coordinated! 🌸";
  }

  if (
    text.includes("pink") ||
    text.includes("cardigan")
  ) {
    return "A pink cardigan looks lovely with light-wash jeans or a cream skirt! Add simple accessories and white sneakers for a soft, casual outfit. 💗";
  }

  if (
    text.includes("party") ||
    text.includes("birthday")
  ) {
    return "For a party outfit, try a cute dress with a matching bag and comfortable shoes. Add a little sparkle with your favourite accessories! ✨";
  }

  if (
    text.includes("casual") ||
    text.includes("everyday")
  ) {
    return "For a casual day, pair a relaxed top with your favourite jeans, sneakers, and a crossbody bag. You can add a cardigan for an extra cozy touch! 🌷";
  }

  if (
    text.includes("dress") ||
    text.includes("skirt")
  ) {
    return "Try styling your dress or skirt with a lightweight cardigan, simple shoes, and a small bag. Choose colours that you enjoy wearing! 🌼";
  }

  return "I'd love to help you create an outfit! 💕 Tell me the occasion, a clothing item you want to style, or the fashion vibe you're going for. For example: 'Suggest a casual outfit' or 'Style my pink cardigan'.";
}

function AIStylist() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      text: "Hiii bestie! 🎀 I'm Bashie's Fashion Stylist! Tell me what you're dressing for, or what clothes you'd like to style. Let's create something cute together! 💗",
    },
  ]);

  const [input, setInput] = useState("");

  function sendMessage(text = input) {
    const message = text.trim();
    if (!message) return;

    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      text: message,
    };

    const assistantMessage = {
      id: crypto.randomUUID(),
      role: "assistant",
      text: getStylingReply(message),
    };

    setMessages((current) => [
      ...current,
      userMessage,
      assistantMessage,
    ]);

    setInput("");
  }

  function handleSubmit(e) {
    e.preventDefault();
    sendMessage();
  }

  return (
    <div className="stylist-page">
      <nav className="stylist-nav">
        <Link to="/" className="stylist-logo">
          bashie<span>♡</span>
        </Link>

        <div className="stylist-nav-links">
          <Link to="/">Home</Link>
          <Link to="/shop">Shop</Link>
          <Link to="/wardrobe">Wardrobe</Link>
          <Link to="/community">Community</Link>
        </div>
      </nav>

      <div className="stylist-layout">
        <aside className="stylist-sidebar">
          <div className="stylist-sidebar-heading">
            <Sparkles size={25} />
            <h2>Your Style Space ♡</h2>
            <p>
              A little fashion inspiration, made just for you.
            </p>
          </div>

          <div className="stylist-sidebar-card">
            <Shirt size={23} />
            <h3>My Digital Wardrobe</h3>
            <p>
              Keep your favourite clothes organized and ready
              for outfit planning.
            </p>
            <Link to="/wardrobe">
              Open Wardrobe →
            </Link>
          </div>

          <div className="stylist-sidebar-card">
            <Heart size={23} />
            <h3>Fashion Community</h3>
            <p>
              Discover outfit inspiration from the Bashie
              community.
            </p>
            <Link to="/community">
              Explore Community →
            </Link>
          </div>
        </aside>

        <main className="stylist-chat">
          <div className="stylist-chat-header">
            <div className="stylist-bot-avatar">
              <Sparkles size={24} />
            </div>

            <div>
              <h1>Bashie AI Stylist ♡</h1>
              <p>Your little fashion bestie 🎀</p>
            </div>
          </div>

          <div className="stylist-messages">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`stylist-message ${message.role}`}
              >
                <div className="stylist-message-avatar">
                  {message.role === "assistant" ? (
                    <Bot size={18} />
                  ) : (
                    <UserRound size={18} />
                  )}
                </div>

                <div className="stylist-message-bubble">
                  {message.text}
                </div>
              </div>
            ))}
          </div>

          <div className="stylist-chat-bottom">
            <p className="stylist-suggestions-title">
              Need a little inspiration? ✨
            </p>

            <div className="stylist-suggestions">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => sendMessage(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form
              className="stylist-input-form"
              onSubmit={handleSubmit}
            >
              <input
                type="text"
                placeholder="Ask me for outfit ideas..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Fashion styling question"
              />

              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
              >
                <Send size={19} />
              </button>
            </form>

            <p className="stylist-disclaimer">
              Styling suggestions are currently generated
              using demo rules, not a live AI model.
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AIStylist;
