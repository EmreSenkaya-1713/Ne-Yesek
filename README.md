# 🍽️ Türk Mutfağı Tarif Uygulaması - Stich Recipes

## 📋 Gereksinimler

- **Node.js** v18 veya üzeri
- **PostgreSQL** v16 veya üzeri
- **npm** (Node.js ile birlikte gelir)

---

## 🚀 Kurulum ve Çalıştırma

### 1. PostgreSQL Veritabanı Kurulumu

```sql
-- pgAdmin veya psql ile çalıştırın:
CREATE DATABASE stich_recipes;
```

### 2. Veritabanı Şemasını Oluşturun

```bash
# database/schema.sql dosyasını çalıştırın:
psql -U postgres -d stich_recipes -f database/schema.sql
```

### 3. Backend Kurulumu

```bash
cd backend
npm install
```

**`.env` dosyasını düzenleyin** (`backend/.env`):
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=stich_recipes
DB_USER=postgres
DB_PASSWORD=şifreniz
JWT_SECRET=gizli_anahtar
```

### 4. Frontend Kurulumu

```bash
# Ana dizinde:
npm install
```

### 5. Uygulamayı Başlatın

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

### 6. Tarayıcıda Açın

http://localhost:3000

---

## 🧪 Unit Testleri Çalıştırma

```bash
cd backend
npm test
```

**Test Senaryoları:**
- ✅ Kategori Listeleme
- ✅ Kategoriye Göre Tarif Listeleme  
- ✅ Tarif Ekleme (kategorili)
- ✅ Tarif Ekleme (kategorisiz)

---

## 📁 Proje Yapısı

```
stich/
├── backend/           # Express.js API
│   ├── src/
│   │   ├── services/  # İş mantığı
│   │   ├── routes/    # API rotaları
│   │   └── __tests__/ # Unit testler
│   └── package.json
├── database/          # SQL dosyaları
│   ├── schema.sql     # Tablo yapıları
│   └── queries/       # Örnek sorgular
├── pages/             # React sayfaları
├── components/        # React bileşenleri
└── package.json       # Frontend bağımlılıkları
```

---

## 👤 Varsayılan Kullanıcılar

| Email | Şifre | Rol |
|-------|-------|-----|
| admin@yemek.com | admin123 | Admin |
| user@yemek.com | user123 | Kullanıcı |

---

## 📱 Özellikler

- 88 Türk yemeği tarifi
- Kategori bazlı filtreleme
- Favori tarifleri kaydetme
- Tarif arama
- Admin paneli
- Responsive tasarım
