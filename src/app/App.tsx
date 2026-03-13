import { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import logo from '../../src/assets/logo.png';
import {
  Menu,
  X,
  MapPin,
  Phone,
  Facebook,
  Instagram,
  ArrowRight,
  Play,
  Settings,
  Users,
  Fuel,
  Car,
  Zap,
  Star,
  ChevronLeft,
  ChevronRight,
  X as Close
} from 'lucide-react';

const API_BASE = 'http://localhost/bachani_backend/api/';

// ── Types ────────────────────────────────────────────────────
interface CarPhoto {
  id: number;
  caption: string;
  url: string;
}
interface CarVideo {
  id: number;
  title: string;
  url: string;
}
interface Car {
  id: number;
  name: string;
  brand: string;
  transmission: string;
  seats: number;
  fuel: string;
  pricePerDay: number;
  year: number;
  description: string;
  image: string | null;
  photos: CarPhoto[];
  videos: CarVideo[];
}
interface Feature {
  id: number;
  title: string;
  description: string;
}
interface Testimonial {
  id: number;
  name: string;
  rating: number;
  comment: string;
  avatar: string | null;
}
interface LightboxItem {
  type: 'image' | 'video';
  src: string;
  title?: string;
}

// ── Lightbox Component ───────────────────────────────────────
function Lightbox({
  items,
  startIndex,
  onClose,
}: {
  items: LightboxItem[];
  startIndex: number;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(startIndex);
  const item = items[idx];

  const prev = () => setIdx((i) => (i - 1 + items.length) % items.length);
  const next = () => setIdx((i) => (i + 1) % items.length);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') next();
      if (e.key === 'ArrowRight') prev();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  return (
    <div
      className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center"
      onClick={onClose}
    >
      {/* Close */}
      <button
        className="absolute top-4 left-4 text-white bg-white/10 hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center z-10"
        onClick={onClose}
      >
        <Close className="w-5 h-5" />
      </button>

      {/* Counter */}
      {items.length > 1 && (
        <div className="absolute top-4 right-4 text-white/70 text-sm z-10">
          {idx + 1} / {items.length}
        </div>
      )}

      {/* Prev */}
      {items.length > 1 && (
        <button
          className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-white/10 hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center z-10"
          onClick={(e) => { e.stopPropagation(); prev(); }}
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      )}
      {items.length > 1 && (
        <button
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-white/10 hover:bg-white/20 rounded-full w-10 h-10 flex items-center justify-center z-10"
          onClick={(e) => { e.stopPropagation(); next(); }}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
      )}

      {/* Content */}
      <div
        className="max-w-4xl max-h-[90vh] w-full px-16 flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {item.type === 'image' ? (
          <img
            src={item.src}
            alt={item.title || ''}
            className="max-h-[85vh] max-w-full object-contain rounded-lg"
          />
        ) : (
          <>
            {item.title && (
              <p className="text-white font-bold mb-3 text-lg">{item.title}</p>
            )}
            <video
              key={item.src}
              src={item.src}
              controls
              autoPlay
              className="max-h-[80vh] w-full rounded-lg"
            />
          </>
        )}
      </div>

      {/* Thumbnails strip */}
      {items.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-2 px-4">
          {items.map((it, i) => (
            <button
              key={i}
              onClick={(e) => { e.stopPropagation(); setIdx(i); }}
              className={`w-12 h-9 rounded overflow-hidden border-2 flex-shrink-0 transition-all ${
                i === idx ? 'border-white scale-110' : 'border-white/30 opacity-60 hover:opacity-100'
              }`}
            >
              {it.type === 'image' ? (
                <img src={it.src} alt="" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                  <Play className="w-4 h-4 text-white" />
                </div>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Car Detail Page ──────────────────────────────────────────
function CarDetail({ car, onBack }: { car: Car; onBack: () => void }) {
  const [lightboxItems, setLightboxItems] = useState<LightboxItem[]>([]);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  // Build unified media array
  const allMedia: LightboxItem[] = [
    ...(car.image ? [{ type: 'image' as const, src: car.image, title: car.name }] : []),
    ...car.photos.map((p) => ({ type: 'image' as const, src: p.url, title: p.caption || car.name })),
    ...car.videos.map((v) => ({ type: 'video' as const, src: v.url, title: v.title })),
  ];

  const openLightbox = (index: number) => {
    setLightboxItems(allMedia);
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  // Cover photo index is 0, additional photos start at 1, videos after
  const photosStartIndex = car.image ? 1 : 0;
  const videosStartIndex = photosStartIndex + car.photos.length;

  return (
    <div dir="rtl" className="min-h-screen bg-gray-50" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {lightboxOpen && (
        <Lightbox items={lightboxItems} startIndex={lightboxIndex} onClose={() => setLightboxOpen(false)} />
      )}

      <header className="bg-[#0A3D91] text-white py-4 shadow-lg sticky top-0 z-50">
        <div className="container mx-auto px-4 flex items-center justify-between">
          <button
            onClick={onBack}
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg transition-colors"
          >
            <ArrowRight className="w-5 h-5" />
            <span>الرجوع للقائمة</span>
          </button>
          <h1 className="text-xl md:text-2xl font-bold">{car.name}</h1>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8">

            {/* ── Media Column ── */}
            <div className="space-y-4">
              {/* Cover photo */}
              <div
                className="relative cursor-pointer group overflow-hidden rounded-xl"
                onClick={() => openLightbox(0)}
              >
                <img
                  src={car.image || ''}
                  alt={car.name}
                  className="w-full h-72 object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/src/app/empty.png'; }}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 text-white text-sm bg-black/50 px-3 py-1 rounded-full transition-opacity">
                    عرض كبير
                  </span>
                </div>
                {allMedia.length > 1 && (
                  <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-1 rounded-full">
                    {allMedia.length} وسائط
                  </div>
                )}
              </div>

              {/* Additional photos + videos grid */}
              {(car.photos.length > 0 || car.videos.length > 0) && (
                <div>
                  <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-wider">معرض الوسائط</p>
                  <div className="grid grid-cols-3 gap-2">
                    {/* Additional photos */}
                    {car.photos.map((photo, i) => (
                      <div
                        key={`ph-${photo.id}`}
                        className="relative group cursor-pointer overflow-hidden rounded-lg"
                        onClick={() => openLightbox(photosStartIndex + i)}
                      >
                        <img
                          src={photo.url}
                          alt={photo.caption || `صورة ${i + 1}`}
                          className="w-full h-24 object-cover group-hover:scale-110 transition-transform duration-300"
                          onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/src/app/empty.png'; }}
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors rounded-lg" />
                      </div>
                    ))}

                    {/* Videos */}
                    {car.videos.map((video, i) => (
                      <div
                        key={`vid-${video.id}`}
                        className="relative group cursor-pointer overflow-hidden rounded-lg bg-gray-900"
                        onClick={() => openLightbox(videosStartIndex + i)}
                      >
                        <div className="w-full h-24 flex flex-col items-center justify-center gap-1 group-hover:bg-gray-700 transition-colors">
                          <div className="w-10 h-10 bg-white/10 group-hover:bg-white/20 rounded-full flex items-center justify-center transition-colors">
                            <Play className="w-5 h-5 text-white fill-white" />
                          </div>
                          <span className="text-white text-xs opacity-70 px-2 text-center line-clamp-1">{video.title}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Info Column ── */}
            <div className="flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-3xl font-bold text-gray-900">{car.name}</h2>
                  <div className="text-left">
                    <span className="block text-3xl font-bold text-[#0A3D91]">{car.pricePerDay}</span>
                    <span className="text-gray-500 text-sm">درهم / يوم</span>
                  </div>
                </div>

                <p className="text-gray-700 leading-relaxed mb-8 text-base">
                  {car.description || 'سيارة مميزة تجمع بين الأداء القوي والراحة الفائقة. مجهزة بأحدث تقنيات السلامة والرفاهية لضمان رحلة ممتعة وآمنة لك ولعائلتك.'}
                </p>

                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <Settings className="w-5 h-5 text-[#0A3D91]" />
                    <div>
                      <span className="block text-xs text-gray-500">ناقل الحركة</span>
                      <span className="font-bold text-gray-900 text-sm">{car.transmission}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <Users className="w-5 h-5 text-[#0A3D91]" />
                    <div>
                      <span className="block text-xs text-gray-500">عدد المقاعد</span>
                      <span className="font-bold text-gray-900 text-sm">{car.seats} مقاعد</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <Fuel className="w-5 h-5 text-[#0A3D91]" />
                    <div>
                      <span className="block text-xs text-gray-500">نوع الوقود</span>
                      <span className="font-bold text-gray-900 text-sm">{car.fuel}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-100">
                    <Car className="w-5 h-5 text-[#0A3D91]" />
                    <div>
                      <span className="block text-xs text-gray-500">سنة الصنع</span>
                      <span className="font-bold text-gray-900 text-sm">{car.year}</span>
                    </div>
                  </div>
                </div>
              </div>

              <a
                href={`https://wa.me/212661064033?text=مرحباً، أود الاستفسار عن السيارة: ${car.name}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full block text-center bg-[#0A3D91] text-white py-4 rounded-xl font-bold text-lg hover:bg-[#062a6b] transition-colors shadow-lg hover:shadow-xl"
              >
                تواصل معنا للحجز عبر واتساب
              </a>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

// ── Main App ─────────────────────────────────────────────────
export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [cars, setCars] = useState<Car[]>([]);
  const [features, setFeatures] = useState<Feature[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCar, setSelectedCar] = useState<Car | null>(null);
  const [carTypeFilter, setCarTypeFilter] = useState('');
  const [sortOption, setSortOption] = useState('');

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const [carsRes, featuresRes, testimonialsRes] = await Promise.all([
          fetch(`${API_BASE}get_cars.php`),
          fetch(`${API_BASE}get_features.php`),
          fetch(`${API_BASE}get_testimonials.php`),
        ]);
        const [carsData, featuresData, testimonialsData] = await Promise.all([
          carsRes.json(),
          featuresRes.json(),
          testimonialsRes.json(),
        ]);
        setCars(Array.isArray(carsData) ? carsData : []);
        setFeatures(Array.isArray(featuresData) ? featuresData : []);
        setTestimonials(Array.isArray(testimonialsData) ? testimonialsData : []);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Filter + sort
  let displayedCars = [...cars];
  if (carTypeFilter) {
    displayedCars = displayedCars.filter(
      (c) =>
        c.name.toLowerCase().includes(carTypeFilter.toLowerCase()) ||
        (c.brand && c.brand.toLowerCase() === carTypeFilter.toLowerCase())
    );
  }
  if (sortOption === 'price-asc') displayedCars.sort((a, b) => a.pricePerDay - b.pricePerDay);
  else if (sortOption === 'price-desc') displayedCars.sort((a, b) => b.pricePerDay - a.pricePerDay);
  else if (sortOption === 'seats') displayedCars.sort((a, b) => b.seats - a.seats);

  if (selectedCar) {
    return <CarDetail car={selectedCar} onBack={() => setSelectedCar(null)} />;
  }

  return (
    <div dir="rtl" className="min-h-screen bg-white" style={{ fontFamily: "'Cairo', sans-serif" }}>
      {showLogin && (
        <LoginPage
          onClose={() => setShowLogin(false)}
          onSuccess={() => (window.location.href = `${API_BASE}admin.php`)}
        />
      )}

      {/* ── Header ── */}
      <header className="sticky top-0 z-50 bg-[#0A3D91] text-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between" style={{ height: '80px' }}>
            {/* Logo */}
            <div className="flex items-center gap-3">
              <img src={logo} alt="Bachani" style={{ height: '60px', width: 'auto' }} className="object-contain brightness-0 invert" />
            </div>

            {/* WhatsApp + phones */}
            <div className="hidden md:flex items-center gap-4">
              <a
                href="https://wa.me/212661064033"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#25D366] transition-colors"
                title="واتساب"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </a>
              <a href="tel:0661064033" className="flex items-center gap-2 text-white hover:text-blue-200 transition-colors font-semibold">
                <Phone className="w-4 h-4" />
                <span dir="ltr">0661064033</span>
              </a>
              <a href="tel:0662748156" className="flex items-center gap-2 text-white hover:text-blue-200 transition-colors font-semibold">
                <Phone className="w-4 h-4" />
                <span dir="ltr">0662748156</span>
              </a>
            </div>

            {/* Login + hamburger */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowLogin(true)}
                className="hidden md:block px-5 py-2 rounded-lg bg-white text-[#0A3D91] hover:bg-blue-50 transition-colors font-semibold text-sm"
              >
                تسجيل الدخول للإدارة
              </button>
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden">
                {mobileMenuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="pb-4 border-t border-white/20 mt-2">
              <nav className="flex flex-col gap-4 mt-4">
                {[['#home','الرئيسية'],['#cars','السيارات'],['#offers','العروض'],['#about','من نحن'],['#contact','تواصل معنا']].map(([href,label]) => (
                  <a key={href} href={href} className="hover:text-blue-200 transition-colors" onClick={() => setMobileMenuOpen(false)}>{label}</a>
                ))}
                <div className="flex items-center gap-3 pt-2">
                  <a href="tel:0661064033" className="flex items-center gap-2 text-white font-semibold text-sm"><Phone className="w-4 h-4" /><span dir="ltr">0661064033</span></a>
                  <a href="tel:0662748156" className="flex items-center gap-2 text-white font-semibold text-sm"><Phone className="w-4 h-4" /><span dir="ltr">0662748156</span></a>
                </div>
                <button onClick={() => { setShowLogin(true); setMobileMenuOpen(false); }} className="px-5 py-2 rounded-lg bg-white text-[#0A3D91] font-semibold text-sm text-center">
                  تسجيل الدخول للإدارة
                </button>
              </nav>
            </div>
          )}
        </div>
      </header>

      {/* ── Hero ── */}
      <section id="home" className="relative h-[600px] md:h-[700px] flex items-center justify-center overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('src/assets/DSC_1258.JPG')` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A3D91]/90 to-[#0A3D91]/60" />
        </div>

        <div className="relative z-10 container mx-auto px-4 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">أفضل خدمات بيع وشراء السيارات بأفضل الأسعار</h1>
          <p className="text-xl md:text-2xl mb-10 opacity-90">اختر سيارتك الآن بسهولة وأمان</p>

          {/* Search/Filter box */}
          <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-2xl p-6 mt-12">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
                <Car className="w-5 h-5 text-[#0A3D91]" />
                <select
                  className="flex-1 bg-transparent outline-none text-gray-800 text-sm"
                  value={carTypeFilter}
                  onChange={(e) => setCarTypeFilter(e.target.value)}
                >
                  <option value="">جميع أنواع السيارات</option>
                  {['bmw','mercedes','audi','volkswagen','porsche','opel','mini','smart','maybach'].map((b) => (
                    <option key={b} value={b}>{b.toUpperCase()}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-3 bg-gray-50 rounded-lg px-4 py-3 border border-gray-200">
                <Settings className="w-5 h-5 text-[#0A3D91]" />
                <select
                  className="flex-1 bg-transparent outline-none text-gray-800 text-sm"
                  value={sortOption}
                  onChange={(e) => setSortOption(e.target.value)}
                >
                  <option value="">بدون ترتيب</option>
                  <option value="price-asc">السعر: من الأقل إلى الأعلى</option>
                  <option value="price-desc">السعر: من الأعلى إلى الأقل</option>
                  <option value="seats">عدد المقاعد</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Cars Grid ── */}
      <section id="cars" className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">السيارات المميزة</h2>
            <p className="text-xl text-gray-600">اختر من مجموعة واسعة من السيارات الحديثة</p>
          </div>

          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block w-12 h-12 border-4 border-[#0A3D91] border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-[#0A3D91] font-bold text-xl">جاري تحميل السيارات...</p>
            </div>
          ) : displayedCars.length === 0 ? (
            <div className="text-center py-20 text-gray-500 text-xl">لا توجد سيارات مطابقة لبحثك</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {displayedCars.map((car) => (
                <div key={car.id} className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-shadow flex flex-col group">
                  <div className="h-56 overflow-hidden relative">
                    <img
                      src={car.image || '/src/app/empty.png'}
                      alt={car.name}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/src/app/empty.png'; }}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {/* Media count badge */}
                    {(car.photos.length > 0 || car.videos.length > 0) && (
                      <div className="absolute bottom-2 right-2 flex gap-1">
                        {car.photos.length > 0 && (
                          <span className="bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                            📷 {car.photos.length + 1}
                          </span>
                        )}
                        {car.videos.length > 0 && (
                          <span className="bg-black/60 text-white text-xs px-2 py-0.5 rounded-full">
                            🎬 {car.videos.length}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="text-xl font-bold text-gray-900 mb-4">{car.name}</h3>
                    <div className="flex items-center justify-between mb-4 text-gray-600">
                      <div className="flex items-center gap-1.5">
                        <Settings className="w-4 h-4" />
                        <span className="text-sm">{car.transmission}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Users className="w-4 h-4" />
                        <span className="text-sm">{car.seats}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Fuel className="w-4 h-4" />
                        <span className="text-sm">{car.fuel}</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mb-6 mt-auto">
                      <div>
                        <span className="text-3xl font-bold text-[#0A3D91]">{car.pricePerDay}</span>
                        <span className="text-gray-600 mr-2 text-sm">درهم</span>
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedCar(car)}
                      className="w-full bg-[#0A3D91] text-white py-3 rounded-lg font-bold hover:bg-[#062a6b] transition-colors shadow-md"
                    >
                      المزيد من المعلومات
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Offers ── */}
      <section id="offers" className="py-20 bg-gradient-to-l from-[#0A3D91] to-[#1557b8] text-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-96 h-96 bg-white/10 rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl translate-x-1/2 translate-y-1/2" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <div className="inline-block bg-yellow-400 text-gray-900 px-6 py-2 rounded-full font-bold mb-6">عرض خاص - خصم حتى 30%</div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">عروض حصرية لفترة محدودة</h2>
            <p className="text-xl opacity-90">احجز الآن واستمتع بخصومات مذهلة على جميع الفئات</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[['20%','خصم على الحجز الأسبوعي','احجز لمدة أسبوع واحصل على خصم فوري'],
              ['30%','خصم على الحجز الشهري','وفر أكثر مع الحجوزات الطويلة'],
              ['15%','خصم للعملاء الجدد','مكافأة ترحيبية لجميع العملاء الجدد']].map(([pct,title,desc]) => (
              <div key={pct} className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 text-center border border-white/20">
                <div className="text-5xl font-bold mb-2">{pct}</div>
                <div className="text-xl mb-4">{title}</div>
                <p className="opacity-80">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

            {/* Why Choose Us Section */}
      {features.length > 0 && (
        <section id="about" className="py-20 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">لماذا تختارنا؟</h2>
              <p className="text-xl text-gray-600">نقدم لك أفضل تجربة في بيع وشراء السيارات</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <div key={index} className="text-center p-8 rounded-2xl bg-gradient-to-b from-gray-50 to-white shadow-lg hover:shadow-xl transition-shadow">
                  <div className="inline-flex items-center justify-center w-24 h-24 bg-gradient-to-br from-[#0A3D91] to-[#1557b8] text-white rounded-2xl mb-6 shadow-lg">
                    {/* Fallback si l'icone du backend n'est pas un composant React */}
                    <Zap className="w-12 h-12" /> 
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Testimonials ── */}
      {testimonials.length > 0 && (
        <section id="testimonials" className="py-20 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-bold text-gray-900 mb-4">آراء عملائنا</h2>
              <p className="text-xl text-gray-600">ماذا يقول عملاؤنا عن خدماتنا</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((t) => (
                <div key={t.id} className="p-8 rounded-2xl bg-white shadow-lg hover:shadow-xl transition-shadow flex flex-col">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-14 h-14 rounded-full bg-[#0A3D91] text-white flex items-center justify-center font-bold text-xl overflow-hidden">
                      {t.avatar ? (
                        <img src={t.avatar} alt={t.name} className="w-full h-full object-cover" />
                      ) : (
                        t.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900">{t.name}</h3>
                      <div className="flex">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i} className={`text-lg ${i < t.rating ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600 leading-relaxed mt-auto">{t.comment}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Footer ── */}
      <footer id="contact" className="bg-[#0A3D91] text-white pt-16 pb-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
            {/* Company */}
            <div>
              <div className="flex items-center gap-3 mb-6">
                <img src={logo} alt="Bachani" className="w-auto h-14 brightness-0 invert" />
              </div>
              <p className="opacity-80 leading-relaxed text-sm">نقدم أفضل خدمات بيع وشراء السيارات مع أسطول متنوع من السيارات الحديثة وأسعار منافسة</p>
            </div>

            {/* Links */}
            <div>
              <h3 className="text-xl font-bold mb-6">روابط سريعة</h3>
              <ul className="space-y-3 text-sm">
                {[['#home','الرئيسية'],['#cars','السيارات'],['#offers','العروض'],['#about','من نحن']].map(([h,l]) => (
                  <li key={h}><a href={h} className="hover:text-blue-200 transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-xl font-bold mb-6">تواصل معنا</h3>
              <ul className="space-y-4 text-sm">
                <li>
                  <a href="https://wa.me/212661064033" target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-2 hover:text-green-300 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                    </svg>
                    <span dir="ltr">واتساب: 0661064033</span>
                  </a>
                </li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /><span dir="ltr">0661064033</span></li>
                <li className="flex items-center gap-2"><Phone className="w-4 h-4" /><span dir="ltr">0662748156</span></li>
                <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /><span>خريبكة، المغرب</span></li>
              </ul>
            </div>

            {/* Social */}
            <div>
              <h3 className="text-xl font-bold mb-6">تابعنا</h3>
              <div className="flex gap-3">
                <a href="https://facebook.com/" target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#1877F2] transition-colors">
                  <Facebook className="w-5 h-5" />
                </a>
                <a href="https://www.instagram.com/auto_bachani/" target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-[#E1306C] transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="https://tiktok.com/" target="_blank" rel="noopener noreferrer"
                  className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center hover:bg-black transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                  </svg>
                </a>
              </div>
            </div>
          </div>

          <div className="border-t border-white/20 pt-8 text-center opacity-80 text-sm">
            <p>© 2026 بيع و شراء السيارات . جميع الحقوق محفوظة.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}