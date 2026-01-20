import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { Button } from './ui/button';
import { useCart } from '../contexts/CartContext';
import { toast } from 'sonner';

export const ProductCard = ({ phone }) => {
  const { addItem } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(phone);
    toast.success(`${phone.name} добавлен в корзину`);
  };

  const discount = phone.old_price
    ? Math.round((1 - phone.price / phone.old_price) * 100)
    : null;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  return (
    <div
      className="product-card group bg-white border border-gray-200 rounded-lg overflow-hidden card-hover"
      data-testid={`product-card-${phone.id}`}
    >
      <Link to={`/catalog/${phone.id}`} className="block">
        {/* Image */}
        <div className="relative aspect-square overflow-hidden bg-gray-50">
          <img
            src={phone.image_url}
            alt={phone.name}
            className="product-image w-full h-full"
            loading="lazy"
          />
          {discount && (
            <span className="absolute top-3 left-3 price-discount" data-testid="discount-badge">
              -{discount}%
            </span>
          )}
          {!phone.in_stock && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <span className="text-white font-semibold">Нет в наличии</span>
            </div>
          )}
          {/* Quick view overlay */}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
            <span className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg text-sm font-medium text-[#0A0A0A]">
              <Eye className="w-4 h-4" />
              Подробнее
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Brand */}
          <p className="text-xs font-medium text-[#A3A3A3] uppercase tracking-wider mb-1">
            {phone.brand}
          </p>

          {/* Name */}
          <h3
            className="font-semibold text-[#0A0A0A] text-base mb-2 line-clamp-2"
            style={{ fontFamily: 'Manrope, sans-serif' }}
            data-testid="product-name"
          >
            {phone.name}
          </h3>

          {/* Specs preview */}
          <p className="text-xs text-[#525252] mb-3 line-clamp-1">
            {phone.specs?.display} • {phone.specs?.storage}
          </p>

          {/* Price */}
          <div className="flex items-center gap-2 mb-3">
            {phone.old_price && (
              <span className="price-old text-sm" data-testid="old-price">
                {formatPrice(phone.old_price)} ₽
              </span>
            )}
            <span className="price-new text-lg" data-testid="price">
              {formatPrice(phone.price)} ₽
            </span>
          </div>
        </div>
      </Link>

      {/* Add to cart button */}
      <div className="px-4 pb-4">
        <Button
          onClick={handleAddToCart}
          disabled={!phone.in_stock}
          className="w-full h-10 bg-[#002FA7] hover:bg-[#002585] text-white font-medium btn-active"
          data-testid="add-to-cart-btn"
        >
          <ShoppingCart className="w-4 h-4 mr-2" />
          В корзину
        </Button>
      </div>
    </div>
  );
};
