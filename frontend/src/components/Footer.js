import React from 'react';
import { Link } from 'react-router-dom';
import { Smartphone, MapPin, Phone, Mail, Clock } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-[#0A0A0A] text-white" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
          {/* Company Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 bg-[#002FA7] rounded-lg flex items-center justify-center">
                <Smartphone className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl" style={{ fontFamily: 'Manrope, sans-serif' }}>
                PhoneMart
              </span>
            </Link>
            <p className="text-[#A3A3A3] text-sm leading-relaxed">
              Продажа и профессиональный ремонт мобильных телефонов. Работаем с 2010 года.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-semibold text-base mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Навигация
            </h4>
            <nav className="flex flex-col gap-3">
              <Link to="/" className="text-[#A3A3A3] hover:text-white transition-colors text-sm" data-testid="footer-home-link">
                Главная
              </Link>
              <Link to="/catalog" className="text-[#A3A3A3] hover:text-white transition-colors text-sm" data-testid="footer-catalog-link">
                Каталог телефонов
              </Link>
              <Link to="/repair" className="text-[#A3A3A3] hover:text-white transition-colors text-sm" data-testid="footer-repair-link">
                Услуги ремонта
              </Link>
              <Link to="/cart" className="text-[#A3A3A3] hover:text-white transition-colors text-sm" data-testid="footer-cart-link">
                Корзина
              </Link>
            </nav>
          </div>

          {/* Contacts */}
          <div>
            <h4 className="font-semibold text-base mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Контакты
            </h4>
            <div className="space-y-3">
              <a href="tel:+78001234567" className="flex items-center gap-3 text-[#A3A3A3] hover:text-white transition-colors text-sm" data-testid="footer-phone">
                <Phone className="w-4 h-4 text-[#002FA7]" />
                8 (800) 123-45-67
              </a>
              <a href="mailto:info@phonemart.ru" className="flex items-center gap-3 text-[#A3A3A3] hover:text-white transition-colors text-sm" data-testid="footer-email">
                <Mail className="w-4 h-4 text-[#002FA7]" />
                info@phonemart.ru
              </a>
              <div className="flex items-start gap-3 text-[#A3A3A3] text-sm">
                <MapPin className="w-4 h-4 text-[#002FA7] mt-0.5" />
                <span>г. Москва, ул. Примерная, д. 123</span>
              </div>
            </div>
          </div>

          {/* Working Hours */}
          <div>
            <h4 className="font-semibold text-base mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Режим работы
            </h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-[#A3A3A3] text-sm">
                <Clock className="w-4 h-4 text-[#002FA7]" />
                <div>
                  <p>Пн-Пт: 9:00 - 21:00</p>
                  <p>Сб-Вс: 10:00 - 20:00</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[#A3A3A3] text-sm">
            © 2024 PhoneMart. Все права защищены.
          </p>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-[#A3A3A3] hover:text-white transition-colors text-sm">
              Политика конфиденциальности
            </Link>
            <Link to="/terms" className="text-[#A3A3A3] hover:text-white transition-colors text-sm">
              Условия использования
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
