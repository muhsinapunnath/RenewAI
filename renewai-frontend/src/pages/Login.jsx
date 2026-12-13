import {
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
} from "lucide-react"

import { useState } from "react"
import { useNavigate } from "react-router-dom"

function Login() {
  const [showPassword, setShowPassword] = useState(false)

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault()

    setError("")
    setLoading(true)

    try {
      const response = await fetch(
        "http://localhost:5001/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || "Login failed")
        setLoading(false)
        return
      }

      // Save JWT token
      localStorage.setItem("token", data.token)

      // Save user information
      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      )

      // Go to dashboard
      navigate("/dashboard")
    } catch (error) {
      console.error("Login error:", error)

      setError(
        "Unable to connect to the RenewAI server. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      {/* LEFT SIDE - BRANDING */}
      <section className="login-hero">

        <div className="login-hero-content">

          <div className="hero-badge">
            <Sparkles size={16} />
            <span>Smart subscription management</span>
          </div>

          <div className="hero-heading">

            <p className="hero-eyebrow">
              WELCOME TO RENEWAI
            </p>

            <h1>
              Take control of every
              <span> renewal.</span>
            </h1>

            <p className="hero-description">
              Track subscriptions, understand your spending, and get
              intelligent insights before your money renews automatically.
            </p>

          </div>

          <div className="hero-features">

            <div className="hero-feature">

              <span className="feature-icon">
                01
              </span>

              <div>
                <h3>Track everything</h3>
                <p>
                  Keep all your subscriptions in one place.
                </p>
              </div>

            </div>

            <div className="hero-feature">

              <span className="feature-icon">
                02
              </span>

              <div>
                <h3>Never miss a renewal</h3>
                <p>
                  Stay informed before automatic payments happen.
                </p>
              </div>

            </div>

            <div className="hero-feature">

              <span className="feature-icon">
                03
              </span>

              <div>
                <h3>Make smarter decisions</h3>
                <p>
                  Use AI-powered insights to reduce unnecessary spending.
                </p>
              </div>

            </div>

          </div>

        </div>

      </section>


      {/* RIGHT SIDE - LOGIN */}
      <section className="login-section">

        <div className="login-wrapper">

          <div className="login-header">

            <span className="login-overline">
              ACCOUNT ACCESS
            </span>

            <h2>Welcome back</h2>

            <p>
              Sign in to continue managing your subscriptions.
            </p>

          </div>


          {/* LOGIN FORM */}
          <form
            className="login-form"
            onSubmit={handleLogin}
          >

            {/* ERROR MESSAGE */}
            {error && (
              <div className="auth-error">
                {error}
              </div>
            )}


            {/* EMAIL */}
            <div className="form-group">

              <label htmlFor="email">
                Email address
              </label>

              <div className="input-container">

                <Mail size={18} />

                <input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) =>
                    setEmail(e.target.value)
                  }
                  required
                />

              </div>

            </div>


            {/* PASSWORD */}
            <div className="form-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="input-container">

                <Lock size={18} />

                <input
                  id="password"
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                  aria-label="Toggle password visibility"
                >

                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}

                </button>

              </div>

            </div>


            {/* OPTIONS */}
            <div className="login-options">

              <label className="remember-option">

                <input type="checkbox" />

                <span>
                  Remember me
                </span>

              </label>

              <button
                type="button"
                className="text-button"
              >
                Forgot password?
              </button>

            </div>


            {/* LOGIN BUTTON */}
            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >

              <span>
                {loading
                  ? "Signing in..."
                  : "Sign in"}
              </span>

              <ArrowRight size={18} />

            </button>

          </form>


          <div className="login-divider">
            <span>OR</span>
          </div>


          {/* GOOGLE BUTTON - UI ONLY FOR NOW */}
          <button
            type="button"
            className="google-button"
          >

            <span className="google-icon">
              G
            </span>

            Continue with Google

          </button>


          {/* SIGNUP */}
          <p className="signup-prompt">

            New to RenewAI?

            <button
              type="button"
              onClick={() =>
                navigate("/signup")
              }
            >
              Create an account
            </button>

          </p>

        </div>

      </section>

    </div>
  )
}

export default Login