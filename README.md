# توثيق نظام نقاط البيع للمطاعم (Restaurant POS)

شرح تقني ومعماري شامل لنظام **نقاط البيع للمطاعم (Restaurant POS)** ضمن مشروع **Akar Stack**، يغطي البنية البرمجية، التقنيات، قاعدة البيانات، نقاط النهاية (API)، منطق العمل، الطباعة الحرارية، وواجهة المستخدم.

---

## 1. نظرة عامة ومعمارية النظام (System Architecture)

نظام **Restaurant POS** هو تطبيق ويب متكامل (Full-Stack) يعمل محلياً على جهاز الكاشير أو عبر الشبكة المحلية (LAN)، ومصمم للعمل بنمط **الخادم الموحد (Monolithic Serving)** في بيئة الإنتاج:

- **الواجهة الأمامية (Frontend):** تطبيق React (SPA) مبني باستخدام **Vite 8** و **Tailwind CSS v4**، يدعم اللغة العربية واتجاه RTL بالكامل.
- **الواجهة الخلفية (Backend):** خادم **Node.js / Express 4** يتولى:
  - تقديم واجهات برمجة التطبيقات تحت المسار `/api`.
  - التحقق من الصلاحيات والمصادقة (JWT) والمدخلات (Zod).
  - الاتصال بقاعدة بيانات **PostgreSQL 17**.
  - توليد وطباعة فواتير العملاء وتذاكر المطبخ حرارياً عبر **Puppeteer Core** و **pdf-to-printer**.
  - تقديم ملفات الإنتاج الثابتة (`frontend/dist`) على نفس المنفذ (`5000`) في بيئة الإنتاج.

```mermaid
flowchart LR
    User["المستخدم / المتصفح<br/>http://localhost:5000"] --> Express["خادم Express.js<br/>(Port 5000)"]
    Express -->|"/" & Non-API Routes| Static["ملفات React المبنية<br/>(frontend/dist)"]
    Express -->|"/api/*"| Middleware["Middlewares<br/>Helmet • CORS • RateLimit • Auth • Zod"]
    Middleware --> Controllers["Controllers & Services"]
    Controllers --> PG[("PostgreSQL 17<br/>(restaurant_pos)")]
    Controllers --> Print["PrintService<br/>Puppeteer Core (Edge/Chrome) → PDF"]
    Print --> Printer["الطابعة الحرارية<br/>(pdf-to-printer)"]
```

---

## 2. التقنيات والمكتبات المستخدمة (Tech Stack)

### الواجهة الخلفية (`backend/package.json`)
| المكتبة | الإصدار | الوظيفة |
| :--- | :--- | :--- |
| `express` | `^4.21.2` | إطار عمل خادم الـ HTTP وتوجيه المسارات |
| `pg` | `^8.13.1` | عميل الاتصال المباشر بقاعدة بيانات PostgreSQL (Pool) |
| `bcryptjs` | `^3.0.3` | تشفير كلمات المرور ومقارنتها |
| `jsonwebtoken` | `^9.0.2` | توليد والتحقق من رموز المصادقة JWT |
| `zod` | `^3.24.1` | التحقق من صحة البيانات الواردة (Body / Query) |
| `helmet` | `^8.0.0` | تأمين ترويسات HTTP وسياسة CSP |
| `cors` | `^2.8.6` | التحكم في مشاركة الموارد عبر النطاقات مع `credentials: true` |
| `express-rate-limit` | `^7.5.0` | الحد من محاولات تسجيل الدخول المتكررة |
| `cookie-parser` | `^1.4.7` | قراءة ملفات تعريف الارتباط |
| `dotenv` | `^16.4.7` | تحميل متغيرات البيئة |
| `puppeteer-core` | `^25.10.0` | تحويل قوالب HTML العربية إلى ملفات PDF باستخدام Edge أو Chrome المثبتين |
| `pdf-to-printer` | `^5.8.1` | إرسال ملفات PDF للطباعة الصامتة وجلب قائمة الطابعات |

### الواجهة الأمامية (`frontend/package.json`)
| المكتبة | الإصدار | الوظيفة |
| :--- | :--- | :--- |
| `react` / `react-dom` | `^19.2.8` | مكتبة بناء واجهة المستخدم |
| `react-router-dom` | `^7.18.2` | التنقل بين الصفحات وحماية المسارات |
| `@tanstack/react-query` | `^5.101.4` | إدارة حالة البيانات، التخزين المؤقت (Cache)، وتحديث الطلبات |
| `axios` | `^1.19.0` | إرسال طلبات HTTP للخادم الخلفي |
| `react-hook-form` + `@hookform/resolvers` | `^7.85.0` | إدارة النماذج والتحقق منها مع Zod |
| `zod` | `^3.25.76` | قواعد التحقق من المدخلات في الواجهة |
| `recharts` | `^3.10.1` | الرسوم البيانية في لوحة التحكم والتقارير |
| `lucide-react` | `^1.31.0` | الأيقونات |
| `react-hot-toast` | `^2.6.0` | إشعارات الواجهة المنبثقة (RTL) |
| `@fontsource/cairo` | `^5.3.0` | خط القاهرة للواجهة العربية دون الحاجة للإنترنت |
| `tailwindcss` + `@tailwindcss/vite` | `^4.3.3` | التنسيق والتصميم |
| `vite` | `^8.2.0` | أداة التطوير والبناء وتقسيم الحزم (Code Splitting) |

---

## 3. هيكل مجلدات المشروع (Project Structure)

```text
Pos restaurant/
├── backend/
│   ├── print-settings.json          # إعدادات الطابعة الحرارية والفاتورة
│   ├── package.json
│   ├── scripts/                     # سكربتات التثبيت والصيانة والهجرة (Migrations)
│   ├── sql/
│   │   ├── schema.sql               # المخطط الكامل والبيانات الأولية
│   │   ├── setup_user.sql           # إنشاء ومزامنة مستخدم قاعدة البيانات للإنتاج
│   │   └── migrations/
│   │       ├── 001_initial_schema.sql
│   │       └── 002_initial_data.sql
│   └── src/
│       ├── app.js                   # إعداد Express و Helmet و CORS وتقديم React dist
│       ├── server.js                # نقطة التشغيل، التحقق من env، انتظار DB، الإغلاق الآمن
│       ├── config/
│       │   ├── env.js               # اختيار ملف .env (إنتاج ProgramData أو تطوير محلي)
│       │   └── db.js                # إعداد pg Pool وآلية إعادة المحاولة connectWithRetry
│       ├── controllers/             # طبقة استقبال الطلبات وإرجاع الردود الموحدة
│       ├── middleware/              # auth.js, errorHandler.js, validate.js
│       ├── routes/                  # تعريف مسارات API
│       ├── services/                # منطق العمل واستعلامات SQL والطباعة
│       ├── utils/                   # ApiError.js, ApiResponse.js
│       └── validators/              # مخططات Zod للتحقق من الطلبات
├── frontend/
│   ├── vite.config.js               # إعداد Proxy للتطوير وتقسيم Vendor Chunks للإنتاج
│   ├── index.html
│   └── src/
│       ├── App.jsx                  # المسارات (Lazy Loading) وحماية الجلسة
│       ├── api/                     # دوال الاتصال بـ API عبر axios
│       ├── components/              # مكونات الواجهة (layout, pos, ui)
│       ├── context/                 # AuthContext.jsx, CartContext.jsx
│       ├── hooks/                   # React Query Hooks لكل وحدة
│       └── pages/                   # صفحات النظام التسع
└── installer/                       # ملفات وأدوات بناء ملف التثبيت Setup.exe (Inno Setup)
```

---

## 4. مخطط قاعدة البيانات (Database Schema)

اسم قاعدة البيانات في الإنتاج: **`restaurant_pos`**، وتستخدم إضافة `pgcrypto` لتشفير كلمات المرور.

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "created_by"
    CATEGORIES ||--o{ PRODUCTS : "category_id"
    ORDERS ||--|{ ORDER_ITEMS : "order_id"
    PRODUCTS ||--o{ ORDER_ITEMS : "product_id"

    USERS {
        serial id PK
        varchar name
        varchar email UK
        varchar password_hash
        varchar role "admin | cashier"
        timestamptz created_at
        timestamptz updated_at
    }

    CATEGORIES {
        serial id PK
        varchar name UK
        timestamptz created_at
        timestamptz updated_at
    }

    PRODUCTS {
        serial id PK
        varchar name
        text description
        numeric price
        text image_url
        integer category_id FK
        boolean is_available
        timestamptz created_at
        timestamptz updated_at
    }

    ORDERS {
        serial id PK
        integer order_number UK "seq starts at 1000"
        numeric subtotal
        numeric discount
        numeric tax
        numeric total
        varchar payment_method "cash | bankak"
        varchar payment_reference
        varchar status "pending | preparing | ready | completed | cancelled"
        integer created_by FK
        timestamptz created_at
        timestamptz updated_at
    }

    ORDER_ITEMS {
        serial id PK
        integer order_id FK
        integer product_id FK
        varchar product_name
        integer quantity
        numeric unit_price
        numeric subtotal
        timestamptz created_at
    }
```

### تفاصيل الجداول والآليات التلقائية
1. **تسلسل أرقام الطلبات (`order_number_seq`):** يبدأ من الرقم `1000` ويُعطى تلقائياً لكل طلب جديد.
2. **تحديث `updated_at` تلقائياً:** دالة `update_updated_at_column()` مربوطة بـ Triggers على جداول `users`، `categories`، `products`، و`orders`.
3. **حفظ نسخة من اسم المنتج وسعره في `order_items`:** يتم تخزين `product_name` و`unit_price` وقت الطلب لضمان عدم تأثر الفواتير التاريخية إذا تغير سعر المنتج لاحقاً أو تم حذف المنتج (`ON DELETE SET NULL`).
4. **جدول `schema_migrations`:** يُنشأ تلقائياً عبر سكربت `backend/scripts/migrate.js` لتتبع ملفات الهجرة المنفذة (`001_initial_schema.sql`، `002_initial_data.sql`).

### الحسابات الافتراضية (Seed Data)
| الدور | البريد الإلكتروني | كلمة المرور |
| :--- | :--- | :--- |
| مدير النظام (`admin`) | `admin@restaurant.com` | `admin123` |
| الكاشير (`cashier`) | `cashier@restaurant.com` | `cashier123` |

---

## 5. المصادقة والأمان (Authentication & Security)

- **المصادقة (JWT):** عند تسجيل الدخول في `AuthService.login`، يتم التحقق من كلمة المرور عبر `bcrypt.compare` ثم إصدار Token موقّع بـ `JWT_SECRET` وصلاحية افتراضية `7d`.
- **التحقق من الجلسة (`auth` middleware):** يستخرج التوكن من ترويسة `Authorization: Bearer <token>`، يتحقق من صلاحيته، ثم يجلب بيانات المستخدم (`id, name, email, role`) من قاعدة البيانات.
- **حماية تسجيل الدخول (`loginLimiter`):** يحدّ محاولات تسجيل الدخول في `/api/auth/login` إلى **10 محاولات كل 15 دقيقة** لكل عنوان.
- **أمان HTTP (`helmet`):** يفعّل سياسة أمان المحتوى (CSP) مع السماح بالصور المحلية و`data:` و`blob:` و`https://images.unsplash.com`.
- **التحقق من المدخلات (`Zod`):** كل مسارات الإنشاء والتعديل والاستعلام تمر عبر `validate` / `validateQuery`.

---

## 6. واجهات برمجة التطبيقات (API Endpoints)

جميع مسارات `/api` (ما عدا `/api/auth/login`) محمية بـ `auth` middleware:

| المجموعة | المسار | الطريقة | الوصف |
| :--- | :--- | :--- | :--- |
| **الفحص** | `/health` | `GET` | فحص صحة الخادم (يُستخدم أيضاً للتحقق بعد التثبيت) |
| **المصادقة** | `/api/auth/login` | `POST` | تسجيل الدخول وإرجاع المستخدم + JWT |
| | `/api/auth/me` | `GET` | جلب بيانات المستخدم الحالي |
| | `/api/auth/logout` | `POST` | تسجيل الخروج |
| **التصنيفات** | `/api/categories` | `GET`, `POST` | عرض جميع التصنيفات / إضافة تصنيف |
| | `/api/categories/:id` | `GET`, `PUT`, `DELETE` | عرض / تعديل / حذف تصنيف |
| **المنتجات** | `/api/products` | `GET`, `POST` | جلب المنتجات مع بحث وتصفية وترقيم صفحات / إضافة منتج |
| | `/api/products/:id` | `GET`, `PUT`, `DELETE` | عرض / تعديل / حذف منتج (يمنع الحذف إذا ارتبط بطلبات) |
| | `/api/products/:id/toggle` | `PATCH` | تفعيل أو تعطيل توفر المنتج (`is_available`) |
| **الطلبات** | `/api/orders` | `GET`, `POST` | عرض الطلبات (مع فلترة الحالة، الدفع، التاريخ) / إنشاء طلب جديد |
| | `/api/orders/:id` | `GET`, `DELETE` | تفاصيل الطلب مع عناصره / حذف الطلب |
| | `/api/orders/:id/status` | `PATCH` | تغيير حالة الطلب وفق التحولات المسموحة |
| **لوحة التحكم** | `/api/dashboard/stats` | `GET` | مبيعات وطلبات اليوم، الطلبات المعلقة، آخر 10 طلبات، أعلى 5 منتجات |
| | `/api/dashboard/charts` | `GET` | مبيعات آخر 30 يوماً وتوزيع طرق الدفع |
| **التقارير** | `/api/reports?period=` | `GET` | تقارير شاملة لفترة `today` أو `week` أو `month` |
| **الطباعة** | `/api/print/order/:id` | `POST` | طباعة فاتورة العميل وتذكرة المطبخ لطلب محدد |
| | `/api/print/test` | `POST` | طباعة فاتورة اختبارية |
| | `/api/print/printers` | `GET` | جلب الطابعات المثبتة على النظام |
| | `/api/print/settings` | `GET`, `PUT` | قراءة وتحديث `print-settings.json` |

---

## 7. منطق العمل الأساسي (Core Business Logic)

### أ. إنشاء الطلبات وإدارة الحالات (`OrderService`)
1. **التحقق داخل معاملة قاعدة بيانات (`BEGIN` / `COMMIT` / `ROLLBACK`):**
   - يتأكد الخادم من وجود جميع `product_id` المطلوبة ومن أن `is_available = true`.
   - يُحسب المجموع الفرعي (`subtotal`) والإجمالي (`total = subtotal - discount + tax`) بتقريب عشري إلى منزلتين عشريتين لمنع أخطاء الفاصلة العائمة.
   - يُنشأ الطلب بحالة ابتدائية **`pending`**.
2. **طرق الدفع المدعومة:**
   - نقداً (`cash`)
   - بنكك (`bankak`) مع إمكانية حفظ مرجع الدفع (`payment_reference`).
3. **مخطط تحولات حالة الطلب (`ALLOWED_TRANSITIONS`):**

```mermaid
stateDiagram-v2
    [*] --> pending
    pending --> preparing
    pending --> ready
    pending --> completed
    pending --> cancelled
    preparing --> ready
    preparing --> completed
    preparing --> cancelled
    ready --> completed
    ready --> cancelled
    completed --> cancelled
    cancelled --> [*]
```

### ب. لوحة التحكم والتقارير (`DashboardService` & `ReportsService`)
- تعتمد إحصائيات لوحة التحكم على **توقيت السودان (`Africa/Khartoum`)** لحساب مبيعات وطلبات اليوم ومخطط آخر 30 يوماً.
- توفر شاشة التقارير (`/api/reports`):
  - ملخص الفترة: إجمالي المبيعات، عدد الطلبات، متوسط قيمة الطلب، أعلى طلب، و**ساعة الذروة (`peak_hour`)**.
  - سلسلة زمنية (`timeline`) بالساعة لليوم أو باليوم للأسبوع/الشهر عبر `generate_series`.
  - أعلى 10 منتجات مبيعاً، توزيع حالات الطلبات، المبيعات حسب التصنيف، وتوزيع طرق الدفع.

### ج. نظام الطباعة الحرارية الصامتة (`PrintService`)
بدلاً من الاعتماد على نافذة الطباعة التقليدية للمتصفح فقط، يستخدم الخادم آلية طباعة صامتة احترافية:
1. قراءة الإعدادات من `backend/print-settings.json` (اسم المطعم، الهاتف، العنوان، رسالة التذييل، عرض الورق مثل `80mm`، اسم الطابعة مثل `Xprinter XP-80T`، وتفعيل فاتورة العميل/تذكرة المطبخ).
2. بناء قالب **HTML** باللغة العربية (`dir="rtl"`):
   - **فاتورة العميل (`buildCustomerReceiptHTML`):** اسم المطعم، رقم الطلب، التاريخ، جدول الأصناف والكميات والأسعار، الخصم والضريبة، الإجمالي بعملة `SDG`، وطريقة الدفع واسم الكاشير.
   - **تذكرة المطبخ (`buildKitchenTicketHTML`):** مبسطة وبخط كبير (`🍳 تذكرة المطبخ`) تعرض رقم الطلب والوقت والأصناف والكميات فقط لتجهيزها في المطبخ.
3. تحويل الـ HTML إلى **PDF** بمقاس الورق الحراري عبر `puppeteer-core` بالبحث تلقائياً عن **Microsoft Edge** أو **Google Chrome** المثبتين في ويندوز.
4. حفظ ملف PDF مؤقتاً في `os.tmpdir()/pos-receipts` وإرساله مباشرة للطابعة المحددة عبر `pdf-to-printer`، ثم حذفه تلقائياً بعد 15 ثانية.

---

## 8. صفحات الواجهة الأمامية (Frontend Pages)

تُحمَّل جميع الصفحات بنظام **Lazy Loading** (`React.lazy` + `Suspense`) في `src/App.jsx`:

| المسار | الصفحة | الوظيفة |
| :--- | :--- | :--- |
| `/login` | `Login.jsx` | تسجيل الدخول |
| `/dashboard` | `Dashboard.jsx` | الإحصائيات اليومية والرسوم البيانية وآخر الطلبات |
| `/pos` | `POS.jsx` | شاشة الكاشير: عرض المنتجات، البحث والتصفية بالتصنيف، سلة الطلب (`CartContext`)، الدفع والطباعة |
| `/orders` | `Orders.jsx` | سجل الطلبات مع البحث والتصفية وتغيير الحالة |
| `/orders/:id` | `OrderDetails.jsx` | تفاصيل الفاتورة الكاملة وإعادة الطباعة |
| `/products` | `Products.jsx` | إدارة قائمة الطعام (إضافة، تعديل، حذف، تبديل التوفر) |
| `/categories` | `Categories.jsx` | إدارة التصنيفات |
| `/reports` | `Reports.jsx` | تقارير المبيعات التفصيلية (اليوم / أسبوع / شهر) |
| `/print-settings` | `PrintSettings.jsx` | اختيار الطابعة، ضبط مقاس الورق، بيانات المطعم، واختبار الطباعة |

---

## 9. التشغيل في بيئة التطوير (Development)

1. **تجهيز قاعدة البيانات:**
   - إنشاء قاعدة بيانات `restaurant_pos` وتشغيل `backend/sql/schema.sql` أو `npm run migrate` من مجلد `backend`.
   - التأكد من إعداد ملف `backend/.env` (`DATABASE_URL`, `JWT_SECRET`, `PORT=5000`, `CLIENT_URL=http://localhost:5173`).
2. **تشغيل الواجهة الخلفية:**
   ```bash
   cd "Pos restaurant/backend"
   npm install
   npm run dev
   ```
3. **تشغيل الواجهة الأمامية:**
   ```bash
   cd "Pos restaurant/frontend"
   npm install
   npm run dev
   ```
   يعمل Vite على المنفذ `5173` ويوجّه طلبات `/api` تلقائياً إلى `http://localhost:5000` عبر إعدادات `proxy` في `vite.config.js`.
4. **بناء الإنتاج:**
   ```bash
   cd "Pos restaurant/frontend"
   npm run build
   ```
   عند تشغيل الخادم بملف `backend/src/server.js`، سيقوم Express تلقائياً بتقديم مجلد `frontend/dist`.
