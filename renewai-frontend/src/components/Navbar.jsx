import { Link, useLocation } from "react-router-dom"

import {
  Moon,
  Sun,
  Bell,
  LayoutDashboard,
  CreditCard,
  BarChart3,
  Sparkles,
  Settings,
  User,
} from "lucide-react"

function Navbar({ darkMode, setDarkMode, isPublicPage }) {
  const location = useLocation()

  const navItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: <LayoutDashboard size={18} />,
    },
    {
      name: "Subscriptions",
      path: "/subscriptions",
      icon: <CreditCard size={18} />,
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: <BarChart3 size={18} />,
    },
    {
      name: "AI Insights",
      path: "/insights",
      icon: <Sparkles size={18} />,
    },
  ]

  return (
    <header className="navbar">

      {/* LOGO */}
      <Link to="/" className="navbar-logo">
        <div className="logo-icon">R</div>

        <span className="logo-text">
          Renew<span>AI</span>
        </span>
      </Link>


      {/* MAIN NAVIGATION - ONLY AFTER LOGIN */}
      {!isPublicPage && (
        <nav className="navbar-links">

          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`nav-link ${
                location.pathname === item.path ? "active" : ""
              }`}
            >
              {item.icon}

              <span>{item.name}</span>
            </Link>
          ))}

        </nav>
      )}


      {/* RIGHT SIDE */}
      <div className="navbar-actions">

        {/* THEME TOGGLE */}
        <button
          className="icon-button"
          onClick={() => setDarkMode(!darkMode)}
          aria-label="Toggle theme"
          title={
            darkMode
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
        >
          {darkMode ? <Sun size={19} /> : <Moon size={19} />}
        </button>


        {/* ONLY AFTER LOGIN */}
        {!isPublicPage && (
          <>

            {/* NOTIFICATIONS */}
            <Link
                 to="/notifications" 
                 className={`icon-button notification-button ${
                    location.pathname === "/notifications" ? "active" : ""
                }`}
                aria-label="Notifications"
                title="Notifications"
            >
                <Bell size={19} />
                <span className="notification-dot"></span>
            </Link>


            {/* SETTINGS */}
            <Link
              to="/settings"
              className={`icon-button navbar-settings ${
                location.pathname === "/settings" ? "active" : ""
              }`}
              aria-label="Settings"
              title="Settings"
            >
              <Settings size={19} />
            </Link>


            {/* PROFILE */}
            <Link
              to="/profile"
              className={`user-avatar ${
                location.pathname === "/profile" ? "active" : ""
              }`}
              aria-label="Profile"
              title="Profile"
            >
              <User size={17} />
            </Link>

          </>
        )}

      </div>

    </header>
  )
}

export default Navbar