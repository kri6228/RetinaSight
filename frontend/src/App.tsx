import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import AuthenticationPage from './pages/AuthenticationPage'
import DashboardPage from './pages/DashboardPage'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/authentication" element={<AuthenticationPage />} />
        <Route path="/login" element={<Navigate to="/authentication?mode=login" replace />} />
        
        {/* Nested Dashboard Routes handled inside DashboardPage */}
        <Route path="/dashboard/*" element={<DashboardPage />} />
      </Routes>
    </Router>
  )
}
