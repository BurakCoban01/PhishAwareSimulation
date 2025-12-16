# PhishAware - Siber Güvenlik Farkındalık ve Phishing Simülasyon Platformu

## 📋 Proje Hakkında

PhishAware projesi, phishing ve siber güvenlik farkındalığı oluşturmayı amaçlayan interaktif bir eğitim platformudur.

### Özellikler

- ✅ **İnteraktif Senaryolar** - Gerçekçi phishing simülasyonları
- ✅ **Eğitim Modülleri** - Kapsamlı siber güvenlik dersleri
- ✅ **Bilgi Testleri** - Öğrendiklerinizi pekiştirin
- ✅ **Admin Dashboard** - Gerçek zamanlı analitik
- ✅ **Kullanıcı Takibi** - Click, hover, time-to-click metrikleri
- ✅ **Kişisel Geri Bildirim** - Detaylı sonuç ve öneriler

## 🛠️ Teknoloji Stack

| Bileşen | Teknoloji |
|---------|-----------|
| Frontend | React + Vite + TypeScript |
| Backend | Express + TypeScript |
| Database | SQLite (better-sqlite3) |
| Charts | Chart.js + react-chartjs-2 |
| Styling | Vanilla CSS (Dark Theme) |

## 🚀 Kurulum ve Çalıştırma

### Gereksinimler

- Node.js 18+ 
- npm veya yarn

### Backend Kurulumu

```bash
cd backend
npm install
npm run dev
```

Backend sunucu: `http://localhost:3020`

### Frontend Kurulumu

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5180`

## 📁 Proje Yapısı

```
PhishAwareSimgm/
├── backend/
│   ├── src/
│   │   ├── server.ts          # Ana Express sunucu
│   │   ├── db/                # SQLite veritabanı
│   │   ├── routes/            # API rotaları
│   │   └── services/          # İş mantığı servisleri
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/             # Sayfa bileşenleri
│   │   ├── components/        # Ortak bileşenler
│   │   ├── trackers/          # Telemetri izleme
│   │   └── styles/            # CSS dosyaları
│   └── package.json
│
├── docs/                      # Dokümantasyon
├── infra/                     # Ortam değişkenleri
├── TASKS.md                   # Görev listesi
├── CHANGELOG.md               # Değişiklik geçmişi
└── README.md
```

## 📡 API Endpoints

### User Routes
- `POST /api/register` - Kullanıcı kaydı ve onay
- `GET /api/user/:token` - Kullanıcı bilgileri
- `GET /api/user/:token/results` - Kullanıcı sonuçları

### Content Routes
- `GET /api/scenarios` - Senaryolar listesi
- `GET /api/lessons` - Dersler listesi
- `GET /api/quizzes` - Quiz listesi
- `POST /api/quizzes/:id/submit` - Quiz cevapları

### Tracking Routes
- `POST /api/track` - Olay takibi
- `POST /api/submit` - Form gönderimi
- `POST /api/scenarios/:id/complete` - Senaryo tamamlama

### Admin Routes
- `GET /api/admin/stats` - Dashboard istatistikleri
- `GET /api/admin/events` - Olay listesi
- `GET /api/admin/heatmap` - Tıklama heatmap
- `GET /api/admin/time-to-click` - Tıklama süresi histogramı
- `GET /api/admin/export/events` - CSV export

## 🔒 Güvenlik ve Gizlilik

- ✅ Tüm veriler anonim token ile ilişkilendirilir
- ✅ PII (Kişisel Tanımlayıcı Bilgi) otomatik redakte edilir
- ✅ Gerçek şifre veya hassas bilgi toplanmaz
- ✅ Rate limiting ile brute-force koruması
- ✅ CORS ve Helmet güvenlik middleware'leri

## 📊 Dashboard Metrikleri

- **CTR (Click-Through Rate)** - Tıklama oranı
- **Time-to-Click** - İlk tıklama süresi
- **Phishing Success Rate** - Phishing'e düşme oranı
- **Quiz Scores** - Ortalama quiz puanı
- **Event Timeline** - Gerçek zamanlı olay akışı

