import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { api } from './lib/api'
import LandingPage from './pages/LandingPage'
import AuthenticationPage from './pages/AuthenticationPage'
import DashboardPage from './pages/DashboardPage'
import AcceptInvitePage from './pages/AcceptInvitePage'
import RegistrationPendingPage from './pages/RegistrationPendingPage'
import logo from './assets/logo.png'

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [checking, setChecking] = useState(true)
  const [verifiedToken, setVerifiedToken] = useState<string | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const currentToken = localStorage.getItem('retinasight_token')

  useEffect(() => {
    const restoreSession = async () => {
      const path = location.pathname
      const isPublicPath = path === '/' || path.startsWith('/accept-invite') || path === '/authentication'

      if (!currentToken) {
        setChecking(false)
        setVerifiedToken(null)
        // If trying to access protected paths without token, redirect to login
        if (!isPublicPath) {
          navigate('/authentication?mode=login', { replace: true })
        }
        return
      }

      // If we already verified this specific token, handle redirects synchronously
      if (currentToken === verifiedToken) {
        const storedRole = localStorage.getItem('retinasight_role')
        const storedStatus = localStorage.getItem('retinasight_org_status')

        if (path === '/authentication') {
          if (storedRole !== 'SUPER_ADMIN' && (storedStatus === 'PENDING' || storedStatus === 'REJECTED')) {
            navigate('/registration-pending', { replace: true })
          } else {
            navigate('/dashboard', { replace: true })
          }
        } else if (storedRole !== 'SUPER_ADMIN') {
          if (storedStatus === 'PENDING' || storedStatus === 'REJECTED') {
            if (path.startsWith('/dashboard')) {
              navigate('/registration-pending', { replace: true })
            }
          } else if (storedStatus === 'ACTIVE') {
            if (path === '/registration-pending') {
              navigate('/dashboard', { replace: true })
            }
          }
        }
        setChecking(false)
        return
      }

      try {
        setChecking(true)
        const res = await api.getMe()
        if (res.success && res.data) {
          const user = res.data.user
          localStorage.setItem('retinasight_role', user.role)
          localStorage.setItem('retinasight_name', `${user.firstName} ${user.lastName}`)
          
          if (user.organizationStatus) {
            localStorage.setItem('retinasight_org_status', user.organizationStatus)
          } else {
            localStorage.removeItem('retinasight_org_status')
          }

          if (user.organizationType) {
            localStorage.setItem('retinasight_org_type', user.organizationType)
          } else {
            localStorage.removeItem('retinasight_org_type')
          }

          setVerifiedToken(currentToken)

          if (path === '/authentication') {
            if (user.role !== 'SUPER_ADMIN' && (user.organizationStatus === 'PENDING' || user.organizationStatus === 'REJECTED')) {
              navigate('/registration-pending', { replace: true })
            } else {
              navigate('/dashboard', { replace: true })
            }
          } else if (user.role !== 'SUPER_ADMIN') {
            const orgStatus = user.organizationStatus
            if (orgStatus === 'PENDING' || orgStatus === 'REJECTED') {
              if (path.startsWith('/dashboard')) {
                navigate('/registration-pending', { replace: true })
              }
            } else if (orgStatus === 'ACTIVE') {
              if (path === '/registration-pending') {
                navigate('/dashboard', { replace: true })
              }
            }
          } else {
            // Super admin goes to dashboard, not pending
            if (path === '/registration-pending') {
              navigate('/dashboard', { replace: true })
            }
          }
        }
      } catch (err: any) {
        console.warn('Session verification failed:', err.message)
        localStorage.removeItem('retinasight_token')
        localStorage.removeItem('retinasight_role')
        localStorage.removeItem('retinasight_name')
        localStorage.removeItem('retinasight_org_status')
        localStorage.removeItem('retinasight_org_type')
        setVerifiedToken(null)
        if (!isPublicPath) {
          navigate('/authentication?mode=login', { replace: true })
        }
      } finally {
        setChecking(false)
      }
    }

    restoreSession()
  }, [location.pathname, currentToken, verifiedToken])

  if (checking) {
    return (
      <div className="w-screen h-screen flex flex-col justify-center items-center bg-[#FAFBFB] space-y-4">
        <div className="flex items-center gap-3">
          <img src={logo} alt="RetinaSight Logo" className="w-10 h-10 object-contain animate-spin" />
          <span className="font-heading font-extrabold text-[22px] tracking-tight text-primaryNavy">
            Retina<span className="text-medicalBlue">Sight</span>
          </span>
        </div>
        <span className="text-[13px] text-secondaryText font-medium animate-pulse">Restoring clinical session...</span>
      </div>
    )
  }

  return <>{children}</>
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/authentication" element={<AuthenticationPage />} />
          <Route path="/login" element={<Navigate to="/authentication?mode=login" replace />} />
          <Route path="/accept-invite/:token" element={<AcceptInvitePage />} />
          <Route path="/registration-pending" element={<RegistrationPendingPage />} />
          
          {/* Nested Dashboard Routes handled inside DashboardPage */}
          <Route path="/dashboard/*" element={<DashboardPage />} />
        </Routes>
      </AuthProvider>
    </Router>
  )
}
