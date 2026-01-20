import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ShoppingCart, Menu, X, Smartphone, Wrench, Phone } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { Button } from './ui/button';

export const Header = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { itemCount } = useCart();
  const location = useLocation();

  const navLinks = [
    { path: '/', label: 'Главная', icon: null },
    { path: '/catalog', label: 'Каталог', icon: Smartphone },
    { path: '/repair', label: 'Ремонт', icon: Wrench },
  ];

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur-xl" data-testid="header">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2" data-testid="logo-link">
            <div className="w-10 h-10 bg-[#002FA7] rounded-lg flex items-center justify-center">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight text-[#0A0A0A]" style={{ fontFamily: 'Manrope, sans-serif' }}>
              PhoneMart
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  isActive(link.path)
                    ? 'text-[#002FA7]'
                    : 'text-[#525252] hover:text-[#002FA7]'
                }`}
                data-testid={`nav-link-${link.path.replace('/', '') || 'home'}`}
              >
                {link.icon && <link.icon className="w-4 h-4" />}
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4">
            {/* Contact */}
            <a
              href="tel:+78001234567"
              className="hidden lg:flex items-center gap-2 text-sm font-medium text-[#525252] hover:text-[#002FA7] transition-colors"
              data-testid="phone-link"
            >
              <Phone className="w-4 h-4" />
              8 (800) 123-45-67
            </a>

            {/* Cart */}
            <Link to="/cart" className="relative" data-testid="cart-link">
              <Button variant="outline" size="icon" className="relative">
                <ShoppingCart className="w-5 h-5" />
                {itemCount > 0 && (
                  <span className="cart-badge" data-testid="cart-badge">{itemCount}</span>
                )}
              </Button>
            </Link>

            {/* Admin link */}
            <Link to="/admin" className="hidden md:block" data-testid="admin-link">
              <Button variant="ghost" size="sm">
                Админ
              </Button>
            </Link>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 top-16 bg-white z-50" data-testid="mobile-menu">
          <nav className="flex flex-col p-6 gap-4">
            {navLinks.map(link => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-3 p-3 rounded-lg text-base font-medium ${
                  isActive(link.path)
                    ? 'bg-[#002FA7] text-white'
                    : 'text-[#0A0A0A] hover:bg-gray-100'
                }`}
                onClick={() => setMobileMenuOpen(false)}
                data-testid={`mobile-nav-link-${link.path.replace('/', '') || 'home'}`}
              >
                {link.icon && <link.icon className="w-5 h-5" />}
                {link.label}
              </Link>
            ))}
            <Link
              to="/admin"
              className="flex items-center gap-3 p-3 rounded-lg text-base font-medium text-[#0A0A0A] hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(false)}
              data-testid="mobile-admin-link"
            >
              Админ-панель
            </Link>
            <a
              href="tel:+78001234567"
              className="flex items-center gap-3 p-3 rounded-lg text-base font-medium text-[#0A0A0A] hover:bg-gray-100"
              data-testid="mobile-phone-link"
            >
              <Phone className="w-5 h-5" />
              8 (800) 123-45-67
            </a>
          </nav>
        </div>
      )}
    </header>
  );
};
