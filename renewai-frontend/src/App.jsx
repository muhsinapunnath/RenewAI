import { useState } from "react"
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom"

import Navbar from "./components/Navbar"
import Login from "./pages/Login"
import Dashboard from "./pages/Dashboard"
import Subscriptions from "./pages/Subscriptions"
import Analytics from "./pages/Analytics"
import AIInsights from "./pages/AIInsights"
import Profile from "./pages/Profile"
import Settings from "./pages/Settings"
import Notifications from "./pages/Notifications"
import Signup from "./pages/Signup"

import "./App.css"

function AppContent() {
  const [darkMode, setDarkMode] = useState(false)
  const location = useLocation()

  // Pages that should NOT show the authenticated navigation
  const publicPages = ["/"]

  const isPublicPage = publicPages.includes(location.pathname)

  return (
    <div className={`app ${darkMode ? "dark" : "light"}`}>

      <Navbar
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        isPublicPage={isPublicPage}
      />

      <main className="page-container">
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/subscriptions" element={<Subscriptions />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/insights" element={<AIInsights />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/signup" element={<Signup />} />
          <Route
             path="/settings"
             element={
               <Settings
                 darkMode={darkMode}
                 setDarkMode={setDarkMode}
              />
            }
          />
        </Routes>
      </main>

    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}

export default App