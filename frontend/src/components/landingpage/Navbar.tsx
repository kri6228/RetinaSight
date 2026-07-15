import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import logo from '../../assets/logo.png'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { name: 'Product', href: '#product' },
    { name: 'Technology', href: '#technology' },
    { name: 'Workflow', href: '#workflow' },
    { name: 'About', href: '#about' }
  ]

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center px-4 py-2 transition-all duration-300">
      <nav
        className={`w-full max-w-7xl flex items-center justify-between transition-all duration-300 border border-clinicalBorder/80 bg-warmWhite/95 backdrop-blur-md px-6 rounded-xl ${
          scrolled
            ? 'py-1.5 shadow-md shadow-primaryNavy/5 translate-y-1'
            : 'py-2 shadow-sm'
        }`}
      >
        {/* Logo */}
        <a href="#" className="flex items-center gap-2.5 text-primaryNavy group">
          <img src={logo} alt="RetinaSight Logo" className="w-12 h-12 object-contain shrink-0" />
          <span className="font-heading font-bold text-lg tracking-tight">
            Retina<span className="text-medicalBlue">Sight</span>
          </span>
        </a>

        {/* Desktop Links */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              className="text-secondaryText text-[14px] font-medium transition-colors hover:text-primaryNavy"
            >
              {link.name}
            </a>
          ))}
        </div>

        {/* CTA Buttons */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            to="/authentication?mode=login"
            className="bg-medicalBlue hover:bg-primaryNavy text-white text-[14px] font-semibold px-5 py-2.5 rounded-lg shadow-sm transition-all duration-200"
          >
            Get Started
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden text-primaryNavy p-1 hover:bg-lightClinicalBlue rounded-lg transition-colors"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden absolute top-[76px] left-4 right-4 bg-warmWhite border border-clinicalBorder rounded-xl shadow-lg p-6 flex flex-col gap-5 z-40 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex flex-col gap-4">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="text-secondaryText text-[15px] font-medium hover:text-primaryNavy transition-colors py-1"
              >
                {link.name}
              </a>
            ))}
          </div>
          <div className="h-px bg-clinicalBorder/50 w-full" />
          <div className="flex flex-col gap-3">
            <Link
              to="/authentication?mode=login"
              onClick={() => setMobileMenuOpen(false)}
              className="bg-medicalBlue hover:bg-primaryNavy text-white text-center text-[15px] font-semibold py-2.5 rounded-lg shadow-sm transition-colors"
            >
              Get Started
            </Link>
          </div>
        </div>
      )}
    </header>
  )
}
