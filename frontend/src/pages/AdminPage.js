import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Smartphone, 
  Wrench, 
  ShoppingBag, 
  FileText, 
  LogOut,
  Plus,
  Edit,
  Trash2,
  Eye,
  ChevronRight,
  X
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const AdminPage = () => {
  const navigate = useNavigate();
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(false);
  
  // Data states
  const [stats, setStats] = useState(null);
  const [phones, setPhones] = useState([]);
  const [services, setServices] = useState([]);
  const [orders, setOrders] = useState([]);
  const [repairRequests, setRepairRequests] = useState([]);
  
  // Modal states
  const [showPhoneModal, setShowPhoneModal] = useState(false);
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [editingPhone, setEditingPhone] = useState(null);
  const [editingService, setEditingService] = useState(null);

  const handleLogin = async () => {
    try {
      await axios.post(`${API}/admin/verify?password=${password}`);
      setAdminPassword(password);
      setAuthenticated(true);
      toast.success('Вход выполнен');
    } catch (error) {
      toast.error('Неверный пароль');
    }
  };

  const handleLogout = () => {
    setAuthenticated(false);
    setAdminPassword('');
    setPassword('');
  };

  // Fetch data based on active tab
  useEffect(() => {
    if (!authenticated) return;
    
    const fetchData = async () => {
      setLoading(true);
      try {
        switch (activeTab) {
          case 'dashboard':
            const statsRes = await axios.get(`${API}/stats?admin_password=${adminPassword}`);
            setStats(statsRes.data);
            break;
          case 'phones':
            const phonesRes = await axios.get(`${API}/phones`);
            setPhones(phonesRes.data);
            break;
          case 'services':
            const servicesRes = await axios.get(`${API}/repair-services`);
            setServices(servicesRes.data);
            break;
          case 'orders':
            const ordersRes = await axios.get(`${API}/orders?admin_password=${adminPassword}`);
            setOrders(ordersRes.data);
            break;
          case 'repairs':
            const repairsRes = await axios.get(`${API}/repair-requests?admin_password=${adminPassword}`);
            setRepairRequests(repairsRes.data);
            break;
          default:
            break;
        }
      } catch (error) {
        console.error('Error fetching data:', error);
        toast.error('Ошибка загрузки данных');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [activeTab, authenticated, adminPassword]);

  // Seed data
  const handleSeedData = async () => {
    try {
      await axios.post(`${API}/seed?admin_password=${adminPassword}`);
      toast.success('Тестовые данные добавлены');
      setActiveTab('phones');
    } catch (error) {
      toast.error('Ошибка при добавлении данных');
    }
  };

  // Phone CRUD
  const handleSavePhone = async (phoneData) => {
    try {
      if (editingPhone) {
        await axios.put(`${API}/phones/${editingPhone.id}?admin_password=${adminPassword}`, phoneData);
        toast.success('Телефон обновлен');
      } else {
        await axios.post(`${API}/phones?admin_password=${adminPassword}`, phoneData);
        toast.success('Телефон добавлен');
      }
      setShowPhoneModal(false);
      setEditingPhone(null);
      // Refresh
      const res = await axios.get(`${API}/phones`);
      setPhones(res.data);
    } catch (error) {
      toast.error('Ошибка сохранения');
    }
  };

  const handleDeletePhone = async (phoneId) => {
    if (!window.confirm('Удалить этот телефон?')) return;
    try {
      await axios.delete(`${API}/phones/${phoneId}?admin_password=${adminPassword}`);
      toast.success('Телефон удален');
      setPhones(phones.filter(p => p.id !== phoneId));
    } catch (error) {
      toast.error('Ошибка удаления');
    }
  };

  // Service CRUD
  const handleSaveService = async (serviceData) => {
    try {
      if (editingService) {
        await axios.put(`${API}/repair-services/${editingService.id}?admin_password=${adminPassword}`, serviceData);
        toast.success('Услуга обновлена');
      } else {
        await axios.post(`${API}/repair-services?admin_password=${adminPassword}`, serviceData);
        toast.success('Услуга добавлена');
      }
      setShowServiceModal(false);
      setEditingService(null);
      const res = await axios.get(`${API}/repair-services`);
      setServices(res.data);
    } catch (error) {
      toast.error('Ошибка сохранения');
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Удалить эту услугу?')) return;
    try {
      await axios.delete(`${API}/repair-services/${serviceId}?admin_password=${adminPassword}`);
      toast.success('Услуга удалена');
      setServices(services.filter(s => s.id !== serviceId));
    } catch (error) {
      toast.error('Ошибка удаления');
    }
  };

  // Order status update
  const handleUpdateOrderStatus = async (orderId, status) => {
    try {
      await axios.put(`${API}/orders/${orderId}/status?admin_password=${adminPassword}`, { status });
      toast.success('Статус обновлен');
      const res = await axios.get(`${API}/orders?admin_password=${adminPassword}`);
      setOrders(res.data);
    } catch (error) {
      toast.error('Ошибка обновления');
    }
  };

  // Repair request status update
  const handleUpdateRepairStatus = async (requestId, status) => {
    try {
      await axios.put(`${API}/repair-requests/${requestId}?admin_password=${adminPassword}`, { status });
      toast.success('Статус обновлен');
      const res = await axios.get(`${API}/repair-requests?admin_password=${adminPassword}`);
      setRepairRequests(res.data);
    } catch (error) {
      toast.error('Ошибка обновления');
    }
  };

  const formatPrice = (price) => new Intl.NumberFormat('ru-RU').format(price);
  const formatDate = (date) => new Date(date).toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'status-pending',
      processing: 'status-processing',
      completed: 'status-completed',
      cancelled: 'status-cancelled'
    };
    const labels = {
      pending: 'Ожидает',
      processing: 'В работе',
      completed: 'Выполнен',
      cancelled: 'Отменен'
    };
    return (
      <span className={`px-2 py-1 rounded-md text-xs font-medium ${styles[status] || ''}`}>
        {labels[status] || status}
      </span>
    );
  };

  // Login screen
  if (!authenticated) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-6" data-testid="admin-login">
        <div className="bg-white rounded-xl border border-gray-200 p-8 w-full max-w-md">
          <h1
            className="text-2xl font-bold text-[#0A0A0A] mb-6 text-center"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            Админ-панель
          </h1>
          <div className="space-y-4">
            <div>
              <Label htmlFor="password">Пароль</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                className="mt-1.5 h-12"
                placeholder="Введите пароль"
                data-testid="admin-password-input"
              />
            </div>
            <Button
              onClick={handleLogin}
              className="w-full h-12 bg-[#002FA7] hover:bg-[#002585]"
              data-testid="admin-login-btn"
            >
              Войти
            </Button>
            <p className="text-xs text-center text-[#A3A3A3]">
              Пароль по умолчанию: admin123
            </p>
          </div>
        </div>
      </div>
    );
  }

  const sidebarItems = [
    { id: 'dashboard', label: 'Обзор', icon: LayoutDashboard },
    { id: 'phones', label: 'Телефоны', icon: Smartphone },
    { id: 'services', label: 'Услуги', icon: Wrench },
    { id: 'orders', label: 'Заказы', icon: ShoppingBag },
    { id: 'repairs', label: 'Заявки на ремонт', icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex" data-testid="admin-dashboard">
      {/* Sidebar */}
      <aside className="admin-sidebar hidden md:block" data-testid="admin-sidebar">
        <div className="p-6">
          <h1
            className="text-xl font-bold text-white"
            style={{ fontFamily: 'Manrope, sans-serif' }}
          >
            PhoneMart
          </h1>
          <p className="text-[#A3A3A3] text-sm mt-1">Админ-панель</p>
        </div>
        <nav className="mt-4">
          {sidebarItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`admin-sidebar-item w-full flex items-center gap-3 ${
                activeTab === item.id ? 'active' : ''
              }`}
              data-testid={`sidebar-${item.id}`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <button
            onClick={handleLogout}
            className="admin-sidebar-item w-full flex items-center gap-3 text-[#EF4444]"
            data-testid="logout-btn"
          >
            <LogOut className="w-5 h-5" />
            Выйти
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-[#0A0A0A] text-white p-4 z-50">
        <div className="flex items-center justify-between">
          <h1 className="font-bold">PhoneMart Admin</h1>
          <Select value={activeTab} onValueChange={setActiveTab}>
            <SelectTrigger className="w-40 bg-white/10 border-white/20 text-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {sidebarItems.map(item => (
                <SelectItem key={item.id} value={item.id}>{item.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Main content */}
      <main className="flex-1 p-6 md:p-8 md:ml-0 mt-16 md:mt-0">
        {/* Dashboard */}
        {activeTab === 'dashboard' && (
          <div data-testid="dashboard-content">
            <h2 className="text-2xl font-bold text-[#0A0A0A] mb-6" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Обзор
            </h2>
            {stats ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <p className="text-[#525252] text-sm mb-1">Телефонов</p>
                  <p className="text-3xl font-bold text-[#0A0A0A]" data-testid="stats-phones">{stats.phones_count}</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <p className="text-[#525252] text-sm mb-1">Заказов</p>
                  <p className="text-3xl font-bold text-[#0A0A0A]" data-testid="stats-orders">{stats.orders_count}</p>
                  <p className="text-xs text-[#FF5722]">{stats.pending_orders} ожидают</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <p className="text-[#525252] text-sm mb-1">Заявок на ремонт</p>
                  <p className="text-3xl font-bold text-[#0A0A0A]" data-testid="stats-repairs">{stats.repair_requests_count}</p>
                  <p className="text-xs text-[#FF5722]">{stats.pending_repairs} ожидают</p>
                </div>
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <p className="text-[#525252] text-sm mb-1">Выручка</p>
                  <p className="text-3xl font-bold text-[#10B981]" data-testid="stats-revenue">{formatPrice(stats.total_revenue)} ₽</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {[1,2,3,4].map(i => (
                  <div key={i} className="bg-white rounded-xl border border-gray-200 p-6 h-24 animate-pulse" />
                ))}
              </div>
            )}
            
            <Button onClick={handleSeedData} variant="outline" data-testid="seed-data-btn">
              Добавить тестовые данные
            </Button>
          </div>
        )}

        {/* Phones */}
        {activeTab === 'phones' && (
          <div data-testid="phones-content">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-[#0A0A0A]" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Телефоны
              </h2>
              <Button
                onClick={() => { setEditingPhone(null); setShowPhoneModal(true); }}
                className="bg-[#002FA7] hover:bg-[#002585]"
                data-testid="add-phone-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                Добавить
              </Button>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full admin-table">
                <thead>
                  <tr>
                    <th>Товар</th>
                    <th>Бренд</th>
                    <th>Цена</th>
                    <th>Статус</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {phones.map(phone => (
                    <tr key={phone.id} data-testid={`phone-row-${phone.id}`}>
                      <td>
                        <div className="flex items-center gap-3">
                          <img src={phone.image_url} alt="" className="w-10 h-10 rounded object-cover" />
                          <span className="font-medium">{phone.name}</span>
                        </div>
                      </td>
                      <td>{phone.brand}</td>
                      <td>{formatPrice(phone.price)} ₽</td>
                      <td>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${phone.in_stock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {phone.in_stock ? 'В наличии' : 'Нет'}
                        </span>
                      </td>
                      <td>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => { setEditingPhone(phone); setShowPhoneModal(true); }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-500"
                            onClick={() => handleDeletePhone(phone.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Services */}
        {activeTab === 'services' && (
          <div data-testid="services-content">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-[#0A0A0A]" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Услуги ремонта
              </h2>
              <Button
                onClick={() => { setEditingService(null); setShowServiceModal(true); }}
                className="bg-[#002FA7] hover:bg-[#002585]"
                data-testid="add-service-btn"
              >
                <Plus className="w-4 h-4 mr-2" />
                Добавить
              </Button>
            </div>
            
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full admin-table">
                <thead>
                  <tr>
                    <th>Услуга</th>
                    <th>Цена от</th>
                    <th>Цена до</th>
                    <th>Срок</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map(service => (
                    <tr key={service.id} data-testid={`service-row-${service.id}`}>
                      <td className="font-medium">{service.name}</td>
                      <td>{formatPrice(service.price_from)} ₽</td>
                      <td>{formatPrice(service.price_to)} ₽</td>
                      <td>{service.duration}</td>
                      <td>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => { setEditingService(service); setShowServiceModal(true); }}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-500"
                            onClick={() => handleDeleteService(service.id)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Orders */}
        {activeTab === 'orders' && (
          <div data-testid="orders-content">
            <h2 className="text-2xl font-bold text-[#0A0A0A] mb-6" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Заказы
            </h2>
            
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Клиент</th>
                    <th>Сумма</th>
                    <th>Статус</th>
                    <th>Дата</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(order => (
                    <tr key={order.id} data-testid={`order-row-${order.id}`}>
                      <td className="font-mono text-sm">{order.id.slice(0, 8)}</td>
                      <td>
                        <div>
                          <p className="font-medium">{order.customer_name}</p>
                          <p className="text-xs text-[#A3A3A3]">{order.customer_phone}</p>
                        </div>
                      </td>
                      <td className="font-semibold">{formatPrice(order.total)} ₽</td>
                      <td>{getStatusBadge(order.status)}</td>
                      <td className="text-sm">{formatDate(order.created_at)}</td>
                      <td>
                        <Select
                          value={order.status}
                          onValueChange={(value) => handleUpdateOrderStatus(order.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Ожидает</SelectItem>
                            <SelectItem value="processing">В работе</SelectItem>
                            <SelectItem value="completed">Выполнен</SelectItem>
                            <SelectItem value="cancelled">Отменен</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Repair Requests */}
        {activeTab === 'repairs' && (
          <div data-testid="repairs-content">
            <h2 className="text-2xl font-bold text-[#0A0A0A] mb-6" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Заявки на ремонт
            </h2>
            
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <table className="w-full admin-table">
                <thead>
                  <tr>
                    <th>Клиент</th>
                    <th>Устройство</th>
                    <th>Услуга</th>
                    <th>Статус</th>
                    <th>Дата</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {repairRequests.map(request => (
                    <tr key={request.id} data-testid={`repair-row-${request.id}`}>
                      <td>
                        <div>
                          <p className="font-medium">{request.customer_name}</p>
                          <p className="text-xs text-[#A3A3A3]">{request.customer_phone}</p>
                        </div>
                      </td>
                      <td>
                        <div>
                          <p>{request.device_brand}</p>
                          <p className="text-xs text-[#A3A3A3]">{request.device_model}</p>
                        </div>
                      </td>
                      <td>{request.service_type}</td>
                      <td>{getStatusBadge(request.status)}</td>
                      <td className="text-sm">{formatDate(request.created_at)}</td>
                      <td>
                        <Select
                          value={request.status}
                          onValueChange={(value) => handleUpdateRepairStatus(request.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Ожидает</SelectItem>
                            <SelectItem value="processing">В работе</SelectItem>
                            <SelectItem value="completed">Выполнен</SelectItem>
                            <SelectItem value="cancelled">Отменен</SelectItem>
                          </SelectContent>
                        </Select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Phone Modal */}
      <PhoneModal
        open={showPhoneModal}
        onClose={() => { setShowPhoneModal(false); setEditingPhone(null); }}
        onSave={handleSavePhone}
        phone={editingPhone}
      />

      {/* Service Modal */}
      <ServiceModal
        open={showServiceModal}
        onClose={() => { setShowServiceModal(false); setEditingService(null); }}
        onSave={handleSaveService}
        service={editingService}
      />
    </div>
  );
};

// Phone Modal Component
const PhoneModal = ({ open, onClose, onSave, phone }) => {
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    price: '',
    old_price: '',
    description: '',
    image_url: '',
    in_stock: true,
    is_featured: false,
    specs: { display: '', chip: '', camera: '', battery: '', storage: '' }
  });

  useEffect(() => {
    if (phone) {
      setFormData({
        name: phone.name,
        brand: phone.brand,
        price: phone.price,
        old_price: phone.old_price || '',
        description: phone.description,
        image_url: phone.image_url,
        in_stock: phone.in_stock,
        is_featured: phone.is_featured,
        specs: phone.specs || { display: '', chip: '', camera: '', battery: '', storage: '' }
      });
    } else {
      setFormData({
        name: '',
        brand: '',
        price: '',
        old_price: '',
        description: '',
        image_url: '',
        in_stock: true,
        is_featured: false,
        specs: { display: '', chip: '', camera: '', battery: '', storage: '' }
      });
    }
  }, [phone]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      price: parseFloat(formData.price),
      old_price: formData.old_price ? parseFloat(formData.old_price) : null
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{phone ? 'Редактировать телефон' : 'Добавить телефон'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Название</Label>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Бренд</Label>
              <Input
                value={formData.brand}
                onChange={(e) => setFormData({...formData, brand: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Цена</Label>
              <Input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({...formData, price: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Старая цена</Label>
              <Input
                type="number"
                value={formData.old_price}
                onChange={(e) => setFormData({...formData, old_price: e.target.value})}
              />
            </div>
          </div>
          <div>
            <Label>Описание</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
            />
          </div>
          <div>
            <Label>URL изображения</Label>
            <Input
              value={formData.image_url}
              onChange={(e) => setFormData({...formData, image_url: e.target.value})}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Дисплей</Label>
              <Input
                value={formData.specs.display}
                onChange={(e) => setFormData({...formData, specs: {...formData.specs, display: e.target.value}})}
              />
            </div>
            <div>
              <Label>Процессор</Label>
              <Input
                value={formData.specs.chip}
                onChange={(e) => setFormData({...formData, specs: {...formData.specs, chip: e.target.value}})}
              />
            </div>
            <div>
              <Label>Камера</Label>
              <Input
                value={formData.specs.camera}
                onChange={(e) => setFormData({...formData, specs: {...formData.specs, camera: e.target.value}})}
              />
            </div>
            <div>
              <Label>Батарея</Label>
              <Input
                value={formData.specs.battery}
                onChange={(e) => setFormData({...formData, specs: {...formData.specs, battery: e.target.value}})}
              />
            </div>
            <div>
              <Label>Память</Label>
              <Input
                value={formData.specs.storage}
                onChange={(e) => setFormData({...formData, specs: {...formData.specs, storage: e.target.value}})}
              />
            </div>
          </div>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.in_stock}
                onChange={(e) => setFormData({...formData, in_stock: e.target.checked})}
              />
              В наличии
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData({...formData, is_featured: e.target.checked})}
              />
              Рекомендуемый
            </label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Отмена</Button>
            <Button type="submit" className="bg-[#002FA7] hover:bg-[#002585]">Сохранить</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

// Service Modal Component
const ServiceModal = ({ open, onClose, onSave, service }) => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price_from: '',
    price_to: '',
    duration: '',
    icon: 'Smartphone'
  });

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name,
        description: service.description,
        price_from: service.price_from,
        price_to: service.price_to,
        duration: service.duration,
        icon: service.icon
      });
    } else {
      setFormData({
        name: '',
        description: '',
        price_from: '',
        price_to: '',
        duration: '',
        icon: 'Smartphone'
      });
    }
  }, [service]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...formData,
      price_from: parseFloat(formData.price_from),
      price_to: parseFloat(formData.price_to)
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{service ? 'Редактировать услугу' : 'Добавить услугу'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label>Название</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div>
            <Label>Описание</Label>
            <Textarea
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Цена от</Label>
              <Input
                type="number"
                value={formData.price_from}
                onChange={(e) => setFormData({...formData, price_from: e.target.value})}
                required
              />
            </div>
            <div>
              <Label>Цена до</Label>
              <Input
                type="number"
                value={formData.price_to}
                onChange={(e) => setFormData({...formData, price_to: e.target.value})}
                required
              />
            </div>
          </div>
          <div>
            <Label>Срок выполнения</Label>
            <Input
              value={formData.duration}
              onChange={(e) => setFormData({...formData, duration: e.target.value})}
              required
              placeholder="1-2 часа"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Отмена</Button>
            <Button type="submit" className="bg-[#002FA7] hover:bg-[#002585]">Сохранить</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
