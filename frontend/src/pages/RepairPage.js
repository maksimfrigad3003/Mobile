import React, { useState, useEffect } from 'react';
import { Smartphone, Battery, Plug, Droplets, Camera, Volume2, Unlock, Search, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const iconMap = {
  Smartphone: Smartphone,
  Battery: Battery,
  Plug: Plug,
  Droplets: Droplets,
  Camera: Camera,
  Volume2: Volume2,
  Unlock: Unlock,
  Search: Search
};

export const RepairPage = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedService, setSelectedService] = useState('');
  
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    device_brand: '',
    device_model: '',
    problem_description: '',
    service_type: ''
  });

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axios.get(`${API}/repair-services`);
        setServices(response.data);
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleServiceSelect = (serviceName) => {
    setSelectedService(serviceName);
    setFormData(prev => ({ ...prev, service_type: serviceName }));
    // Scroll to form
    document.getElementById('repair-form')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await axios.post(`${API}/repair-requests`, formData);
      setSubmitted(true);
      toast.success('Заявка успешно отправлена!');
    } catch (error) {
      console.error('Error submitting repair request:', error);
      toast.error('Ошибка при отправке заявки');
    } finally {
      setSubmitting(false);
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]" data-testid="repair-page">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
          <div className="max-w-2xl">
            <h1
              className="text-3xl md:text-4xl font-bold text-[#0A0A0A] mb-4"
              style={{ fontFamily: 'Manrope, sans-serif' }}
              data-testid="repair-title"
            >
              Услуги ремонта
            </h1>
            <p className="text-[#525252] text-base md:text-lg">
              Профессиональный ремонт смартфонов любой сложности. Диагностика бесплатно, гарантия на все работы.
            </p>
          </div>
        </div>
      </div>

      {/* Services Grid */}
      <section className="py-12 md:py-16" data-testid="services-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h2
            className="text-2xl font-bold text-[#0A0A0A] mb-8"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            Виды ремонта
          </h2>
          
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                <div key={i} className="bg-white rounded-xl h-48 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {services.map(service => {
                const IconComponent = iconMap[service.icon] || Smartphone;
                return (
                  <div
                    key={service.id}
                    className={`bg-white border rounded-xl p-6 card-hover cursor-pointer transition-all ${
                      selectedService === service.name
                        ? 'border-[#002FA7] ring-2 ring-[#002FA7]/20'
                        : 'border-gray-200 hover:border-[#002FA7]'
                    }`}
                    onClick={() => handleServiceSelect(service.name)}
                    data-testid={`service-card-${service.id}`}
                  >
                    <div className="service-icon mb-4">
                      <IconComponent className="w-6 h-6" />
                    </div>
                    <h3
                      className="font-semibold text-[#0A0A0A] text-lg mb-2"
                      style={{ fontFamily: 'Manrope, sans-serif' }}
                    >
                      {service.name}
                    </h3>
                    <p className="text-[#525252] text-sm mb-4 line-clamp-2">
                      {service.description}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className="text-[#002FA7] font-semibold">
                        {service.price_from === 0 ? 'Бесплатно' : `от ${formatPrice(service.price_from)} ₽`}
                      </span>
                      <span className="text-xs text-[#A3A3A3]">{service.duration}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Repair Request Form */}
      <section id="repair-form" className="py-12 md:py-16 bg-white" data-testid="repair-form-section">
        <div className="max-w-3xl mx-auto px-6 md:px-12">
          {submitted ? (
            <div className="text-center py-12" data-testid="success-message">
              <div className="w-20 h-20 bg-[#10B981]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-[#10B981]" />
              </div>
              <h2
                className="text-2xl font-bold text-[#0A0A0A] mb-4"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Заявка отправлена!
              </h2>
              <p className="text-[#525252] mb-6">
                Мы свяжемся с вами в ближайшее время для уточнения деталей.
              </p>
              <Button
                onClick={() => {
                  setSubmitted(false);
                  setFormData({
                    customer_name: '',
                    customer_phone: '',
                    customer_email: '',
                    device_brand: '',
                    device_model: '',
                    problem_description: '',
                    service_type: ''
                  });
                  setSelectedService('');
                }}
                className="bg-[#002FA7] hover:bg-[#002585]"
                data-testid="new-request-btn"
              >
                Отправить еще заявку
              </Button>
            </div>
          ) : (
            <>
              <h2
                className="text-2xl font-bold text-[#0A0A0A] mb-2 text-center"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Оставить заявку на ремонт
              </h2>
              <p className="text-[#525252] text-center mb-8">
                Заполните форму и мы свяжемся с вами для уточнения деталей
              </p>

              <form onSubmit={handleSubmit} className="space-y-6" data-testid="repair-form">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name */}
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

                  {/* Phone */}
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

                  {/* Email */}
                  <div>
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

                  {/* Device Brand */}
                  <div>
                    <Label htmlFor="device_brand" className="text-sm font-medium text-[#0A0A0A]">
                      Бренд устройства *
                    </Label>
                    <Select
                      value={formData.device_brand}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, device_brand: value }))}
                    >
                      <SelectTrigger className="mt-1.5 h-12" data-testid="device-brand-select">
                        <SelectValue placeholder="Выберите бренд" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Apple">Apple</SelectItem>
                        <SelectItem value="Samsung">Samsung</SelectItem>
                        <SelectItem value="Xiaomi">Xiaomi</SelectItem>
                        <SelectItem value="Google">Google</SelectItem>
                        <SelectItem value="OnePlus">OnePlus</SelectItem>
                        <SelectItem value="Huawei">Huawei</SelectItem>
                        <SelectItem value="Other">Другой</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Device Model */}
                  <div>
                    <Label htmlFor="device_model" className="text-sm font-medium text-[#0A0A0A]">
                      Модель устройства *
                    </Label>
                    <Input
                      id="device_model"
                      name="device_model"
                      value={formData.device_model}
                      onChange={handleChange}
                      required
                      className="mt-1.5 h-12"
                      placeholder="iPhone 15 Pro"
                      data-testid="device-model-input"
                    />
                  </div>

                  {/* Service Type */}
                  <div>
                    <Label htmlFor="service_type" className="text-sm font-medium text-[#0A0A0A]">
                      Тип услуги *
                    </Label>
                    <Select
                      value={formData.service_type}
                      onValueChange={(value) => {
                        setFormData(prev => ({ ...prev, service_type: value }));
                        setSelectedService(value);
                      }}
                    >
                      <SelectTrigger className="mt-1.5 h-12" data-testid="service-type-select">
                        <SelectValue placeholder="Выберите услугу" />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map(service => (
                          <SelectItem key={service.id} value={service.name}>
                            {service.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Problem Description */}
                <div>
                  <Label htmlFor="problem_description" className="text-sm font-medium text-[#0A0A0A]">
                    Опишите проблему *
                  </Label>
                  <Textarea
                    id="problem_description"
                    name="problem_description"
                    value={formData.problem_description}
                    onChange={handleChange}
                    required
                    className="mt-1.5 min-h-[120px]"
                    placeholder="Опишите проблему с вашим устройством..."
                    data-testid="problem-description-input"
                  />
                </div>

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-12 bg-[#002FA7] hover:bg-[#002585] text-white font-semibold btn-active"
                  data-testid="submit-repair-btn"
                >
                  {submitting ? 'Отправка...' : 'Отправить заявку'}
                </Button>
              </form>
            </>
          )}
        </div>
      </section>

      {/* Info Section */}
      <section className="py-12 md:py-16" data-testid="info-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-[#002FA7]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="w-8 h-8 text-[#002FA7]" />
              </div>
              <h3
                className="font-semibold text-lg text-[#0A0A0A] mb-2"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Бесплатная диагностика
              </h3>
              <p className="text-[#525252] text-sm">
                Определим проблему и озвучим точную стоимость ремонта
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#002FA7]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Smartphone className="w-8 h-8 text-[#002FA7]" />
              </div>
              <h3
                className="font-semibold text-lg text-[#0A0A0A] mb-2"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Оригинальные запчасти
              </h3>
              <p className="text-[#525252] text-sm">
                Используем только качественные комплектующие
              </p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-[#002FA7]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-8 h-8 text-[#002FA7]" />
              </div>
              <h3
                className="font-semibold text-lg text-[#0A0A0A] mb-2"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Гарантия до 12 месяцев
              </h3>
              <p className="text-[#525252] text-sm">
                На все выполненные работы и установленные детали
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
