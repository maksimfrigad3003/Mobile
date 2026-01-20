import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Trash2, Minus, Plus, ArrowRight, ChevronLeft } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useCart } from '../contexts/CartContext';

export const CartPage = () => {
  const { items, removeItem, updateQuantity, total, clearCart } = useCart();
  const navigate = useNavigate();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] py-8" data-testid="cart-page-empty">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingCart className="w-10 h-10 text-[#A3A3A3]" />
            </div>
            <h2
              className="text-2xl font-bold text-[#0A0A0A] mb-4"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              Корзина пуста
            </h2>
            <p className="text-[#525252] mb-6">
              Добавьте товары из каталога, чтобы оформить заказ
            </p>
            <Link to="/catalog">
              <Button className="bg-[#002FA7] hover:bg-[#002585]" data-testid="go-to-catalog-btn">
                Перейти в каталог
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]" data-testid="cart-page">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-4">
          <Link
            to="/catalog"
            className="inline-flex items-center text-[#525252] hover:text-[#002FA7] transition-colors"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Продолжить покупки
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <h1
          className="text-3xl font-bold text-[#0A0A0A] mb-8"
          style={{ fontFamily: 'Manrope, sans-serif' }}
          data-testid="cart-title"
        >
          Корзина
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div
                key={item.phone.id}
                className="bg-white border border-gray-200 rounded-xl p-4 md:p-6"
                data-testid={`cart-item-${item.phone.id}`}
              >
                <div className="flex gap-4">
                  {/* Image */}
                  <Link to={`/catalog/${item.phone.id}`} className="flex-shrink-0">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-lg overflow-hidden bg-gray-50">
                      <img
                        src={item.phone.image_url}
                        alt={item.phone.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </Link>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-[#A3A3A3] uppercase tracking-wider mb-1">
                      {item.phone.brand}
                    </p>
                    <Link to={`/catalog/${item.phone.id}`}>
                      <h3
                        className="font-semibold text-[#0A0A0A] text-base md:text-lg hover:text-[#002FA7] transition-colors truncate"
                        style={{ fontFamily: 'Manrope, sans-serif' }}
                      >
                        {item.phone.name}
                      </h3>
                    </Link>
                    <p className="text-[#002FA7] font-bold text-lg mt-2">
                      {formatPrice(item.phone.price)} ₽
                    </p>

                    {/* Mobile quantity */}
                    <div className="flex items-center justify-between mt-4 md:hidden">
                      <div className="flex items-center border border-gray-200 rounded-lg">
                        <button
                          className="px-3 py-2 hover:bg-gray-50"
                          onClick={() => updateQuantity(item.phone.id, item.quantity - 1)}
                          data-testid={`decrease-qty-${item.phone.id}`}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-4 py-2 font-semibold">{item.quantity}</span>
                        <button
                          className="px-3 py-2 hover:bg-gray-50"
                          onClick={() => updateQuantity(item.phone.id, item.quantity + 1)}
                          data-testid={`increase-qty-${item.phone.id}`}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.phone.id)}
                        className="text-[#EF4444] hover:text-[#DC2626]"
                        data-testid={`remove-item-${item.phone.id}`}
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>

                  {/* Desktop quantity & remove */}
                  <div className="hidden md:flex items-center gap-6">
                    <div className="flex items-center border border-gray-200 rounded-lg">
                      <button
                        className="px-3 py-2 hover:bg-gray-50"
                        onClick={() => updateQuantity(item.phone.id, item.quantity - 1)}
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="px-4 py-2 font-semibold">{item.quantity}</span>
                      <button
                        className="px-3 py-2 hover:bg-gray-50"
                        onClick={() => updateQuantity(item.phone.id, item.quantity + 1)}
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-right min-w-[120px]">
                      <p className="font-bold text-[#0A0A0A] text-lg">
                        {formatPrice(item.phone.price * item.quantity)} ₽
                      </p>
                    </div>
                    <button
                      onClick={() => removeItem(item.phone.id)}
                      className="text-[#A3A3A3] hover:text-[#EF4444] transition-colors"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {/* Clear cart */}
            <Button
              variant="ghost"
              onClick={clearCart}
              className="text-[#EF4444] hover:text-[#DC2626] hover:bg-red-50"
              data-testid="clear-cart-btn"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Очистить корзину
            </Button>
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-xl p-6 sticky top-24" data-testid="cart-summary">
              <h2
                className="font-semibold text-lg text-[#0A0A0A] mb-6"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Итого
              </h2>

              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-[#525252]">
                    Товары ({items.reduce((sum, item) => sum + item.quantity, 0)} шт.)
                  </span>
                  <span className="font-medium">{formatPrice(total)} ₽</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#525252]">Доставка</span>
                  <span className="font-medium text-[#10B981]">Бесплатно</span>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 mb-6">
                <div className="flex justify-between">
                  <span className="font-semibold text-lg">К оплате</span>
                  <span className="font-bold text-xl text-[#002FA7]" data-testid="cart-total">
                    {formatPrice(total)} ₽
                  </span>
                </div>
              </div>

              <Button
                className="w-full h-12 bg-[#002FA7] hover:bg-[#002585] text-white font-semibold btn-active"
                onClick={() => navigate('/checkout')}
                data-testid="checkout-btn"
              >
                Оформить заказ
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
