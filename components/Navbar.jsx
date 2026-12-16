import { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDownIcon, MagnifyingGlassIcon as SearchIcon, UserIcon, GlobeAltIcon, HeartIcon, XMarkIcon, CodeBracketIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import { PlaneIcon, HotelIcon, CarIcon, MapIcon, TrainIcon, BusIcon, SparklesIcon, Building2Icon, LifeBuoyIcon, ShieldCheckIcon } from 'lucide-react';
import { useCart } from '../lib/cart';
import { clearAuth } from '../lib/auth';
import { SUPPORTED_CURRENCIES, useCurrency } from '../lib/currency';

const MEGA_TABS = {
  travel: {
    label: 'Travel',
    items: [
      { icon: PlaneIcon, label: 'Flights', desc: 'Find the best airfares', href: '/search' },
      { icon: HotelIcon, label: 'Hotels', desc: 'Stays worldwide', href: '/hotels' },
      { icon: TrainIcon, label: 'Trains', desc: 'Comfortable rail travel', href: '/trains' },
      { icon: BusIcon, label: 'Buses', desc: 'Affordable journeys', href: '/buses' },
      { icon: CarIcon, label: 'Car Rentals', desc: 'Drive your way', href: '/cars' },
      { icon: MapIcon, label: 'Maps', desc: 'Navigate destinations', href: '/maps' },
      { icon: MapIcon, label: '3D Maps', desc: 'Interactive 3D routes', href: '/3d-maps' },
    ],
  },
  services: {
    label: 'Services',
    items: [
      { icon: ShieldCheckIcon, label: 'Insurance', desc: 'Travel protection', href: '/insurance' },
      { icon: LifeBuoyIcon, label: 'Support', desc: '24/7 assistance', href: '/support' },
      { icon: SparklesIcon, label: 'Deals', desc: 'Exclusive offers', href: '/deals' },
      { icon: CodeBracketIcon, label: 'API Docs (Swagger)', desc: 'OpenAPI 3.0 Contract', href: '/api-docs' },
    ],
  },
  company: {
    label: 'Company',
    items: [
      { icon: Building2Icon, label: 'About Us', desc: 'Who we are', href: '/about' },
      { icon: LifeBuoyIcon, label: 'Contact', desc: 'Get in touch', href: '/support' },
      { icon: SparklesIcon, label: 'Careers', desc: 'Join our team', href: '/careers' },
      { icon: CodeBracketIcon, label: 'Developers & API', desc: 'Swagger Specs', href: '/api-docs' },
    ],
  },
};

const Navbar = () => {
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('travel');
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExploreOpen, setMobileExploreOpen] = useState(false);
  const [language, setLanguage] = useState('EN');
  const [localUser, setLocalUser] = useState(null);

  const { itemCount } = useCart();
  const { currency, setCurrency } = useCurrency();

  const languages = ['EN', 'ES', 'FR', 'DE', 'JP'];
  const megaRef = useRef(null);
  const megaTimer = useRef(null);
  const searchInputRef = useRef(null);

  const closeAllPopups = useCallback(() => {
    setMegaOpen(false);
    setIsLangOpen(false);
    setIsCurrencyOpen(false);
    setIsSearchOpen(false);
  }, []);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) setLocalUser(JSON.parse(stored));
    } catch { setLocalUser(null); }
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (megaRef.current && !megaRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentUser = localUser;

  const handleSignOut = () => {
    clearAuth();
    setLocalUser(null);
    setMobileOpen(false);
    window.location.href = '/';
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      window.location.href = `/search?to=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  const handleMegaEnter = () => {
    clearTimeout(megaTimer.current);
    setMegaOpen(true);
  };
  const handleMegaLeave = () => {
    megaTimer.current = setTimeout(() => setMegaOpen(false), 200);
  };

  const navLinkClass = 'nav-link relative text-sm font-semibold text-gray-700 hover:text-primary-600 px-3 py-2 transition-colors duration-200';

  return (
    <nav className="glass-nav sticky top-0 z-50 h-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between items-center h-full">
          {/* ── Brand ── */}
          <a href="/" className="flex items-center space-x-2 flex-shrink-0">
            <div className="bg-gradient-to-br from-primary-500 to-luxury-600 w-9 h-9 rounded-lg flex items-center justify-center shadow-md shadow-primary-500/20">
              <PlaneIcon className="h-5 w-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gradient hidden sm:block">TravelHub</span>
          </a>

          {/* ── Desktop Links ── */}
          <div className="hidden lg:flex items-center space-x-1" ref={megaRef}>
            <div className="relative" onMouseEnter={handleMegaEnter} onMouseLeave={handleMegaLeave}>
              <button
                onClick={() => setMegaOpen(!megaOpen)}
                className="flex items-center text-sm font-semibold text-gray-700 hover:text-primary-600 px-3 py-2 transition-colors"
              >
                Explore
                <ChevronDownIcon className={`ml-1 h-4 w-4 transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`} />
              </button>

              {megaOpen && (
                <div
                  className="mega-menu absolute left-0 top-full mt-1 w-[580px] bg-white/95 backdrop-blur-2xl rounded-xl shadow-2xl border border-white/40 overflow-hidden animate-slideDown"
                  onMouseEnter={handleMegaEnter}
                  onMouseLeave={handleMegaLeave}
                >
                  <div className="flex">
                    {/* Left tabs */}
                    <div className="w-44 bg-gray-50/80 py-3 border-r border-gray-100">
                      {Object.entries(MEGA_TABS).map(([key, tab]) => (
                        <button
                          key={key}
                          onMouseEnter={() => setActiveTab(key)}
                          onClick={() => setActiveTab(key)}
                          className={`mega-menu-tab w-full text-left px-4 py-2.5 text-sm font-medium transition-all duration-200 ${
                            activeTab === key
                              ? 'bg-white text-primary-600 shadow-sm border-l-2 border-primary-500'
                              : 'text-gray-600 hover:bg-white/60 hover:text-gray-900'
                          }`}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                    {/* Right content */}
                    <div className="flex-1 p-4">
                      <div className="grid grid-cols-2 gap-1">
                        {MEGA_TABS[activeTab].items.map((item, i) => (
                          <a
                            key={i}
                            href={item.href}
                            onClick={() => setMegaOpen(false)}
                            className="mega-menu-item flex items-center space-x-3 px-3 py-2.5 rounded-lg text-gray-700 hover:bg-gradient-to-r hover:from-primary-50 hover:to-transparent hover:text-primary-700 transition-all duration-200 group"
                          >
                            <div className="w-8 h-8 rounded-lg bg-gray-100 group-hover:bg-primary-100 flex items-center justify-center flex-shrink-0 transition-colors">
                              <item.icon className="h-4 w-4 text-gray-500 group-hover:text-primary-600" />
                            </div>
                            <div>
                              <div className="text-sm font-semibold">{item.label}</div>
                              <div className="text-xs text-gray-500">{item.desc}</div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <a href="/deals" className={navLinkClass}>Deals</a>
            <a href="/api-docs" className={navLinkClass}>API Docs</a>
            <a href="/support" className={navLinkClass}>Support</a>
            <a href="/about" className={navLinkClass}>About</a>
          </div>

          {/* ── Desktop Actions ── */}
          <div className="hidden lg:flex items-center space-x-2">
            {/* Cart */}
            <a href="/cart" title="Shopping cart" className="relative p-2 text-gray-600 hover:text-primary-600 transition-colors">
              <ShoppingCartIcon className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-primary-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </a>

            {/* Wishlist badge */}
            <a href="/deals" title="Best deals" className="relative p-2 text-gray-600 hover:text-pink-500 transition-colors">
              <HeartIcon className="h-5 w-5" />
              <span className="nav-badge-wishlist absolute -top-0.5 -right-0.5 bg-pink-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">Hot</span>
            </a>

            {/* Language */}
            <div className="relative">
              <button
                onClick={() => { setIsLangOpen(!isLangOpen); setIsSearchOpen(false); setIsCurrencyOpen(false); }}
                className="p-2 text-gray-600 hover:text-primary-600 transition-colors flex items-center text-xs font-semibold"
              >
                <GlobeAltIcon className="h-5 w-5" />
                <span className="ml-1">{language}</span>
              </button>
              {isLangOpen && (
                <div className="absolute right-0 top-full mt-1 w-36 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 animate-slideDown">
                  {languages.map(lang => (
                    <button key={lang} onClick={() => { setLanguage(lang); setIsLangOpen(false); }}
                      className={`block w-full text-left px-4 py-2 text-sm transition-colors ${lang === language ? 'font-semibold text-primary-600 bg-primary-50' : 'text-gray-700 hover:bg-gray-50'}`}>
                      {lang === 'EN' ? 'English' : lang === 'ES' ? 'Español' : lang === 'FR' ? 'Français' : lang === 'DE' ? 'Deutsch' : '日本語'}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Currency */}
            <div className="relative">
              <button
                onClick={() => { setIsCurrencyOpen(!isCurrencyOpen); setIsLangOpen(false); setIsSearchOpen(false); }}
                className="px-2 py-2 text-gray-600 hover:text-primary-600 transition-colors text-xs font-bold font-mono tabular-nums"
                aria-label="Change currency"
              >
                {currency}
              </button>
              {isCurrencyOpen && (
                <div className="absolute right-0 top-full mt-1 w-32 bg-white rounded-lg shadow-xl border border-gray-100 py-1 z-50 animate-slideDown">
                  {SUPPORTED_CURRENCIES.map((code) => (
                    <button
                      key={code}
                      onClick={() => { setCurrency(code); setIsCurrencyOpen(false); }}
                      className={`block w-full text-left px-4 py-2 text-sm font-mono tabular-nums transition-colors ${
                        code === currency ? 'font-semibold text-primary-600 bg-primary-50' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Search */}
            <div className="relative">
              <button
                onClick={() => { setIsSearchOpen(!isSearchOpen); setIsLangOpen(false); }}
                className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
              >
                <SearchIcon className="h-5 w-5" />
              </button>
              {isSearchOpen && (
                <div className="absolute right-0 top-full mt-1 w-80 bg-white rounded-xl shadow-2xl border border-gray-100 p-4 z-50 animate-slideDown">
                  <form onSubmit={handleQuickSearch}>
                    <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Where to?</label>
                    <div className="flex gap-2">
                      <input type="text" placeholder="City or destination..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                        ref={searchInputRef} autoFocus
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-sm bg-white text-gray-900" />
                      <button type="submit" className="btn-primary text-xs px-4 py-2 whitespace-nowrap">Search</button>
                    </div>
                  </form>
                </div>
              )}
            </div>

            {/* Auth */}
            {currentUser ? (
              <div className="flex items-center space-x-2 ml-1">
                {currentUser.avatar ? (
                  <img src={currentUser.avatar} alt="" className="h-8 w-8 rounded-full border-2 border-white shadow-sm" />
                ) : (
                  <span className="h-8 w-8 rounded-full bg-primary-100 flex items-center justify-center shadow-sm">
                    <UserIcon className="h-4 w-4 text-primary-600" />
                  </span>
                )}
                <span className="text-sm font-semibold text-gray-700 max-w-[8rem] truncate hidden lg:inline">
                  Hi, {currentUser.name?.split(' ')[0]}
                </span>
                {currentUser.isStaff ? (
                  <a
                    href="/admin-ops"
                    className="text-xs font-semibold text-gray-600 hover:text-primary-700 hover:bg-primary-50 px-2.5 py-1.5 rounded-lg transition-colors"
                  >
                    Admin
                  </a>
                ) : null}
                <a
                  href="/account"
                  className="text-xs font-semibold text-gray-600 hover:text-primary-700 hover:bg-primary-50 px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  Account
                </a>
                <a
                  href="/trips"
                  className="text-xs font-semibold text-primary-700 hover:text-primary-800 hover:bg-primary-50 px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  My trips
                </a>
                <button
                  onClick={handleSignOut}
                  className="text-xs font-semibold text-gray-500 hover:text-red-500 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition-colors"
                  title="Sign out"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-2 ml-1">
                <a href="/auth/signin" className="text-sm font-semibold text-gray-700 hover:text-primary-600 px-2 py-1 transition-colors">
                  Sign In
                </a>
                <a href="/auth/signup" className="btn-primary text-xs px-4 py-2">
                  Sign Up
                </a>
              </div>
            )}
          </div>

          {/* ── Mobile Hamburger ── */}
          <button
            className={`hamburger lg:hidden ${mobileOpen ? 'open' : ''}`}
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <span className="ham-bar" />
            <span className="ham-bar" />
            <span className="ham-bar" />
          </button>
        </div>
      </div>

      {/* ── Mobile Drawer ── */}
      {mobileOpen && (
        <div className="mobile-drawer-overlay" onClick={() => setMobileOpen(false)}>
          <div className="mobile-drawer-panel animate-slideInFull" onClick={e => e.stopPropagation()}>
            {/* Drawer header */}
            <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100 flex-shrink-0">
              <a href="/" onClick={() => setMobileOpen(false)} className="flex items-center space-x-2.5">
                <div className="bg-gradient-to-br from-primary-500 to-luxury-600 w-9 h-9 rounded-lg flex items-center justify-center shadow-md">
                  <PlaneIcon className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold text-gradient">TravelHub</span>
              </a>
              <button onClick={() => setMobileOpen(false)}
                className="p-2.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            {/* Drawer body */}
            <div className="flex-1 overflow-y-auto px-5 py-3">
              {/* Explore Accordion */}
              <div className="mb-2">
                <button
                  onClick={() => setMobileExploreOpen(!mobileExploreOpen)}
                  className="w-full flex items-center justify-between py-4 text-lg font-semibold text-gray-900"
                >
                  <span className="flex items-center space-x-2">
                    <SparklesIcon className="h-5 w-5 text-primary-500" />
                    <span>Explore</span>
                  </span>
                  <ChevronDownIcon className={`h-5 w-5 text-gray-400 transition-transform duration-200 ${mobileExploreOpen ? 'rotate-180' : ''}`} />
                </button>
                {mobileExploreOpen && (
                  <div className="ml-2 space-y-0.5 pb-2 border-l-2 border-primary-100 pl-3">
                    {MEGA_TABS.travel.items.concat(MEGA_TABS.services.items.slice(2, 4)).slice(0, 8).map((item, i) => (
                      <a key={i} href={item.href} onClick={() => setMobileOpen(false)}
                        className="drawer-sub-link flex items-center space-x-3 text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors">
                        <item.icon className="h-5 w-5 text-gray-400 flex-shrink-0" />
                        <div>
                          <div className="text-sm font-semibold">{item.label}</div>
                          <div className="text-xs text-gray-500">{item.desc}</div>
                        </div>
                      </a>
                    ))}
                  </div>
                )}
              </div>

              <a href="/deals" onClick={() => setMobileOpen(false)} className="drawer-nav-link block text-gray-900 hover:text-primary-600">Deals</a>
              <a href="/support" onClick={() => setMobileOpen(false)} className="drawer-nav-link block text-gray-900 hover:text-primary-600">Support</a>
              <a href="/about" onClick={() => setMobileOpen(false)} className="drawer-nav-link block text-gray-900 hover:text-primary-600">About</a>

              <div className="border-t border-gray-100 my-3"></div>

              <a href="/search" onClick={() => setMobileOpen(false)} className="flex items-center space-x-3 px-3 py-3 rounded-lg text-gray-700 hover:bg-primary-50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-primary-50 flex items-center justify-center">
                  <PlaneIcon className="h-4 w-4 text-primary-600" />
                </div>
                <span className="text-sm font-semibold">Book a Flight</span>
                <span className="ml-auto bg-red-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Go</span>
              </a>
              <a href="/deals" onClick={() => setMobileOpen(false)} className="flex items-center space-x-3 px-3 py-3 rounded-lg text-gray-700 hover:bg-pink-50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-pink-50 flex items-center justify-center">
                  <HeartIcon className="h-4 w-4 text-pink-500" />
                </div>
                <span className="text-sm font-semibold">Best Deals</span>
                <span className="ml-auto bg-pink-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">Hot</span>
              </a>
              <a href="/support" onClick={() => setMobileOpen(false)} className="flex items-center space-x-3 px-3 py-3 rounded-lg text-gray-700 hover:bg-primary-50 transition-colors">
                <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                  <LifeBuoyIcon className="h-4 w-4 text-gray-600" />
                </div>
                <span className="text-sm font-semibold">Contact Support</span>
              </a>
            </div>

            {/* Drawer footer */}
            <div className="px-5 py-4 border-t border-gray-100 flex-shrink-0">
              {currentUser ? (
                <div className="space-y-2">
                  <div className="flex items-center space-x-3">
                    <span className="h-9 w-9 rounded-full bg-primary-100 flex items-center justify-center">
                      <UserIcon className="h-5 w-5 text-primary-600" />
                    </span>
                    <p className="text-sm font-semibold text-gray-700">{currentUser.name}</p>
                  </div>
                  {currentUser.isStaff ? (
                    <a href="/admin-ops" onClick={() => setMobileOpen(false)} className="block w-full py-3 text-center text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                      Operations dashboard
                    </a>
                  ) : null}
                  <a href="/account" onClick={() => setMobileOpen(false)} className="block w-full py-3 text-center text-sm font-semibold text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors">
                    Account
                  </a>
                  <a href="/trips" onClick={() => setMobileOpen(false)} className="block w-full py-3 text-center text-sm font-semibold text-primary-700 bg-primary-50 rounded-lg hover:bg-primary-100 transition-colors">
                    My trips
                  </a>
                  <button onClick={handleSignOut} className="w-full py-3 text-sm font-semibold text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
                    Sign Out
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <a href="/auth/signin" onClick={() => setMobileOpen(false)}
                    className="py-3 text-center text-sm font-semibold text-gray-700 border-2 border-gray-300 rounded-xl hover:bg-gray-50 transition-colors">
                    Sign In
                  </a>
                  <a href="/auth/signup" onClick={() => setMobileOpen(false)}
                    className="py-3 text-center text-sm font-semibold text-white bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all shadow-md shadow-primary-500/20">
                    Sign Up
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
