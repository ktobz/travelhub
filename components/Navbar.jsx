import { useState } from 'react';
import { ChevronDownIcon, Bars3Icon as MenuIcon, XMarkIcon as XIcon, MagnifyingGlassIcon as SearchIcon, UserIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { PlaneIcon, HotelIcon, CarIcon, MapIcon, TrainIcon, BusIcon } from 'lucide-react';

const Navbar = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { icon: HotelIcon, label: 'Hotels', href: '/hotels' },
    { icon: PlaneIcon, label: 'Flights', href: '/flights' },
    { icon: TrainIcon, label: 'Trains', href: '/trains' },
    { icon: BusIcon, label: 'Buses', href: '/buses' },
    { icon: CarIcon, label: 'Car Rentals', href: '/cars' },
    { icon: MapIcon, label: 'Maps', href: '/maps' },
  ];

  return (
    <nav className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <a href="/" className="text-2xl font-bold text-gradient">
                TravelHub
              </a>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {/* Dropdown Menu */}
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors"
              >
                Explore
                <ChevronDownIcon className={`ml-1 h-4 w-4 transform transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isDropdownOpen && (
                <div className="absolute left-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden">
                  <div className="py-2">
                    {menuItems.map((item, index) => (
                      <a
                        key={index}
                        href={item.href}
                        className="flex items-center px-4 py-3 text-sm text-gray-700 hover:bg-primary-50 hover:text-primary-600 transition-colors"
                      >
                        <item.icon className="mr-3 h-5 w-5" />
                        {item.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <a href="/deals" className="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">
              Deals
            </a>
            <a href="/support" className="text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium transition-colors">
              Support
            </a>
          </div>

          {/* Right Side Icons */}
          <div className="hidden md:flex items-center space-x-4">
            <button className="p-2 text-gray-600 hover:text-primary-600 transition-colors">
              <GlobeAltIcon className="h-5 w-5" />
            </button>
            <button className="p-2 text-gray-600 hover:text-primary-600 transition-colors">
              <SearchIcon className="h-5 w-5" />
            </button>
            <button className="p-2 text-gray-600 hover:text-primary-600 transition-colors">
              <UserIcon className="h-5 w-5" />
            </button>
            <button className="btn-primary text-sm">
              Sign In
            </button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 text-gray-600 hover:text-primary-600"
            >
              {isMobileMenuOpen ? (
                <XIcon className="h-6 w-6" />
              ) : (
                <MenuIcon className="h-6 w-6" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100">
            <div className="px-2 pt-2 pb-3 space-y-1">
              {menuItems.map((item, index) => (
                <a
                  key={index}
                  href={item.href}
                  className="flex items-center px-3 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-md"
                >
                  <item.icon className="mr-3 h-5 w-5" />
                  {item.label}
                </a>
              ))}
              <a href="/deals" className="block px-3 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-md">
                Deals
              </a>
              <a href="/support" className="block px-3 py-2 text-gray-700 hover:bg-primary-50 hover:text-primary-600 rounded-md">
                Support
              </a>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
