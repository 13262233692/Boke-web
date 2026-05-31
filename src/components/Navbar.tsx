import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Home, PenSquare, User, Rss, Menu, X } from 'lucide-react'
import WalletConnect from '@/components/WalletConnect'

const navLinks = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/publish', label: 'Publish', icon: PenSquare },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/subscriptions', label: 'Subscriptions', icon: Rss },
]

export default function Navbar() {
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold font-heading text-dblog-cyan" style={{ textShadow: '0 0 10px rgba(0, 240, 255, 0.5)' }}>
              DeBlog
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => {
              const Icon = link.icon
              const isActive = location.pathname === link.to
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'text-dblog-cyan bg-white/5 border-b-2 border-dblog-cyan'
                      : 'text-gray-400 hover:text-dblog-cyan hover:bg-white/5'
                  }`}
                >
                  <Icon size={18} />
                  <span className="text-sm font-medium">{link.label}</span>
                </Link>
              )
            })}
          </div>

          <div className="hidden md:block">
            <WalletConnect />
          </div>

          <button
            className="md:hidden text-gray-400 hover:text-dblog-cyan transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden glass-panel border-t border-white/10">
          <div className="px-4 py-3 space-y-2">
            {navLinks.map((link) => {
              const Icon = link.icon
              const isActive = location.pathname === link.to
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                    isActive
                      ? 'text-dblog-cyan bg-white/5'
                      : 'text-gray-400 hover:text-dblog-cyan hover:bg-white/5'
                  }`}
                >
                  <Icon size={18} />
                  <span>{link.label}</span>
                </Link>
              )
            })}
            <div className="pt-2 border-t border-white/10">
              <WalletConnect />
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
