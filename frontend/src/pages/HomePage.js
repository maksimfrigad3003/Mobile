import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Wrench, Shield, Truck, Clock, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { ProductCard } from '../components/ProductCard';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const HomePage = () => {
  const [featuredPhones, setFeaturedPhones] = useState([]);
  const [repairServices, setRepairServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [phonesRes, servicesRes] = await Promise.all([
          axios.get(`${API}/phones?featured=true`),
          axios.get(`${API}/repair-services`)
        ]);
        setFeaturedPhones(phonesRes.data.slice(0, 4));
        setRepairServices(servicesRes.data.slice(0, 4));
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const features = [
    {
      icon: Shield,
      title: 'Гарантия качества',
      description: 'До 12 месяцев гарантии на все товары и услуги'
    },
    {
      icon: Truck,
      title: 'Быстрая доставка',
      description: 'Доставка по городу в день заказа'
    },
    {
      icon: Clock,
      title: 'Срочный ремонт',
      description: 'Большинство ремонтов за 1-2 часа'
    },
    {
      icon: Wrench,
      title: 'Опытные мастера',
      description: 'Более 10 лет опыта в ремонте'
    }
  ];

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="hero-gradient relative overflow-hidden" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-in">
              <span className="inline-block px-4 py-2 bg-[#002FA7]/10 text-[#002FA7] rounded-full text-sm font-medium">
                Продажа и ремонт смартфонов
              </span>
              <h1
                className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-[#0A0A0A] leading-tight"
                style={{ fontFamily: 'Manrope, sans-serif' }}
                data-testid="hero-title"
              >
                Качественные телефоны и <span className="text-[#002FA7]">быстрый ремонт</span>
              </h1>
              <p className="text-base lg:text-lg text-[#525252] max-w-xl">
                Большой выбор смартфонов от ведущих брендов. Профессиональный ремонт любой сложности с гарантией.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link to="/catalog">
                  <Button
                    size="lg"
                    className="h-12 px-8 bg-[#002FA7] hover:bg-[#002585] text-white font-semibold btn-active"
                    data-testid="catalog-btn"
                  >
                    Каталог телефонов
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </Link>
                <Link to="/repair">
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 px-8 border-2 border-[#0A0A0A] text-[#0A0A0A] font-semibold hover:bg-[#0A0A0A] hover:text-white btn-active"
                    data-testid="repair-btn"
                  >
                    Услуги ремонта
                  </Button>
                </Link>
              </div>
            </div>
            <div className="lg:col-span-5 animate-fade-in-delay-2">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1758186334264-d1ab8a079aa2?w=600&q=80"
                  alt="Smartphones"
                  className="rounded-2xl shadow-2xl w-full"
                />
                <div className="absolute -bottom-4 -left-4 bg-white rounded-xl p-4 shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#10B981] rounded-full flex items-center justify-center">
                      <Shield className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-[#0A0A0A]" style={{ fontFamily: 'Manrope, sans-serif' }}>1000+</p>
                      <p className="text-sm text-[#525252]">Довольных клиентов</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-12 md:py-16 bg-[#F8F9FA]" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="flex items-start gap-4 p-6 bg-white rounded-xl border border-gray-100"
                data-testid={`feature-${index}`}
              >
                <div className="w-12 h-12 bg-[#002FA7]/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <feature.icon className="w-6 h-6 text-[#002FA7]" />
                </div>
                <div>
                  <h3 className="font-semibold text-[#0A0A0A] mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
                    {feature.title}
                  </h3>
                  <p className="text-sm text-[#525252]">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 md:py-20" data-testid="featured-products">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2
                className="text-2xl md:text-3xl font-bold text-[#0A0A0A]"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Популярные модели
              </h2>
              <p className="text-[#525252] mt-2">Самые востребованные смартфоны</p>
            </div>
            <Link
              to="/catalog"
              className="hidden md:flex items-center gap-2 text-[#002FA7] font-medium hover:underline"
              data-testid="view-all-phones"
            >
              Все телефоны
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-gray-100 rounded-lg h-96 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredPhones.map(phone => (
                <ProductCard key={phone.id} phone={phone} />
              ))}
            </div>
          )}

          <div className="mt-8 text-center md:hidden">
            <Link to="/catalog">
              <Button variant="outline" className="px-8" data-testid="view-all-phones-mobile">
                Все телефоны
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Repair Services Preview */}
      <section className="py-16 md:py-20 bg-[#0A0A0A] text-white" data-testid="repair-services-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2
                className="text-2xl md:text-3xl font-bold"
                style={{ fontFamily: 'Manrope, sans-serif' }}
              >
                Услуги ремонта
              </h2>
              <p className="text-[#A3A3A3] mt-2">Профессиональный ремонт любой сложности</p>
            </div>
            <Link
              to="/repair"
              className="hidden md:flex items-center gap-2 text-[#FF5722] font-medium hover:underline"
              data-testid="view-all-services"
            >
              Все услуги
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-gray-800 rounded-lg h-48 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {repairServices.map(service => (
                <div
                  key={service.id}
                  className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition-colors"
                  data-testid={`service-card-${service.id}`}
                >
                  <div className="service-icon mb-4">
                    <Wrench className="w-6 h-6" />
                  </div>
                  <h3
                    className="font-semibold text-white text-lg mb-2"
                    style={{ fontFamily: 'Manrope, sans-serif' }}
                  >
                    {service.name}
                  </h3>
                  <p className="text-[#A3A3A3] text-sm mb-4 line-clamp-2">
                    {service.description}
                  </p>
                  <p className="text-[#FF5722] font-semibold">
                    от {new Intl.NumberFormat('ru-RU').format(service.price_from)} ₽
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 text-center">
            <Link to="/repair">
              <Button
                size="lg"
                className="h-12 px-8 bg-[#FF5722] hover:bg-[#E64A19] text-white font-semibold btn-active"
                data-testid="repair-request-btn"
              >
                Оставить заявку на ремонт
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-20" data-testid="cta-section">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="bg-[#002FA7] rounded-2xl p-8 md:p-12 text-center text-white">
            <h2
              className="text-2xl md:text-3xl font-bold mb-4"
              style={{ fontFamily: 'Manrope, sans-serif' }}
            >
              Нужна консультация?
            </h2>
            <p className="text-white/80 mb-6 max-w-xl mx-auto">
              Наши специалисты помогут выбрать смартфон или проконсультируют по вопросам ремонта
            </p>
            <a href="tel:+78001234567">
              <Button
                size="lg"
                className="h-12 px-8 bg-white text-[#002FA7] hover:bg-gray-100 font-semibold btn-active"
                data-testid="call-btn"
              >
                8 (800) 123-45-67
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
