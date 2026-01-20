import React, { useState, useEffect } from 'react';
import { Filter, X, SlidersHorizontal } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Checkbox } from '../components/ui/checkbox';
import { Label } from '../components/ui/label';
import { ProductCard } from '../components/ProductCard';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const CatalogPage = () => {
  const [phones, setPhones] = useState([]);
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState({
    brand: '',
    minPrice: '',
    maxPrice: '',
    inStock: false,
    sortBy: 'default'
  });

  useEffect(() => {
    fetchBrands();
    fetchPhones();
  }, []);

  const fetchBrands = async () => {
    try {
      const response = await axios.get(`${API}/brands`);
      setBrands(response.data);
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };

  const fetchPhones = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filters.brand && filters.brand !== 'all') params.append('brand', filters.brand);
      if (filters.minPrice) params.append('min_price', filters.minPrice);
      if (filters.maxPrice) params.append('max_price', filters.maxPrice);
      if (filters.inStock) params.append('in_stock', 'true');
      
      const response = await axios.get(`${API}/phones?${params.toString()}`);
      let data = response.data;
      
      // Client-side sorting
      if (filters.sortBy === 'price-asc') {
        data.sort((a, b) => a.price - b.price);
      } else if (filters.sortBy === 'price-desc') {
        data.sort((a, b) => b.price - a.price);
      } else if (filters.sortBy === 'name') {
        data.sort((a, b) => a.name.localeCompare(b.name));
      }
      
      setPhones(data);
    } catch (error) {
      console.error('Error fetching phones:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPhones();
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]);

  const clearFilters = () => {
    setFilters({
      brand: '',
      minPrice: '',
      maxPrice: '',
      inStock: false,
      sortBy: 'default'
    });
  };

  const hasActiveFilters = filters.brand || filters.minPrice || filters.maxPrice || filters.inStock;

  return (
    <div className="min-h-screen bg-[#F8F9FA]" data-testid="catalog-page">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
          <h1
            className="text-3xl md:text-4xl font-bold text-[#0A0A0A]"
            style={{ fontFamily: 'Manrope, sans-serif' }}
            data-testid="catalog-title"
          >
            Каталог телефонов
          </h1>
          <p className="text-[#525252] mt-2">
            {phones.length} {phones.length === 1 ? 'товар' : phones.length < 5 ? 'товара' : 'товаров'}
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Mobile filter toggle */}
          <div className="lg:hidden">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setShowFilters(!showFilters)}
              data-testid="filter-toggle"
            >
              <SlidersHorizontal className="w-4 h-4 mr-2" />
              Фильтры
              {hasActiveFilters && (
                <span className="ml-2 w-5 h-5 bg-[#002FA7] text-white rounded-full text-xs flex items-center justify-center">
                  !
                </span>
              )}
            </Button>
          </div>

          {/* Filters sidebar */}
          <aside
            className={`lg:w-64 flex-shrink-0 ${showFilters ? 'block' : 'hidden lg:block'}`}
            data-testid="filters-sidebar"
          >
            <div className="bg-white rounded-xl border border-gray-200 p-6 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2
                  className="font-semibold text-lg text-[#0A0A0A]"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  Фильтры
                </h2>
                {hasActiveFilters && (
                  <button
                    onClick={clearFilters}
                    className="text-sm text-[#002FA7] hover:underline"
                    data-testid="clear-filters"
                  >
                    Сбросить
                  </button>
                )}
              </div>

              {/* Brand filter */}
              <div className="mb-6">
                <Label className="text-sm font-medium text-[#0A0A0A] mb-2 block">Бренд</Label>
                <Select
                  value={filters.brand}
                  onValueChange={(value) => setFilters({ ...filters, brand: value })}
                >
                  <SelectTrigger className="w-full" data-testid="brand-select">
                    <SelectValue placeholder="Все бренды" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Все бренды</SelectItem>
                    {brands.map(brand => (
                      <SelectItem key={brand} value={brand}>{brand}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price filter */}
              <div className="mb-6">
                <Label className="text-sm font-medium text-[#0A0A0A] mb-2 block">Цена, ₽</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="От"
                    value={filters.minPrice}
                    onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                    className="w-1/2"
                    data-testid="min-price-input"
                  />
                  <Input
                    type="number"
                    placeholder="До"
                    value={filters.maxPrice}
                    onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                    className="w-1/2"
                    data-testid="max-price-input"
                  />
                </div>
              </div>

              {/* In stock filter */}
              <div className="mb-6">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="inStock"
                    checked={filters.inStock}
                    onCheckedChange={(checked) => setFilters({ ...filters, inStock: checked })}
                    data-testid="in-stock-checkbox"
                  />
                  <Label
                    htmlFor="inStock"
                    className="text-sm font-medium leading-none cursor-pointer"
                  >
                    Только в наличии
                  </Label>
                </div>
              </div>

              {/* Sort */}
              <div>
                <Label className="text-sm font-medium text-[#0A0A0A] mb-2 block">Сортировка</Label>
                <Select
                  value={filters.sortBy}
                  onValueChange={(value) => setFilters({ ...filters, sortBy: value })}
                >
                  <SelectTrigger className="w-full" data-testid="sort-select">
                    <SelectValue placeholder="По умолчанию" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">По умолчанию</SelectItem>
                    <SelectItem value="price-asc">Сначала дешевые</SelectItem>
                    <SelectItem value="price-desc">Сначала дорогие</SelectItem>
                    <SelectItem value="name">По названию</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Mobile close button */}
              <Button
                variant="ghost"
                className="w-full mt-6 lg:hidden"
                onClick={() => setShowFilters(false)}
              >
                <X className="w-4 h-4 mr-2" />
                Закрыть
              </Button>
            </div>
          </aside>

          {/* Products grid */}
          <main className="flex-1">
            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="bg-white rounded-lg h-96 animate-pulse" />
                ))}
              </div>
            ) : phones.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-12 text-center" data-testid="no-results">
                <Filter className="w-12 h-12 text-[#A3A3A3] mx-auto mb-4" />
                <h3
                  className="font-semibold text-lg text-[#0A0A0A] mb-2"
                  style={{ fontFamily: 'Manrope, sans-serif' }}
                >
                  Ничего не найдено
                </h3>
                <p className="text-[#525252] mb-4">
                  Попробуйте изменить параметры фильтров
                </p>
                <Button variant="outline" onClick={clearFilters}>
                  Сбросить фильтры
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" data-testid="products-grid">
                {phones.map(phone => (
                  <ProductCard key={phone.id} phone={phone} />
                ))}
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
