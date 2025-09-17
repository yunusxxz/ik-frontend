# İzin İşlemleri Modülü - Kurulum ve Kullanım Kılavuzu

## 🎯 Amaç
Bu modül, çalışanların izin taleplerini yönetmek, yöneticilerin alt çalışanlarının izinlerini onaylamak ve izin bakiyelerini takip etmek için geliştirilmiştir.

## 🚀 Özellikler

### 👤 Çalışan Özellikleri
- **Kendi İzinlerim**: Gelecek ve geçmiş izin taleplerini görüntüleme
- **İzin Bakiyelerim**: Mevcut izin bakiyelerini görüntüleme
- **Yeni İzin Talebi**: İzin türü, tarih aralığı ve açıklama ile talep oluşturma

### 👨‍💼 Yönetici Özellikleri
- **Alt Çalışan İzin Talepleri**: Durum bazında filtreleme (Ön Onay Bekleyen, Onay Bekleyen, Onaylanan, Reddedilen)
- **İzin Onay/Ret İşlemleri**: Ön onay, onay ve ret işlemleri
- **İzin Bakiyeleri Yönetimi**: CRUD işlemleri ile izin bakiyelerini yönetme

## 📋 İzin Türleri
- **Yıllık İzin** (ID: 2)
- **Hastalık İzni** (ID: 3)
- **Ücretsiz İzin** (ID: 4)
- **Ölüm İzni** (ID: 5)

## 📊 İzin Durumları
- **Ön Onay Bekliyor** (ID: 1) - Sarı
- **Onay Bekliyor** (ID: 2) - Mavi
- **Onaylandı** (ID: 3) - Yeşil
- **Reddedildi** (ID: 4) - Kırmızı

## 🛠️ Kurulum

### 1. Backend Hazırlığı
Backend API'leri zaten hazır durumda. Aşağıdaki endpoint'ler kullanılmaktadır:

```bash
# İzin Talepleri
GET /api/LeaveRequest/GetMyLeaveRequestDetails
GET /api/LeaveRequest/GetLeaveRequestDetails
GET /api/LeaveRequest/GetLeaveRequestDetailsByManagerId?leaveRequestStatusId={id}
POST /api/LeaveRequest/add
PUT /api/LeaveRequest/PreApproveLeaveRequest?leaveRequestId={id}
PUT /api/LeaveRequest/ApproveLeaveRequest?leaveRequestId={id}

# İzin Bakiyeleri
GET /api/LeaveBalance/GetMyLeaveBalances
GET /api/LeaveBalance/GetAllLeaveBalanceDetails
GET /api/LeaveBalance/GetSubordinatesBalances
POST /api/LeaveBalance/add
PUT /api/LeaveBalance/update
POST /api/LeaveBalance/delete
```

### 2. Frontend Kurulumu

#### Gerekli Bağımlılıklar
```bash
cd NilGlobal_frontend_backend_fetch_fixed_1757625374/NilGlobal/frontend
npm install
```

#### Çalıştırma
```bash
# Development modunda çalıştır
npm run dev

# Production build
npm run build
```

### 3. Backend Çalıştırma
```bash
cd backend/WebApi
dotnet run
```

## 🎨 Kullanım

### Ana Sayfa Erişimi
1. Uygulamaya giriş yapın
2. Sol menüden **"İzinler"** seçeneğine tıklayın
3. 3 farklı tab arasında geçiş yapabilirsiniz:
   - **İzinlerim**: Kendi izin talepleriniz ve bakiyeleriniz
   - **İzin Talepleri**: Alt çalışanların izin taleplerini yönetme
   - **İzin Bakiyeleri**: İzin bakiyelerini yönetme

### İzin Talebi Oluşturma
1. **İzinlerim** tab'ında **"Yeni İzin Talebi"** butonuna tıklayın
2. Formu doldurun:
   - İzin türü seçin
   - Başlangıç ve bitiş tarihlerini belirleyin
   - Açıklama ekleyin
3. **"Talep Oluştur"** butonuna tıklayın

### İzin Onay/Ret İşlemleri
1. **İzin Talepleri** tab'ında durum filtresini seçin
2. Listeden bir izin talebine tıklayın
3. Detay sayfasında şu işlemleri yapabilirsiniz:
   - **Ön Onay Ver**: İzin talebini ön onay durumuna getirir
   - **Onayla**: İzin talebini onaylar
   - **Reddet**: İzin talebini reddeder

### İzin Bakiyeleri Yönetimi
1. **İzin Bakiyeleri** tab'ında **"Yeni İzin Bakiyesi"** butonuna tıklayın
2. Formu doldurun:
   - Çalışan ID'sini girin
   - İzin türünü seçin
   - Toplam ve kullanılan gün sayılarını belirleyin
3. **"Kaydet"** butonuna tıklayın

## 🔧 Teknik Detaylar

### Kullanılan Teknolojiler
- **Frontend**: React 18, Material-UI, Vite
- **Backend**: .NET 8 Web API, Entity Framework Core, MSSQL
- **State Management**: React Hooks
- **HTTP Client**: Axios

### Dosya Yapısı
```
src/pages/leaves/
├── LeavesPage.jsx              # Ana izin sayfası (tab yapısı)
├── LeaveRequestDialogApi.jsx   # İzin talebi oluşturma dialog'u
├── LeaveDetailDialogApi.jsx    # İzin detay ve onay dialog'u
├── LeaveBalanceDialog.jsx      # İzin bakiyesi yönetim dialog'u
└── services/leaves.js          # API servisleri
```

### API Servisleri
- `listMine()`: Kendi izin taleplerimi getir
- `listByManagerId(statusId)`: Yönetici olarak alt çalışan izinlerini getir
- `listMyBalances()`: Kendi izin bakiyelerimi getir
- `listSubordinatesBalances()`: Alt çalışan izin bakiyelerini getir
- `createLeave(formData)`: Yeni izin talebi oluştur
- `preApprove(id)`: Ön onay ver
- `approve(id)`: Onayla
- `createLeaveBalance(formData)`: İzin bakiyesi oluştur
- `updateLeaveBalance(formData)`: İzin bakiyesi güncelle
- `deleteLeaveBalance(formData)`: İzin bakiyesi sil

## 🐛 Sorun Giderme

### Yaygın Sorunlar

1. **API Bağlantı Hatası**
   - Backend'in çalıştığından emin olun
   - API base URL'ini kontrol edin (`src/config/index.js`)

2. **Yetki Hatası**
   - JWT token'ın geçerli olduğundan emin olun
   - Kullanıcının gerekli yetkilere sahip olduğunu kontrol edin

3. **Veri Yükleme Sorunu**
   - Network sekmesinde API isteklerini kontrol edin
   - Console'da hata mesajlarını inceleyin

### Debug İpuçları
- Browser Developer Tools'u açın
- Network sekmesinde API isteklerini izleyin
- Console'da JavaScript hatalarını kontrol edin
- React DevTools ile component state'ini inceleyin

## 📝 Notlar

- Tüm tarih işlemleri Türkiye saat dilimine göre yapılmaktadır
- İzin gün sayısı hesaplaması başlangıç ve bitiş tarihleri dahil olacak şekilde yapılmaktadır
- Durum değişiklikleri gerçek zamanlı olarak yansıtılmaktadır
- Form validasyonları hem frontend hem backend tarafında yapılmaktadır

## 🔄 Güncellemeler

Bu modül backend API'lerine tam uyumlu olarak geliştirilmiştir. Backend'de yapılan değişiklikler frontend'i etkilemez, sadece API endpoint'leri güncellenmelidir.

---

**Geliştirici Notu**: Bu modül tamamen backend API'lerine bağımlı olarak çalışmaktadır. Mock data kullanılmamaktadır, tüm veriler gerçek API'lerden çekilmektedir.
