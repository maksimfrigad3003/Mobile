import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { useCart } from '../contexts/CartContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CheckoutPage = () => {
  const { items, total, clearCart } = useCart();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [orderId, setOrderId] = useState('');
  
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_address: '',
    notes: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (items.length === 0) {
      toast.error('Корзина пуста');
      return;
    }

    setSubmitting(true);
    
    try {
      const orderData = {
        ...formData,
        items: items.map(item => ({
          phone_id: item.phone.id,
          phone_name: item.phone.name,
          quantity: item.quantity,
          price: item.phone.price
        })),
        total: total
      };

      const response = await axios.post(`${API}/orders`, orderData);
      setOrderId(response.data.id);
      setSubmitted(true);
      clearCart();
      toast.success('Заказ успешно оформлен!');
    } catch (error) {
      console.error('Error creating order:', error);
      toast.error('Ошибка при оформлении заказа');
    } finally {
      setSubmitting(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  if (items.length === 0 && !submitted) {
    navigate('/cart');
    return null;
  }

  if (submitted) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] py-8" data-testid="checkout-success">
        <div className="max-w-xl mx-auto px-6 md:px-12">
          <div className="bg-white rounded-xl border border-gray-200 p-8 md:p-12 text-center">
            <div className="w-20 h-20 bg-[#10B981]/10 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-[#10B981]" />
            </div>
            <h2
              className="text-2xl font-bold text-[#0A0A0A] mb-4"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              Заказ оформлен!
            </h2>
            <p className="text-[#525252] mb-2">
              Номер вашего заказа:
            </p>
            <p className="font-mono text-lg font-semibold text-[#002FA7] mb-6" data-testid="order-id">
              {orderId.slice(0, 8).toUpperCase()}
            </p>
            <p className="text-[#525252] mb-8">
              Мы свяжемся с вами в ближайшее время для подтверждения заказа.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/">
                <Button variant="outline" data-testid="go-home-btn">
                  На главную
                </Button>
              </Link>
              <Link to="/catalog">
                <Button className="bg-[#002FA7] hover:bg-[#002585]" data-testid="continue-shopping-btn">
                  Продолжить покупки
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]" data-testid="checkout-page">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-4">
          <Link
            to="/cart"
            className="inline-flex items-center text-[#525252] hover:text-[#002FA7] transition-colors"
            data-testid="back-to-cart"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Вернуться в корзину
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <h1
          className="text-3xl font-bold text-[#0A0A0A] mb-8"
          style={{ fontFamily: 'Manrope, sans-serif' }}
          data-testid="checkout-title"
        >
          Оформление заказа
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 md:p-8" data-testid="checkout-form">
              <h2
                className="font-semibold text-lg text-[#0A0A0A] mb-6"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Контактные данные
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <Label htmlFor="customer_name" className="text-sm font-medium text-[#0A0A0A]">
                    Ваше имя *
                  </Label>
                  <Input
                    id="customer_name"
                    name="customer_name"
                    value={formData.customer_name}
                    onChange={handleChange}
                    required
                    className="mt-1.5 h-12"
                    placeholder="Иван Иванов"
                    data-testid="customer-name-input"
                  />
                </div>
                <div>
                  <Label htmlFor="customer_phone" className="text-sm font-medium text-[#0A0A0A]">
                    Телефон *
                  </Label>
                  <Input
                    id="customer_phone"
                    name="customer_phone"
                    type="tel"
                    value={formData.customer_phone}
                    onChange={handleChange}
                    required
                    className="mt-1.5 h-12"
                    placeholder="+7 (999) 123-45-67"
                    data-testid="customer-phone-input"
                  />
                </div>
                <div className="md:col-span-2">
                  <Label htmlFor="customer_email" className="text-sm font-medium text-[#0A0A0A]">
                    Email *
                  </Label>
                  <Input
                    id="customer_email"
                    name="customer_email"
                    type="email"
                    value={formData.customer_email}
                    onChange={handleChange}
                    required
                    className="mt-1.5 h-12"
                    placeholder="example@email.com"
                    data-testid="customer-email-input"
                  />
                </div>
              </div>

              <h2
                className="font-semibold text-lg text-[#0A0A0A] mb-6"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Доставка
              </h2>

              <div className="space-y-6">
                <div>
                  <Label htmlFor="customer_address" className="text-sm font-medium text-[#0A0A0A]">
                    Адрес доставки *
                  </Label>
                  <Textarea
                    id="customer_address"
                    name="customer_address"
                    value={formData.customer_address}
                    onChange={handleChange}
                    required
                    className="mt-1.5 min-h-[100px]"
                    placeholder="Город, улица, дом, квартира"
                    data-testid="customer-address-input"
                  />
                </div>
                <div>
                  <Label htmlFor="notes" className="text-sm font-medium text-[#0A0A0A]">
                    Комментарий к заказу
                  </Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    className="mt-1.5 min-h-[80px]"
                    placeholder="Дополнительная информация..."
                    data-testid="notes-input"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-12 mt-8 bg-[#002FA7] hover:bg-[#002585] text-white font-semibold btn-active"
                data-testid="submit-order-btn"
              >
                {submitting ? 'Оформление...' : 'Подтвердить заказ'}
              </Button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white border border-gray-200 rounded-xl p-6 sticky top-24" data-testid="order-summary">
              <h2
                className="font-semibold text-lg text-[#0A0A0A] mb-6"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Ваш заказ
              </h2>

              <div className="space-y-4 mb-6">
                {items.map(item => (
                  <div key={item.phone.id} className="flex gap-3" data-testid={`order-item-${item.phone.id}`}>
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-50 flex-shrink-0">
                      <img
                        src={item.phone.image_url}
                        alt={item.phone.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#0A0A0A] truncate">
                        {item.phone.name}
                      </p>
                      <p className="text-xs text-[#A3A3A3]">
                        {item.quantity} шт. × {formatPrice(item.phone.price)} ₽
                      </p>
                      <p className="text-sm font-semibold text-[#002FA7]">
                        {formatPrice(item.phone.price * item.quantity)} ₽
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-[#525252]">Товары</span>
                  <span>{formatPrice(total)} ₽</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#525252]">Доставка</span>
                  <span className="text-[#10B981]">Бесплатно</span>
                </div>
                <div className="flex justify-between pt-3 border-t border-gray-200">
                  <span className="font-semibold">Итого</span>
                  <span className="font-bold text-xl text-[#002FA7]" data-testid="order-total">
                    {formatPrice(total)} ₽
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
