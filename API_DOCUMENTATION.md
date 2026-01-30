# 🚀 REST API Documentation - Taqnia Distribution Manager

## 📋 نظرة عامة

تم إنشاء REST API شامل لنظام إدارة التوزيع يحتوي على جميع العمليات المطلوبة للمشروع.

domin:https://municipal-indexes-artist-laughing.trycloudflare.com

## 🔐 المصادقة (Authentication)

### تسجيل الدخول
```http
POST /api/auth/login
Content-Type: application/json

{
    "username": "admin",
    "password": "password123"
}
```

**الاستجابة:**
```json
{
    "user": {
        "id": 1,
        "username": "admin",
        "full_name": "المدير العام",
        "role": {
            "id": 1,
            "name": "admin"
        }
    },
    "token": "1|abc123..."
}
```

### تسجيل مستخدم جديد
```http
POST /api/auth/register
Content-Type: application/json

{
    "username": "marketer1",
    "password": "password123",
    "full_name": "أحمد محمد",
    "role_id": 3,
    "phone": "0501234567"
}
```

### تسجيل الخروج
```http
POST /api/auth/logout
Authorization: Bearer {token}
```

---

## 📦 إدارة المنتجات (Products)

### عرض جميع المنتجات
```http
GET /api/products
Authorization: Bearer {token}
```

### إضافة منتج جديد
```http
POST /api/products
Authorization: Bearer {token}
Content-Type: application/json

{
    "name": "منتج جديد",
    "unit_price": 25.50,
    "unit": "قطعة",
    "description": "وصف المنتج"
}
```

### عرض منتج محدد
```http
GET /api/products/{id}
Authorization: Bearer {token}
```

### تحديث منتج
```http
PUT /api/products/{id}
Authorization: Bearer {token}
Content-Type: application/json

{
    "name": "اسم محدث",
    "unit_price": 30.00,
    "is_active": true
}
```

### حذف منتج
```http
DELETE /api/products/{id}
Authorization: Bearer {token}
```

---

## 👥 إدارة المستخدمين (Users)

### عرض جميع المستخدمين
```http
GET /api/users
Authorization: Bearer {token}
```

### إضافة مستخدم جديد
```http
POST /api/users
Authorization: Bearer {token}
Content-Type: application/json

{
    "username": "user123",
    "password": "password123",
    "full_name": "محمد أحمد",
    "role_id": 2,
    "phone": "0501234567"
}
```

---

## 📊 إدارة المخزون (Stock Management)

### عرض المخزن الرئيسي
```http
GET /api/stock/main
Authorization: Bearer {token}
```

### عرض مخزون مسوق محدد
```http
GET /api/stock/marketer/{marketer_id}
Authorization: Bearer {token}
```

### عرض مخزون متجر محدد
```http
GET /api/stock/store/{store_id}
Authorization: Bearer {token}
```

### عرض المخزون المرحلي للمتجر
```http
GET /api/stock/store/{store_id}/pending
Authorization: Bearer {token}
```

### إضافة فاتورة مصنع
```http
POST /api/stock/factory-invoice
Authorization: Bearer {token}
Content-Type: application/json

{
    "invoice_number": "FAC-20241201-001",
    "items": [
        {
            "product_id": 1,
            "quantity": 100
        },
        {
            "product_id": 2,
            "quantity": 50
        }
    ],
    "stamped_image": "base64_image_string"
}
```

---

## 📋 طلبات المسوقين (Marketer Requests)

### عرض جميع الطلبات
```http
GET /api/marketer-requests
Authorization: Bearer {token}

# مع فلترة
GET /api/marketer-requests?marketer_id=1&status=pending
```

### إنشاء طلب جديد
```http
POST /api/marketer-requests
Authorization: Bearer {token}
Content-Type: application/json

{
    "marketer_id": 1,
    "items": [
        {
            "product_id": 1,
            "quantity": 10
        },
        {
            "product_id": 2,
            "quantity": 5
        }
    ]
}
```

### عرض طلب محدد
```http
GET /api/marketer-requests/{id}
Authorization: Bearer {token}
```

### الموافقة على طلب
```http
PUT /api/marketer-requests/{id}/approve
Authorization: Bearer {token}
```

### رفض طلب
```http
PUT /api/marketer-requests/{id}/reject
Authorization: Bearer {token}
```

### إلغاء طلب
```http
DELETE /api/marketer-requests/{id}
Authorization: Bearer {token}
```

### تأكيد الاستلام
```http
POST /api/marketer-requests/{id}/confirm-delivery
Authorization: Bearer {token}
Content-Type: application/json

{
    "signed_image": "base64_image_string"
}
```

---

## 🧾 فواتير البيع (Sales Invoices)

### عرض جميع فواتير البيع
```http
GET /api/sales-invoices
Authorization: Bearer {token}
```

### إنشاء فاتورة بيع جديدة
```http
POST /api/sales-invoices
Authorization: Bearer {token}
Content-Type: application/json

{
    "marketer_id": 1,
    "store_id": 1,
    "items": [
        {
            "product_id": 1,
            "quantity": 5
        },
        {
            "product_id": 2,
            "quantity": 3
        }
    ]
}
```

### عرض فاتورة محددة
```http
GET /api/sales-invoices/{id}
Authorization: Bearer {token}
```

### الموافقة على فاتورة
```http
PUT /api/sales-invoices/{id}/approve
Authorization: Bearer {token}
```

### تأكيد البيع
```http
POST /api/sales-invoices/{id}/confirm
Authorization: Bearer {token}
Content-Type: application/json

{
    "stamped_invoice_image": "base64_image_string"
}
```

---

## 🔄 الإرجاعات (Returns)

### عرض جميع الإرجاعات
```http
GET /api/returns
Authorization: Bearer {token}
```

### إنشاء طلب إرجاع
```http
POST /api/returns
Authorization: Bearer {token}
Content-Type: application/json

{
    "sales_invoice_id": 1,
    "items": [
        {
            "product_id": 1,
            "quantity": 2
        }
    ]
}
```

### الموافقة على إرجاع
```http
PUT /api/returns/{id}/approve
Authorization: Bearer {token}
```

### تأكيد الإرجاع
```http
POST /api/returns/{id}/confirm
Authorization: Bearer {token}
Content-Type: application/json

{
    "stamped_image": "base64_image_string"
}
```

---

## 💰 العمولات والأرباح (Commissions & Withdrawals)

### عرض عمولات مسوق
```http
GET /api/commissions/marketer/{marketer_id}
Authorization: Bearer {token}
```

### عرض الرصيد المتاح
```http
GET /api/commissions/marketer/{marketer_id}/balance
Authorization: Bearer {token}
```

### عرض طلبات السحب
```http
GET /api/withdrawals/requests
Authorization: Bearer {token}
```

### إنشاء طلب سحب
```http
POST /api/withdrawals/requests
Authorization: Bearer {token}
Content-Type: application/json

{
    "marketer_id": 1,
    "requested_amount": 500.00
}
```

### الموافقة على طلب سحب
```http
PUT /api/withdrawals/requests/{id}/approve
Authorization: Bearer {token}
```

### تأكيد استلام المبلغ
```http
POST /api/withdrawals/{id}/confirm
Authorization: Bearer {token}
Content-Type: application/json

{
    "signed_receipt_image": "base64_image_string"
}
```

### عرض تاريخ سحوبات مسوق
```http
GET /api/withdrawals/marketer/{marketer_id}
Authorization: Bearer {token}
```

---

## 📈 التقارير (Reports)

### تقرير ملخص المخزون
```http
GET /api/reports/stock-summary
Authorization: Bearer {token}
```

### تقرير ملخص المبيعات
```http
GET /api/reports/sales-summary
Authorization: Bearer {token}
```

### تقرير أداء المسوقين
```http
GET /api/reports/marketer-performance
Authorization: Bearer {token}
```

### تقرير التحويل المرحلي
```http
GET /api/reports/pending-conversion
Authorization: Bearer {token}
```

### تقرير ملخص العمولات
```http
GET /api/reports/commissions-summary
Authorization: Bearer {token}
```

---

## 🔧 إعداد المشروع

### 1. تثبيت المتطلبات
```bash
composer install
```

### 2. إعداد قاعدة البيانات
```bash
php artisan migrate
php artisan db:seed
```

### 3. تشغيل الخادم
```bash
php artisan serve
```

### 4. اختبار API
```bash
# Base URL
http://localhost:8000/api

# مثال على طلب
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password123"}'
```

---

## 📝 ملاحظات مهمة

1. **المصادقة**: جميع endpoints تتطلب Bearer token عدا endpoints المصادقة
2. **التحقق**: جميع البيانات المدخلة يتم التحقق منها
3. **الأخطاء**: يتم إرجاع رسائل خطأ واضحة باللغة العربية
4. **التوثيق**: جميع العمليات موثقة بالصور والتوقيعات
5. **الحالة**: بعض endpoints تعرض "قريباً" لحين إكمال Models المطلوبة

---

## 🚀 الخطوات التالية

1. إكمال Models المتبقية
2. تنفيذ العمليات المعلقة
3. إضافة المزيد من التحقق والأمان
4. إنشاء واجهات المستخدم
5. إضافة اختبارات شاملة

**تاريخ الإنشاء**: ديسمبر 2024  
**الحالة**: جاهز للاستخدام والتطوير