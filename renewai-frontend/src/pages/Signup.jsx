import {
  User,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Eye,
  EyeOff,
} from "lucide-react"

import { useState } from "react"
import { useNavigate } from "react-router-dom"

function Signup() {
  const navigate = useNavigate()

  const [showPassword, setShowPassword] = useState(false)

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  })

  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value,
    })
  }

  const handleSignup = async (e) => {
    e.preventDefault()

    setError("")
    setLoading(true)

    try {
      const response = await fetch(
        "http://localhost:5001/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        setError(data.message || "Registration failed")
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
      console.error("Signup error:", error)

      setError(
        "Unable to connect to the RenewAI server. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">

      {/* LEFT SIDE */}
      <section className="login-hero">

        <div className="login-hero-content">

          <div className="hero-badge">
            <Sparkles size={16} />
            <span>Smart subscription management</span>
          </div>

          <div className="hero-heading">

            <p className="hero-eyebrow">
              JOIN RENEWAI
            </p>

            <h1>
              Take control of every
              <span> renewal.</span>
            </h1>

            <p className="hero-description">
              Create your RenewAI account and start tracking your
              subscriptions, spending, renewals, and AI insights.
            </p>

          </div>

          <div className="hero-features">

            <div className="hero-feature">

              <span className="feature-icon">01</span>

              <div>
                <h3>Track everything</h3>
                <p>Keep all your subscriptions in one place.</p>
              </div>

            </div>

            <div className="hero-feature">

              <span className="feature-icon">02</span>

              <div>
                <h3>Never miss a renewal</h3>
                <p>Stay informed before automatic payments happen.</p>
              </div>

            </div>

            <div className="hero-feature">

              <span className="feature-icon">03</span>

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


      {/* RIGHT SIDE */}
      <section className="login-section">

        <div className="login-wrapper">

          <div className="login-header">

            <span className="login-overline">
              CREATE ACCOUNT
            </span>

            <h2>Get started</h2>

            <p>
              Create your account and start managing your subscriptions.
            </p>

          </div>


          <form
            className="login-form"
            onSubmit={handleSignup}
          >

            {error && (
              <div className="auth-error">
                {error}
              </div>
            )}


            {/* NAME */}
            <div className="form-group">

              <label htmlFor="name">
                Full name
              </label>

              <div className="input-container">

                <User size={18} />

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />

              </div>

            </div>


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
                  name="email"
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={handleChange}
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
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={handleChange}
                  minLength="6"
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


            {/* SUBMIT */}
            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >

              <span>
                {loading
                  ? "Creating account..."
                  : "Create account"}
              </span>

              <ArrowRight size={18} />

            </button>

          </form>


          {/* LOGIN LINK */}
          <p className="signup-prompt">

            Already have an account?

            <button
              type="button"
              onClick={() =>
                navigate("/login")
              }
            >
              Sign in
            </button>

          </p>

        </div>

      </section>

    </div>
  )
}

export default Signup