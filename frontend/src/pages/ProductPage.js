import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ChevronLeft, ShoppingCart, Check, Minus, Plus, Truck, Shield, RefreshCcw } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useCart } from '../contexts/CartContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ProductPage = () => {
  const { id } = useParams();
  const [phone, setPhone] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();

  useEffect(() => {
    const fetchPhone = async () => {
      try {
        const response = await axios.get(`${API}/phones/${id}`);
        setPhone(response.data);
      } catch (error) {
        console.error('Error fetching phone:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPhone();
  }, [id]);

  const handleAddToCart = () => {
    if (phone) {
      addItem(phone, quantity);
      toast.success(`${phone.name} добавлен в корзину`);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] py-8">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="bg-white rounded-xl p-8 animate-pulse">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="aspect-square bg-gray-200 rounded-xl" />
              <div className="space-y-4">
                <div className="h-8 bg-gray-200 rounded w-3/4" />
                <div className="h-6 bg-gray-200 rounded w-1/2" />
                <div className="h-24 bg-gray-200 rounded" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!phone) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] py-8">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="bg-white rounded-xl p-12 text-center">
            <h2 className="text-2xl font-bold text-[#0A0A0A] mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Товар не найден
            </h2>
            <Link to="/catalog">
              <Button className="bg-[#002FA7] hover:bg-[#002585]">
                Вернуться в каталог
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const discount = phone.old_price
    ? Math.round((1 - phone.price / phone.old_price) * 100)
    : null;

  return (
    <div className="min-h-screen bg-[#F8F9FA]" data-testid="product-page">
      {/* Breadcrumb */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-4">
          <Link
            to="/catalog"
            className="inline-flex items-center text-[#525252] hover:text-[#002FA7] transition-colors"
            data-testid="back-link"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Назад в каталог
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 p-6 md:p-8">
            {/* Image */}
            <div className="relative">
              <div className="aspect-square rounded-xl overflow-hidden bg-gray-50">
                <img
                  src={phone.image_url}
                  alt={phone.name}
                  className="w-full h-full object-cover"
                  data-testid="product-image"
                />
              </div>
              {discount && (
                <span className="absolute top-4 left-4 price-discount text-base px-3 py-1">
                  -{discount}%
                </span>
              )}
            </div>

            {/* Info */}
            <div className="space-y-6">
              {/* Brand & Name */}
              <div>
                <p className="text-sm font-medium text-[#A3A3A3] uppercase tracking-wider mb-2">
                  {phone.brand}
                </p>
                <h1
                  className="text-2xl md:text-3xl font-bold text-[#0A0A0A]"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                  data-testid="product-title"
                >
                  {phone.name}
                </h1>
              </div>

              {/* Price */}
              <div className="flex items-center gap-4">
                {phone.old_price && (
                  <span className="price-old text-xl" data-testid="product-old-price">
                    {formatPrice(phone.old_price)} ₽
                  </span>
                )}
                <span className="price-new text-3xl" data-testid="product-price">
                  {formatPrice(phone.price)} ₽
                </span>
              </div>

              {/* Stock status */}
              <div className="flex items-center gap-2">
                {phone.in_stock ? (
                  <>
                    <div className="w-3 h-3 bg-[#10B981] rounded-full" />
                    <span className="text-[#10B981] font-medium">В наличии</span>
                  </>
                ) : (
                  <>
                    <div className="w-3 h-3 bg-[#EF4444] rounded-full" />
                    <span className="text-[#EF4444] font-medium">Нет в наличии</span>
                  </>
                )}
              </div>

              {/* Description */}
              <p className="text-[#525252] leading-relaxed" data-testid="product-description">
                {phone.description}
              </p>

              {/* Quantity & Add to cart */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex items-center border border-gray-200 rounded-lg">
                  <button
                    className="px-4 py-3 hover:bg-gray-50 transition-colors"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    data-testid="decrease-qty"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-6 py-3 font-semibold text-lg" data-testid="quantity">
                    {quantity}
                  </span>
                  <button
                    className="px-4 py-3 hover:bg-gray-50 transition-colors"
                    onClick={() => setQuantity(quantity + 1)}
                    data-testid="increase-qty"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
                <Button
                  size="lg"
                  disabled={!phone.in_stock}
                  onClick={handleAddToCart}
                  className="flex-1 h-12 bg-[#002FA7] hover:bg-[#002585] text-white font-semibold btn-active"
                  data-testid="add-to-cart-btn"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Добавить в корзину
                </Button>
              </div>

              {/* Features */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
                <div className="flex items-center gap-3">
                  <Truck className="w-5 h-5 text-[#002FA7]" />
                  <span className="text-sm text-[#525252]">Доставка за 1 день</span>
                </div>
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-[#002FA7]" />
                  <span className="text-sm text-[#525252]">Гарантия 12 мес</span>
                </div>
                <div className="flex items-center gap-3">
                  <RefreshCcw className="w-5 h-5 text-[#002FA7]" />
                  <span className="text-sm text-[#525252]">Обмен 14 дней</span>
                </div>
              </div>
            </div>
          </div>

          {/* Specs */}
          <div className="border-t border-gray-200 p-6 md:p-8" data-testid="specs-section">
            <h2
              className="text-xl font-bold text-[#0A0A0A] mb-6"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              Характеристики
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(phone.specs || {}).map(([key, value]) => (
                <div
                  key={key}
                  className="flex justify-between py-3 border-b border-gray-100"
                  data-testid={`spec-${key}`}
                >
                  <span className="text-[#525252] capitalize">
                    {key === 'display' && 'Дисплей'}
                    {key === 'chip' && 'Процессор'}
                    {key === 'camera' && 'Камера'}
                    {key === 'battery' && 'Батарея'}
                    {key === 'storage' && 'Память'}
                    {!['display', 'chip', 'camera', 'battery', 'storage'].includes(key) && key}
                  </span>
                  <span className="font-medium text-[#0A0A0A]">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
