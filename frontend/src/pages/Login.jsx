import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Heart, Mail, Lock } from "lucide-react";
import { supabase } from "../supabase.js";
import "./Auth.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please fill in all fields ♡");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address ♡");
      return;
    }

    try {
      setLoading(true);

      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (loginError) {
        setError(
          loginError.message === "Invalid login credentials"
            ? "Incorrect email or password ♡"
            : loginError.message
        );
        return;
      }

      const user = data.user;

      // Keep compatibility with existing Bashie profile UI.
      localStorage.setItem(
        "bashie_demo_user",
        JSON.stringify({
          email: user.email,
          name:
            user.user_metadata?.full_name ||
            user.email?.split("@")[0] ||
            "Bashie User",
        })
      );

      navigate("/");
    } catch {
      setError("Something went wrong. Please try again ♡");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-decoration auth-decoration-one"></div>
      <div className="auth-decoration auth-decoration-two"></div>

      <div className="auth-card">
        <Link to="/" className="auth-logo">
          bashie<span>♡</span>
        </Link>

        <div className="auth-icon">
          <Heart size={25} fill="#f9bfd2" />
        </div>

        <h1>Welcome Back!</h1>

        <p className="auth-subtitle">
          Your pretty little fashion world missed you ♡
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="login-email">
            Email Address
          </label>

          <div className="auth-input-group">
            <Mail size={18} />

            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <label htmlFor="login-password">
            Password
          </label>

          <div className="auth-input-group">
            <Lock size={18} />

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
            />

            <button
              type="button"
              className="auth-eye-button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={
                showPassword ? "Hide password" : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={18} />
              ) : (
                <Eye size={18} />
              )}
            </button>
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log In ♡"}
          </button>
        </form>

        <p className="auth-switch">
          New to Bashie?{" "}
          <Link to="/register">Create an Account</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}

export default Login;