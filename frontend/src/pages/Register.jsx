import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Heart,
} from "lucide-react";
import { supabase } from "../supabase.js";
import "./Auth.css";

function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (
      !name.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all fields ♡");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address ♡");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters ♡");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match ♡");
      return;
    }

    try {
      setLoading(true);

      const { data, error: signupError } =
        await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: name.trim(),
            },
          },
        });

      if (signupError) {
        setError(signupError.message);
        return;
      }

      // If email confirmation is disabled, a session may be created.
      if (data.session && data.user) {
        localStorage.setItem(
          "bashie_demo_user",
          JSON.stringify({
            email: data.user.email,
            name: name.trim(),
          })
        );

        navigate("/");
        return;
      }

      // If email confirmation is enabled, the user must verify first.
      setSuccess(
        "Your account has been created! Please check your email to confirm your account before logging in ♡"
      );

      setPassword("");
      setConfirmPassword("");
    } catch {
      setError("Could not create your account. Please try again ♡");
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

        <h1>Join the Bashie Family!</h1>

        <p className="auth-subtitle">
          Your cute little fashion journey starts here ♡
        </p>

        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="register-name">Full Name</label>

          <div className="auth-input-group">
            <User size={18} />

            <input
              id="register-name"
              type="text"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
            />
          </div>

          <label htmlFor="register-email">Email Address</label>

          <div className="auth-input-group">
            <Mail size={18} />

            <input
              id="register-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </div>

          <label htmlFor="register-password">Password</label>

          <div className="auth-input-group">
            <Lock size={18} />

            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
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

          <label htmlFor="register-confirm">
            Confirm Password
          </label>

          <div className="auth-input-group">
            <Lock size={18} />

            <input
              id="register-confirm"
              type={showPassword ? "text" : "password"}
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              style={{
                color: "#54845c",
                fontSize: "13px",
                lineHeight: "1.6",
                marginTop: "12px",
              }}
            >
              {success}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create My Account ♡"}
          </button>
        </form>

        <p className="auth-switch">
          Already a Bashie member?{" "}
          <Link to="/login">Log In</Link>
        </p>

        <Link to="/" className="auth-back">
          ← Back to Home
        </Link>
      </div>
    </div>
  );
}

export default Register;