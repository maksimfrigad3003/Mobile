from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Admin password (simple auth)
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'admin123')

# ==================== MODELS ====================

# Phone Models
class Phone(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    brand: str
    price: float
    old_price: Optional[float] = None
    description: str
    specs: dict
    image_url: str
    in_stock: bool = True
    is_featured: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PhoneCreate(BaseModel):
    name: str
    brand: str
    price: float
    old_price: Optional[float] = None
    description: str
    specs: dict
    image_url: str
    in_stock: bool = True
    is_featured: bool = False

class PhoneUpdate(BaseModel):
    name: Optional[str] = None
    brand: Optional[str] = None
    price: Optional[float] = None
    old_price: Optional[float] = None
    description: Optional[str] = None
    specs: Optional[dict] = None
    image_url: Optional[str] = None
    in_stock: Optional[bool] = None
    is_featured: Optional[bool] = None

# Repair Service Models
class RepairService(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    price_from: float
    price_to: float
    duration: str
    icon: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RepairServiceCreate(BaseModel):
    name: str
    description: str
    price_from: float
    price_to: float
    duration: str
    icon: str

class RepairServiceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price_from: Optional[float] = None
    price_to: Optional[float] = None
    duration: Optional[str] = None
    icon: Optional[str] = None

# Order Models
class OrderItem(BaseModel):
    phone_id: str
    phone_name: str
    quantity: int
    price: float

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: List[OrderItem]
    total: float
    status: str = "pending"
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class OrderCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    items: List[OrderItem]
    total: float
    notes: Optional[str] = None

class OrderStatusUpdate(BaseModel):
    status: str

# Repair Request Models
class RepairRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_name: str
    customer_phone: str
    customer_email: str
    device_brand: str
    device_model: str
    problem_description: str
    service_type: str
    status: str = "pending"
    admin_notes: Optional[str] = None
    estimated_cost: Optional[float] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RepairRequestCreate(BaseModel):
    customer_name: str
    customer_phone: str
    customer_email: str
    device_brand: str
    device_model: str
    problem_description: str
    service_type: str

class RepairRequestUpdate(BaseModel):
    status: Optional[str] = None
    admin_notes: Optional[str] = None
    estimated_cost: Optional[float] = None

# ==================== PHONE ROUTES ====================

@api_router.get("/phones", response_model=List[Phone])
async def get_phones(
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    in_stock: Optional[bool] = None,
    featured: Optional[bool] = None
):
    query = {}
    if brand:
        query["brand"] = brand
    if min_price is not None:
        query["price"] = {"$gte": min_price}
    if max_price is not None:
        if "price" in query:
            query["price"]["$lte"] = max_price
        else:
            query["price"] = {"$lte": max_price}
    if in_stock is not None:
        query["in_stock"] = in_stock
    if featured is not None:
        query["is_featured"] = featured
    
    phones = await db.phones.find(query, {"_id": 0}).to_list(1000)
    for phone in phones:
        if isinstance(phone.get('created_at'), str):
            phone['created_at'] = datetime.fromisoformat(phone['created_at'])
    return phones

@api_router.get("/phones/{phone_id}", response_model=Phone)
async def get_phone(phone_id: str):
    phone = await db.phones.find_one({"id": phone_id}, {"_id": 0})
    if not phone:
        raise HTTPException(status_code=404, detail="Phone not found")
    if isinstance(phone.get('created_at'), str):
        phone['created_at'] = datetime.fromisoformat(phone['created_at'])
    return phone

@api_router.post("/phones", response_model=Phone)
async def create_phone(phone_data: PhoneCreate, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    phone = Phone(**phone_data.model_dump())
    doc = phone.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.phones.insert_one(doc)
    return phone

@api_router.put("/phones/{phone_id}", response_model=Phone)
async def update_phone(phone_id: str, phone_data: PhoneUpdate, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    update_data = {k: v for k, v in phone_data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    result = await db.phones.update_one({"id": phone_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Phone not found")
    
    phone = await db.phones.find_one({"id": phone_id}, {"_id": 0})
    if isinstance(phone.get('created_at'), str):
        phone['created_at'] = datetime.fromisoformat(phone['created_at'])
    return phone

@api_router.delete("/phones/{phone_id}")
async def delete_phone(phone_id: str, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    result = await db.phones.delete_one({"id": phone_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Phone not found")
    return {"message": "Phone deleted successfully"}

@api_router.get("/brands")
async def get_brands():
    brands = await db.phones.distinct("brand")
    return brands

# ==================== REPAIR SERVICE ROUTES ====================

@api_router.get("/repair-services", response_model=List[RepairService])
async def get_repair_services():
    services = await db.repair_services.find({}, {"_id": 0}).to_list(1000)
    for service in services:
        if isinstance(service.get('created_at'), str):
            service['created_at'] = datetime.fromisoformat(service['created_at'])
    return services

@api_router.get("/repair-services/{service_id}", response_model=RepairService)
async def get_repair_service(service_id: str):
    service = await db.repair_services.find_one({"id": service_id}, {"_id": 0})
    if not service:
        raise HTTPException(status_code=404, detail="Service not found")
    if isinstance(service.get('created_at'), str):
        service['created_at'] = datetime.fromisoformat(service['created_at'])
    return service

@api_router.post("/repair-services", response_model=RepairService)
async def create_repair_service(service_data: RepairServiceCreate, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    service = RepairService(**service_data.model_dump())
    doc = service.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.repair_services.insert_one(doc)
    return service

@api_router.put("/repair-services/{service_id}", response_model=RepairService)
async def update_repair_service(service_id: str, service_data: RepairServiceUpdate, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    update_data = {k: v for k, v in service_data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    result = await db.repair_services.update_one({"id": service_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Service not found")
    
    service = await db.repair_services.find_one({"id": service_id}, {"_id": 0})
    if isinstance(service.get('created_at'), str):
        service['created_at'] = datetime.fromisoformat(service['created_at'])
    return service

@api_router.delete("/repair-services/{service_id}")
async def delete_repair_service(service_id: str, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    result = await db.repair_services.delete_one({"id": service_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Service not found")
    return {"message": "Service deleted successfully"}

# ==================== ORDER ROUTES ====================

@api_router.post("/orders", response_model=Order)
async def create_order(order_data: OrderCreate):
    order = Order(**order_data.model_dump())
    doc = order.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.orders.insert_one(doc)
    return order

@api_router.get("/orders", response_model=List[Order])
async def get_orders(admin_password: str = Query(...), status: Optional[str] = None):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    query = {}
    if status:
        query["status"] = status
    
    orders = await db.orders.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for order in orders:
        if isinstance(order.get('created_at'), str):
            order['created_at'] = datetime.fromisoformat(order['created_at'])
    return orders

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    if isinstance(order.get('created_at'), str):
        order['created_at'] = datetime.fromisoformat(order['created_at'])
    return order

@api_router.put("/orders/{order_id}/status", response_model=Order)
async def update_order_status(order_id: str, status_data: OrderStatusUpdate, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    result = await db.orders.update_one({"id": order_id}, {"$set": {"status": status_data.status}})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order = await db.orders.find_one({"id": order_id}, {"_id": 0})
    if isinstance(order.get('created_at'), str):
        order['created_at'] = datetime.fromisoformat(order['created_at'])
    return order

# ==================== REPAIR REQUEST ROUTES ====================

@api_router.post("/repair-requests", response_model=RepairRequest)
async def create_repair_request(request_data: RepairRequestCreate):
    repair_request = RepairRequest(**request_data.model_dump())
    doc = repair_request.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.repair_requests.insert_one(doc)
    return repair_request

@api_router.get("/repair-requests", response_model=List[RepairRequest])
async def get_repair_requests(admin_password: str = Query(...), status: Optional[str] = None):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    query = {}
    if status:
        query["status"] = status
    
    requests = await db.repair_requests.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for req in requests:
        if isinstance(req.get('created_at'), str):
            req['created_at'] = datetime.fromisoformat(req['created_at'])
    return requests

@api_router.get("/repair-requests/{request_id}", response_model=RepairRequest)
async def get_repair_request(request_id: str, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    request = await db.repair_requests.find_one({"id": request_id}, {"_id": 0})
    if not request:
        raise HTTPException(status_code=404, detail="Repair request not found")
    if isinstance(request.get('created_at'), str):
        request['created_at'] = datetime.fromisoformat(request['created_at'])
    return request

@api_router.put("/repair-requests/{request_id}", response_model=RepairRequest)
async def update_repair_request(request_id: str, request_data: RepairRequestUpdate, admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    update_data = {k: v for k, v in request_data.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    result = await db.repair_requests.update_one({"id": request_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Repair request not found")
    
    request = await db.repair_requests.find_one({"id": request_id}, {"_id": 0})
    if isinstance(request.get('created_at'), str):
        request['created_at'] = datetime.fromisoformat(request['created_at'])
    return request

# ==================== ADMIN AUTH ====================

@api_router.post("/admin/verify")
async def verify_admin(password: str = Query(...)):
    if password == ADMIN_PASSWORD:
        return {"valid": True}
    raise HTTPException(status_code=403, detail="Invalid password")

# ==================== SEED DATA ====================

@api_router.post("/seed")
async def seed_data(admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    # Clear existing data
    await db.phones.delete_many({})
    await db.repair_services.delete_many({})
    
    # Seed phones
    phones = [
        {
            "id": str(uuid.uuid4()),
            "name": "iPhone 15 Pro Max",
            "brand": "Apple",
            "price": 89990,
            "old_price": 99990,
            "description": "Флагманский смартфон Apple с чипом A17 Pro, титановым корпусом и продвинутой камерой.",
            "specs": {"display": "6.7\" Super Retina XDR", "chip": "A17 Pro", "camera": "48MP + 12MP + 12MP", "battery": "4422 mAh", "storage": "256GB"},
            "image_url": "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500",
            "in_stock": True,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Samsung Galaxy S24 Ultra",
            "brand": "Samsung",
            "price": 84990,
            "old_price": None,
            "description": "Премиальный смартфон с S Pen, камерой 200MP и искусственным интеллектом Galaxy AI.",
            "specs": {"display": "6.8\" Dynamic AMOLED 2X", "chip": "Snapdragon 8 Gen 3", "camera": "200MP + 50MP + 12MP + 10MP", "battery": "5000 mAh", "storage": "256GB"},
            "image_url": "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=500",
            "in_stock": True,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Xiaomi 14 Ultra",
            "brand": "Xiaomi",
            "price": 74990,
            "old_price": 79990,
            "description": "Камерофон с оптикой Leica и Snapdragon 8 Gen 3.",
            "specs": {"display": "6.73\" LTPO AMOLED", "chip": "Snapdragon 8 Gen 3", "camera": "50MP Leica x4", "battery": "5000 mAh", "storage": "256GB"},
            "image_url": "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=500",
            "in_stock": True,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Google Pixel 8 Pro",
            "brand": "Google",
            "price": 69990,
            "old_price": None,
            "description": "Смартфон с лучшей вычислительной фотографией и 7 годами обновлений.",
            "specs": {"display": "6.7\" LTPO OLED", "chip": "Tensor G3", "camera": "50MP + 48MP + 48MP", "battery": "5050 mAh", "storage": "128GB"},
            "image_url": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=500",
            "in_stock": True,
            "is_featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "OnePlus 12",
            "brand": "OnePlus",
            "price": 59990,
            "old_price": 64990,
            "description": "Быстрый флагман с зарядкой 100W и экраном 120Hz.",
            "specs": {"display": "6.82\" LTPO AMOLED", "chip": "Snapdragon 8 Gen 3", "camera": "50MP + 48MP + 64MP", "battery": "5400 mAh", "storage": "256GB"},
            "image_url": "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=500",
            "in_stock": True,
            "is_featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "iPhone 14",
            "brand": "Apple",
            "price": 59990,
            "old_price": 69990,
            "description": "Надежный смартфон с отличной камерой и долгой поддержкой.",
            "specs": {"display": "6.1\" Super Retina XDR", "chip": "A15 Bionic", "camera": "12MP + 12MP", "battery": "3279 mAh", "storage": "128GB"},
            "image_url": "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?w=500",
            "in_stock": True,
            "is_featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Samsung Galaxy A54",
            "brand": "Samsung",
            "price": 34990,
            "old_price": None,
            "description": "Отличный средний класс с водозащитой и 5G.",
            "specs": {"display": "6.4\" Super AMOLED", "chip": "Exynos 1380", "camera": "50MP + 12MP + 5MP", "battery": "5000 mAh", "storage": "128GB"},
            "image_url": "https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=500",
            "in_stock": True,
            "is_featured": False,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Xiaomi Redmi Note 13 Pro",
            "brand": "Xiaomi",
            "price": 24990,
            "old_price": 27990,
            "description": "Бюджетный хит с камерой 200MP.",
            "specs": {"display": "6.67\" AMOLED", "chip": "Snapdragon 7s Gen 2", "camera": "200MP + 8MP + 2MP", "battery": "5100 mAh", "storage": "256GB"},
            "image_url": "https://images.unsplash.com/photo-1574944985070-8f3ebc6b79d2?w=500",
            "in_stock": True,
            "is_featured": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.phones.insert_many(phones)
    
    # Seed repair services
    repair_services = [
        {
            "id": str(uuid.uuid4()),
            "name": "Замена экрана",
            "description": "Замена разбитого или неисправного дисплея на оригинальный или качественный аналог.",
            "price_from": 2500,
            "price_to": 25000,
            "duration": "1-3 часа",
            "icon": "Smartphone",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Замена батареи",
            "description": "Установка новой батареи для восстановления времени автономной работы.",
            "price_from": 1500,
            "price_to": 8000,
            "duration": "30-60 минут",
            "icon": "Battery",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Ремонт разъема зарядки",
            "description": "Восстановление или замена разъема для надежной зарядки устройства.",
            "price_from": 1200,
            "price_to": 5000,
            "duration": "1-2 часа",
            "icon": "Plug",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Восстановление после воды",
            "description": "Чистка и восстановление телефона после попадания влаги.",
            "price_from": 2000,
            "price_to": 10000,
            "duration": "1-3 дня",
            "icon": "Droplets",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Замена камеры",
            "description": "Замена основной или фронтальной камеры.",
            "price_from": 2000,
            "price_to": 15000,
            "duration": "1-2 часа",
            "icon": "Camera",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Ремонт динамика/микрофона",
            "description": "Восстановление звука и микрофона устройства.",
            "price_from": 1000,
            "price_to": 5000,
            "duration": "1-2 часа",
            "icon": "Volume2",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Разблокировка и прошивка",
            "description": "Разблокировка от оператора, сброс пароля, обновление ПО.",
            "price_from": 1000,
            "price_to": 3000,
            "duration": "30-60 минут",
            "icon": "Unlock",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "id": str(uuid.uuid4()),
            "name": "Диагностика",
            "description": "Полная диагностика устройства для выявления неисправностей.",
            "price_from": 0,
            "price_to": 500,
            "duration": "15-30 минут",
            "icon": "Search",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]
    
    await db.repair_services.insert_many(repair_services)
    
    return {"message": "Data seeded successfully", "phones": len(phones), "services": len(repair_services)}

# ==================== STATS ====================

@api_router.get("/stats")
async def get_stats(admin_password: str = Query(...)):
    if admin_password != ADMIN_PASSWORD:
        raise HTTPException(status_code=403, detail="Invalid admin password")
    
    phones_count = await db.phones.count_documents({})
    orders_count = await db.orders.count_documents({})
    pending_orders = await db.orders.count_documents({"status": "pending"})
    repair_requests_count = await db.repair_requests.count_documents({})
    pending_repairs = await db.repair_requests.count_documents({"status": "pending"})
    
    # Calculate total revenue from completed orders
    completed_orders = await db.orders.find({"status": "completed"}, {"_id": 0, "total": 1}).to_list(1000)
    total_revenue = sum(order.get("total", 0) for order in completed_orders)
    
    return {
        "phones_count": phones_count,
        "orders_count": orders_count,
        "pending_orders": pending_orders,
        "repair_requests_count": repair_requests_count,
        "pending_repairs": pending_repairs,
        "total_revenue": total_revenue
    }

# Basic health check
@api_router.get("/")
async def root():
    return {"message": "PhoneMart API is running"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
