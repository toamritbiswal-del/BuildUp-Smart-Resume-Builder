import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Menu, X, User, LogOut, LayoutDashboard, CreditCard } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setProfileOpen(false);
  };

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-sand/60 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="group flex flex-col font-sans font-bold leading-none tracking-tight transition-opacity hover:opacity-90" aria-label="Build Up Home">
            <div className="bg-espresso text-beige px-2.5 py-1 z-10 text-lg md:text-xl shadow-sm w-max">
              Build
            </div>
            <div className="bg-espresso text-beige px-2.5 py-1 -mt-1 ml-8 z-0 relative text-lg md:text-xl shadow-sm w-max">
              Up
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-brown-dark hover:text-brown transition-colors text-sm font-medium flex items-center gap-1.5">
                  <LayoutDashboard size={16} />
                  Dashboard
                </Link>
                <Link to="/pricing" className="text-brown-dark hover:text-brown transition-colors text-sm font-medium flex items-center gap-1.5">
                  <CreditCard size={16} />
                  Pricing
                </Link>

                {/* Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-beige transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-sand flex items-center justify-center overflow-hidden">
                      {user?.profileImageUrl ? (
                        <img src={user.profileImageUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <User size={16} className="text-brown" />
                      )}
                    </div>
                    <span className="text-sm font-medium text-espresso">{user?.name?.split(' ')[0]}</span>
                  </button>

                  {profileOpen && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-elevated border border-sand/50 py-2 z-50 animate-fade-in">
                        <div className="px-4 py-2 border-b border-sand/50">
                          <p className="text-sm font-medium text-espresso">{user?.name}</p>
                          <p className="text-xs text-warm-gray">{user?.email}</p>
                          <span className="inline-block mt-1 text-xs px-2 py-0.5 bg-beige text-brown rounded-full capitalize">
                            {user?.subscriptionPlan}
                          </span>
                        </div>
                        <Link
                          to="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-brown-dark hover:bg-beige transition-colors"
                        >
                          <User size={14} />
                          Profile
                        </Link>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors w-full text-left"
                        >
                          <LogOut size={14} />
                          Sign Out
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="btn-secondary !py-2 !px-4 text-sm">
                  Log In
                </Link>
                <Link to="/signup" className="btn-primary !py-2 !px-4 text-sm">
                  Get Started
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-beige transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-sand/50 animate-slide-up">
          <div className="px-4 py-4 space-y-2">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-lg hover:bg-beige text-sm font-medium">Dashboard</Link>
                <Link to="/pricing" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-lg hover:bg-beige text-sm font-medium">Pricing</Link>
                <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-lg hover:bg-beige text-sm font-medium">Profile</Link>
                <button onClick={handleLogout} className="block w-full text-left px-4 py-2.5 rounded-lg hover:bg-red-50 text-sm font-medium text-red-600">Sign Out</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-lg hover:bg-beige text-sm font-medium">Log In</Link>
                <Link to="/signup" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-lg bg-brown text-cream text-sm font-medium text-center">Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
