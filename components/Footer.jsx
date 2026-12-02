import { FacebookIcon, TwitterIcon, InstagramIcon, LinkedinIcon, YoutubeIcon, MailIcon, PhoneIcon, MapPinIcon } from 'lucide-react';
import { CreditCardIcon, BanknotesIcon, WalletIcon } from '@heroicons/react/24/outline';

const Footer = () => {
  const paymentMethods = [
    { name: 'Visa', icon: CreditCardIcon },
    { name: 'Mastercard', icon: CreditCardIcon },
    { name: 'PayPal', icon: WalletIcon },
    { name: 'American Express', icon: CreditCardIcon },
    { name: 'Bank Transfer', icon: BanknotesIcon },
  ];

  const socialLinks = [
    { name: 'Facebook', icon: FacebookIcon, href: 'https://facebook.com' },
    { name: 'Twitter', icon: TwitterIcon, href: 'https://twitter.com' },
    { name: 'Instagram', icon: InstagramIcon, href: 'https://instagram.com' },
    { name: 'LinkedIn', icon: LinkedinIcon, href: 'https://linkedin.com' },
    { name: 'YouTube', icon: YoutubeIcon, href: 'https://youtube.com' },
  ];

  const footerLinks = {
    Company: [
      { name: 'About Us', href: '/about' },
      { name: 'Careers', href: '/careers' },
      { name: 'API Docs (Swagger)', href: '/api-docs' },
      { name: 'Blog', href: '/blog' },
    ],
    Support: [
      { name: 'Help Center', href: '/support' },
      { name: 'Contact Us', href: '/support' },
      { name: 'Privacy Policy', href: '/privacy' },
      { name: 'Terms of Service', href: '/terms' },
      { name: 'Cookie Policy', href: '/cookies' },
    ],
    Services: [
      { name: 'Hotels', href: '/hotels' },
      { name: 'Flights', href: '/flights' },
      { name: 'Car Rentals', href: '/cars' },
      { name: 'Travel Insurance', href: '/insurance' },
    ],
    Payments: [
      { name: 'Payment Methods', href: '/payment' },
      { name: 'Refund Policy', href: '/refund' },
      { name: 'Currency Exchange', href: '/currency' },
      { name: 'Gift Cards', href: '/giftcards' },
    ],
  };

  return (
    <footer className="glass-dark text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Main Footer Content */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Company Info */}
          <div className="space-y-4">
            <h3 className="text-2xl font-bold text-white">TravelHub</h3>
            <p className="text-gray-300 text-sm">
              Your trusted partner for unforgettable travel experiences. Book flights, hotels, and more with confidence.
            </p>
            <div className="space-y-2">
              <div className="flex items-center text-gray-300 text-sm">
                <MailIcon className="h-4 w-4 mr-2" />
                support@travelhub.com
              </div>
              <div className="flex items-center text-gray-300 text-sm">
                <PhoneIcon className="h-4 w-4 mr-2" />
                +1 (555) 123-4567
              </div>
              <div className="flex items-center text-gray-300 text-sm">
                <MapPinIcon className="h-4 w-4 mr-2" />
                123 Travel Street, NY 10001
              </div>
            </div>
          </div>

          {/* Footer Links */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category}>
              <h4 className="text-lg font-semibold mb-4">{category}</h4>
              <ul className="space-y-2">
                {links.map((link) => (
                  <li key={link.name}>
                    <a
                      href={link.href}
                      className="text-gray-300 hover:text-white transition-colors text-sm"
                    >
                      {link.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Payment Methods */}
        <div className="mt-12 pt-8 border-t border-white/20">
          <div className="mb-6">
            <h4 className="text-lg font-semibold mb-4">Payment Methods</h4>
            <div className="flex flex-wrap gap-4">
              {paymentMethods.map((method) => (
                <div
                  key={method.name}
                  className="flex items-center space-x-2 bg-white/10 px-4 py-2 rounded-lg"
                >
                  <method.icon className="h-5 w-5 text-white/80" />
                  <span className="text-sm text-gray-300">{method.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Social Media Links */}
          <div className="mb-6">
            <h4 className="text-lg font-semibold mb-4">Follow Us</h4>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-white/10 p-3 rounded-lg hover:bg-primary-600 transition-colors"
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Copyright */}
          <div className="text-center text-primary-100/80 text-sm">
            <p>&copy; {new Date().getFullYear()} TravelHub. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
