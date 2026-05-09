import { Routes, Route, Navigate } from 'react-router-dom'
import { useContext } from 'react'
import { AuthContext } from './context/AuthContext'
import Navbar from './components/Navbar'

// Public pages
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'
import Tours from './pages/Tours'
import TourDetail from './pages/TourDetail'
import Contact from './pages/Contact'

// Protected pages
import Booking from './pages/Booking'
import MyBookings from './pages/MyBookings'

// Admin pages
import Dashboard from './pages/admin/Dashboard'
import ManageTours from './pages/admin/ManageTours'
import ManageBookings from './pages/admin/ManageBookings'
import ManageUsers from './pages/admin/ManageUsers'
import ManageMessages from './pages/admin/ManageMessages'   // ← নতুন

function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useContext(AuthContext)
  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <>
      <Navbar />

      <Routes>
        {/* Public */}
        <Route path="/"          element={<Home />} />
        <Route path="/tours"     element={<Tours />} />
        <Route path="/tours/:id" element={<TourDetail />} />
        <Route path="/contact"   element={<Contact />} />
        <Route path="/login"     element={<Login />} />
        <Route path="/register"  element={<Register />} />

        {/* Protected — any logged-in user */}
        <Route path="/booking/:tourId" element={<ProtectedRoute><Booking /></ProtectedRoute>} />
        <Route path="/my-bookings"     element={<ProtectedRoute><MyBookings /></ProtectedRoute>} />

        {/* Protected — admin only */}
        <Route path="/admin"             element={<ProtectedRoute adminOnly><Dashboard /></ProtectedRoute>} />
        <Route path="/admin/tours"       element={<ProtectedRoute adminOnly><ManageTours /></ProtectedRoute>} />
        <Route path="/admin/bookings"    element={<ProtectedRoute adminOnly><ManageBookings /></ProtectedRoute>} />
        <Route path="/admin/users"       element={<ProtectedRoute adminOnly><ManageUsers /></ProtectedRoute>} />
        <Route path="/admin/messages"    element={<ProtectedRoute adminOnly><ManageMessages /></ProtectedRoute>} />  {/* ← নতুন */}

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}