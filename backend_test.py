#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class PhoneMartAPITester:
    def __init__(self, base_url="https://phonemart-31.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.admin_password = "admin123"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, params=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, params=params)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, params=params)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, params=params)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, params=params)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            
            if not success:
                details += f", Expected: {expected_status}"
                if response.text:
                    try:
                        error_data = response.json()
                        details += f", Error: {error_data.get('detail', response.text[:100])}"
                    except:
                        details += f", Response: {response.text[:100]}"

            self.log_test(name, success, details)
            return success, response.json() if success and response.text else {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_basic_endpoints(self):
        """Test basic API endpoints"""
        print("\n🔍 Testing Basic Endpoints...")
        
        # Test root endpoint
        self.run_test("API Root", "GET", "", 200)
        
        # Test admin verification
        self.run_test("Admin Verify - Valid", "POST", "admin/verify", 200, params={"password": self.admin_password})
        self.run_test("Admin Verify - Invalid", "POST", "admin/verify", 403, params={"password": "wrong"})

    def test_phone_endpoints(self):
        """Test phone-related endpoints"""
        print("\n📱 Testing Phone Endpoints...")
        
        # Get all phones
        success, phones_data = self.run_test("Get All Phones", "GET", "phones", 200)
        
        # Get brands
        self.run_test("Get Brands", "GET", "brands", 200)
        
        # Test phone filters
        self.run_test("Filter by Brand", "GET", "phones", 200, params={"brand": "Apple"})
        self.run_test("Filter by Price", "GET", "phones", 200, params={"min_price": 50000, "max_price": 100000})
        self.run_test("Filter Featured", "GET", "phones", 200, params={"featured": "true"})
        self.run_test("Filter In Stock", "GET", "phones", 200, params={"in_stock": "true"})
        
        # Test individual phone if phones exist
        if success and phones_data and len(phones_data) > 0:
            phone_id = phones_data[0]['id']
            self.run_test("Get Phone by ID", "GET", f"phones/{phone_id}", 200)
        
        # Test non-existent phone
        self.run_test("Get Non-existent Phone", "GET", "phones/non-existent-id", 404)

    def test_repair_service_endpoints(self):
        """Test repair service endpoints"""
        print("\n🔧 Testing Repair Service Endpoints...")
        
        # Get all services
        success, services_data = self.run_test("Get All Repair Services", "GET", "repair-services", 200)
        
        # Test individual service if services exist
        if success and services_data and len(services_data) > 0:
            service_id = services_data[0]['id']
            self.run_test("Get Service by ID", "GET", f"repair-services/{service_id}", 200)
        
        # Test non-existent service
        self.run_test("Get Non-existent Service", "GET", "repair-services/non-existent-id", 404)

    def test_order_endpoints(self):
        """Test order endpoints"""
        print("\n🛒 Testing Order Endpoints...")
        
        # Create test order
        order_data = {
            "customer_name": "Test Customer",
            "customer_phone": "+7 999 123 45 67",
            "customer_email": "test@example.com",
            "customer_address": "Test Address, 123",
            "items": [
                {
                    "phone_id": "test-phone-id",
                    "phone_name": "Test Phone",
                    "quantity": 1,
                    "price": 50000
                }
            ],
            "total": 50000,
            "notes": "Test order"
        }
        
        success, order_response = self.run_test("Create Order", "POST", "orders", 200, data=order_data)
        
        # Get orders (admin only)
        self.run_test("Get Orders - Admin", "GET", "orders", 200, params={"admin_password": self.admin_password})
        self.run_test("Get Orders - No Auth", "GET", "orders", 403)
        
        # Test order status update if order was created
        if success and order_response:
            order_id = order_response.get('id')
            if order_id:
                self.run_test("Update Order Status", "PUT", f"orders/{order_id}/status", 200, 
                            data={"status": "processing"}, params={"admin_password": self.admin_password})
                self.run_test("Get Order by ID", "GET", f"orders/{order_id}", 200, 
                            params={"admin_password": self.admin_password})

    def test_repair_request_endpoints(self):
        """Test repair request endpoints"""
        print("\n🔨 Testing Repair Request Endpoints...")
        
        # Create test repair request
        repair_data = {
            "customer_name": "Test Customer",
            "customer_phone": "+7 999 123 45 67",
            "customer_email": "test@example.com",
            "device_brand": "Apple",
            "device_model": "iPhone 15",
            "problem_description": "Screen is cracked",
            "service_type": "Замена экрана"
        }
        
        success, repair_response = self.run_test("Create Repair Request", "POST", "repair-requests", 200, data=repair_data)
        
        # Get repair requests (admin only)
        self.run_test("Get Repair Requests - Admin", "GET", "repair-requests", 200, params={"admin_password": self.admin_password})
        self.run_test("Get Repair Requests - No Auth", "GET", "repair-requests", 403)
        
        # Test repair request update if request was created
        if success and repair_response:
            request_id = repair_response.get('id')
            if request_id:
                self.run_test("Update Repair Request", "PUT", f"repair-requests/{request_id}", 200,
                            data={"status": "processing", "estimated_cost": 15000}, 
                            params={"admin_password": self.admin_password})
                self.run_test("Get Repair Request by ID", "GET", f"repair-requests/{request_id}", 200,
                            params={"admin_password": self.admin_password})

    def test_admin_endpoints(self):
        """Test admin-specific endpoints"""
        print("\n👨‍💼 Testing Admin Endpoints...")
        
        # Get stats
        self.run_test("Get Stats - Admin", "GET", "stats", 200, params={"admin_password": self.admin_password})
        self.run_test("Get Stats - No Auth", "GET", "stats", 403)
        
        # Test seed data
        self.run_test("Seed Data", "POST", "seed", 200, params={"admin_password": self.admin_password})

    def test_phone_crud_operations(self):
        """Test phone CRUD operations (admin only)"""
        print("\n📝 Testing Phone CRUD Operations...")
        
        # Create phone
        phone_data = {
            "name": "Test Phone API",
            "brand": "TestBrand",
            "price": 25000,
            "old_price": 30000,
            "description": "Test phone for API testing",
            "specs": {
                "display": "6.1 inch",
                "chip": "Test Chip",
                "camera": "12MP",
                "battery": "3000 mAh",
                "storage": "128GB"
            },
            "image_url": "https://example.com/test.jpg",
            "in_stock": True,
            "is_featured": False
        }
        
        success, phone_response = self.run_test("Create Phone", "POST", "phones", 200, 
                                              data=phone_data, params={"admin_password": self.admin_password})
        
        if success and phone_response:
            phone_id = phone_response.get('id')
            if phone_id:
                # Update phone
                update_data = {"price": 22000, "in_stock": False}
                self.run_test("Update Phone", "PUT", f"phones/{phone_id}", 200,
                            data=update_data, params={"admin_password": self.admin_password})
                
                # Delete phone
                self.run_test("Delete Phone", "DELETE", f"phones/{phone_id}", 200,
                            params={"admin_password": self.admin_password})

    def test_service_crud_operations(self):
        """Test repair service CRUD operations (admin only)"""
        print("\n🛠️ Testing Service CRUD Operations...")
        
        # Create service
        service_data = {
            "name": "Test Service API",
            "description": "Test service for API testing",
            "price_from": 1000,
            "price_to": 5000,
            "duration": "1 hour",
            "icon": "Smartphone"
        }
        
        success, service_response = self.run_test("Create Service", "POST", "repair-services", 200,
                                                data=service_data, params={"admin_password": self.admin_password})
        
        if success and service_response:
            service_id = service_response.get('id')
            if service_id:
                # Update service
                update_data = {"price_from": 1500, "duration": "2 hours"}
                self.run_test("Update Service", "PUT", f"repair-services/{service_id}", 200,
                            data=update_data, params={"admin_password": self.admin_password})
                
                # Delete service
                self.run_test("Delete Service", "DELETE", f"repair-services/{service_id}", 200,
                            params={"admin_password": self.admin_password})

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting PhoneMart API Tests...")
        print(f"Testing against: {self.base_url}")
        
        self.test_basic_endpoints()
        self.test_phone_endpoints()
        self.test_repair_service_endpoints()
        self.test_order_endpoints()
        self.test_repair_request_endpoints()
        self.test_admin_endpoints()
        self.test_phone_crud_operations()
        self.test_service_crud_operations()
        
        # Print summary
        print(f"\n📊 Test Summary:")
        print(f"Tests run: {self.tests_run}")
        print(f"Tests passed: {self.tests_passed}")
        print(f"Tests failed: {self.tests_run - self.tests_passed}")
        print(f"Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        return self.tests_passed == self.tests_run

def main():
    tester = PhoneMartAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())