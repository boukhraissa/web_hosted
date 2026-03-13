import { useState } from 'react';
import { X, Car, Eye, EyeOff, ArrowRight, Phone, Lock, CheckCircle, Loader2 } from 'lucide-react';
import logo from '@/assets/logo.png';

interface LoginPageProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export default function LoginPage({ onClose, onSuccess }: LoginPageProps) {
  const [step, setStep] = useState<'identifier' | 'password' | 'success'>('identifier');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleIdentifierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError('يرجى إدخال اسم المستخدم');
      return;
    }
    setError('');
    setStep('password');
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('يرجى إدخال كلمة المرور');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('http://localhost/bachani_backend/api/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include', // ← important pour envoyer/recevoir le cookie de session
        body: JSON.stringify({ username: identifier, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setStep('success');
        setTimeout(() => {
          if (onSuccess) {
            onSuccess();
          } else {
            window.location.href = 'http://localhost/bachani_backend/api/admin.php';
          }
        }, 1200);
      } else {
        setError(data.error || 'اسم المستخدم أو كلمة المرور غير صحيحة');
      }
    } catch {
      setError('تعذّر الاتصال بالخادم. تحقق من تشغيل XAMPP.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="fixed inset-0 z-[100] flex items-center justify-center"
      style={{ fontFamily: "'Cairo', sans-serif" }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-[#0A3D91]/70 backdrop-blur-md"
        onClick={onClose}
      />

      {/* Floating particles decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full bg-white/5"
            style={{
              width: `${80 + i * 40}px`,
              height: `${80 + i * 40}px`,
              top: `${10 + i * 15}%`,
              left: `${5 + i * 16}%`,
              animation: `pulse ${2 + i * 0.5}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-md mx-4">
        <div
          className="bg-white rounded-3xl shadow-2xl overflow-hidden"
          style={{ boxShadow: '0 25px 80px rgba(10,61,145,0.35)' }}
        >

          {/* ── TOP BANNER ── */}
          <div className="relative bg-gradient-to-bl from-[#062a6b] via-[#0A3D91] to-[#1557b8] px-8 pt-10 pb-16 text-white text-center overflow-hidden">
            
            {/* Decorative circles */}
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-white/10 rounded-full" />
            <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-white/10 rounded-full" />
            <div className="absolute top-4 left-1/2 -translate-x-1/2 w-48 h-48 bg-white/5 rounded-full" />

            {/* Close button */}
            <button
              onClick={onClose}
              className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 transition-all duration-200 flex items-center justify-center border border-white/20"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Logo */}
            <div className="relative flex justify-center mb-5">
              <div className="w-20 h-20 bg-white/15 rounded-2xl flex items-center justify-center border border-white/20 backdrop-blur-sm">
                <img src={logo} alt="كراج" className="h-12 w-auto brightness-0 invert" />
              </div>
            </div>

            <h1 className="relative text-3xl font-bold mb-1 tracking-wide">
              {step === 'success' ? 'تم الدخول بنجاح!' : 'لوحة التحكم'}
            </h1>
            <p className="relative text-blue-200 text-sm">
              {step === 'identifier' && 'أدخل اسم المستخدم للمتابعة'}
              {step === 'password'   && 'أدخل كلمة المرور لإتمام الدخول'}
              {step === 'success'    && 'جاري تحويلك إلى لوحة التحكم...'}
            </p>

            {/* Step indicators */}
            {step !== 'success' && (
              <div className="relative flex items-center justify-center gap-2 mt-5">
                <div className={`h-2 rounded-full transition-all duration-500 ${step === 'identifier' ? 'w-10 bg-white' : 'w-6 bg-white/40'}`} />
                <div className={`h-2 rounded-full transition-all duration-500 ${step === 'password' ? 'w-10 bg-white' : 'w-6 bg-white/40'}`} />
              </div>
            )}
          </div>

          {/* ── CARD BODY ── */}
          <div className="bg-white rounded-3xl -mt-6 px-8 pt-8 pb-10 relative">

            {/* ── SUCCESS STATE ── */}
            {step === 'success' && (
              <div className="flex flex-col items-center justify-center py-6 gap-4">
                <div className="w-20 h-20 rounded-full bg-green-50 flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-green-500" strokeWidth={1.5} />
                </div>
                <p className="text-gray-600 text-center">مرحباً، <span className="font-bold text-[#0A3D91]">{identifier}</span>!</p>
                <div className="flex gap-1 mt-2">
                  {[0,1,2].map(i => (
                    <div
                      key={i}
                      className="w-2 h-2 bg-[#0A3D91] rounded-full animate-bounce"
                      style={{ animationDelay: `${i * 0.15}s` }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* ── STEP 1: identifier ── */}
            {step === 'identifier' && (
              <form onSubmit={handleIdentifierSubmit} noValidate>
                <p className="text-gray-400 text-xs mb-6 text-center tracking-wider uppercase">
                  الخطوة ١ من ٢
                </p>

                <label className="block text-gray-700 font-semibold mb-2 text-sm">
                  اسم المستخدم
                </label>
                <div className={`flex items-center gap-3 bg-gray-50 border-2 rounded-xl px-4 py-3.5 transition-all duration-200 ${error ? 'border-red-400 bg-red-50' : 'border-gray-200 focus-within:border-[#0A3D91] focus-within:bg-blue-50/30'}`}>
                  <Phone className={`w-5 h-5 flex-shrink-0 transition-colors ${error ? 'text-red-400' : 'text-[#0A3D91]'}`} />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => { setIdentifier(e.target.value); setError(''); }}
                    placeholder="admin"
                    className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400 text-base"
                    dir="ltr"
                    autoFocus
                  />
                </div>

                {error && (
                  <div className="flex items-center gap-2 mt-2">
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                    <p className="text-red-500 text-sm">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full mt-6 bg-gradient-to-l from-[#0A3D91] to-[#1557b8] hover:from-[#062a6b] hover:to-[#0A3D91] text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 text-base shadow-lg shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-0.5 active:translate-y-0"
                >
                  التالي
                  <ArrowRight className="w-5 h-5 rotate-180" />
                </button>
              </form>
            )}

            {/* ── STEP 2: password ── */}
            {step === 'password' && (
              <form onSubmit={handlePasswordSubmit} noValidate>
                <p className="text-gray-400 text-xs mb-4 text-center tracking-wider uppercase">
                  الخطوة ٢ من ٢
                </p>

                {/* Identifier recap pill */}
                <div className="flex items-center justify-center gap-2 mb-6">
                  <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5">
                    <div className="w-2 h-2 bg-[#0A3D91] rounded-full" />
                    <span className="text-[#0A3D91] font-semibold text-sm" dir="ltr">{identifier}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setStep('identifier'); setError(''); }}
                    className="text-gray-400 hover:text-[#0A3D91] text-xs hover:underline transition-colors"
                  >
                    تعديل
                  </button>
                </div>

                <label className="block text-gray-700 font-semibold mb-2 text-sm">
                  كلمة المرور
                </label>
                <div className={`flex items-center gap-3 bg-gray-50 border-2 rounded-xl px-4 py-3.5 transition-all duration-200 ${error ? 'border-red-400 bg-red-50' : 'border-gray-200 focus-within:border-[#0A3D91] focus-within:bg-blue-50/30'}`}>
                  <Lock className={`w-5 h-5 flex-shrink-0 transition-colors ${error ? 'text-red-400' : 'text-[#0A3D91]'}`} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    placeholder="••••••••"
                    className="flex-1 bg-transparent outline-none text-gray-800 placeholder-gray-400 text-base tracking-widest"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-gray-400 hover:text-[#0A3D91] transition-colors p-0.5"
                    aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>

                {error && (
                  <div className="flex items-center gap-2 mt-2 p-3 bg-red-50 border border-red-100 rounded-lg">
                    <div className="w-1.5 h-1.5 bg-red-500 rounded-full flex-shrink-0" />
                    <p className="text-red-600 text-sm">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-6 bg-gradient-to-l from-[#0A3D91] to-[#1557b8] hover:from-[#062a6b] hover:to-[#0A3D91] disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 text-base shadow-lg shadow-blue-200 hover:shadow-blue-300 hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-not-allowed disabled:shadow-none disabled:translate-y-0"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      جاري التحقق...
                    </>
                  ) : (
                    <>
                      <Car className="w-5 h-5" />
                      تسجيل الدخول
                    </>
                  )}
                </button>

                {/* Divider */}
                <div className="flex items-center gap-3 my-5">
                  <div className="flex-1 h-px bg-gray-100" />
                  <span className="text-gray-300 text-xs">أو</span>
                  <div className="flex-1 h-px bg-gray-100" />
                </div>

                <button
                  type="button"
                  onClick={() => { setStep('identifier'); setError(''); setPassword(''); }}
                  className="w-full py-3 rounded-xl border-2 border-gray-200 text-gray-600 hover:border-[#0A3D91] hover:text-[#0A3D91] font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <ArrowRight className="w-4 h-4" />
                  العودة للخطوة السابقة
                </button>
              </form>
            )}

          </div>
        </div>

        {/* Bottom note */}
        {step !== 'success' && (
          <p className="text-center text-white/60 text-xs mt-4">
            هذه الصفحة مخصصة للمسؤولين فقط
          </p>
        )}
      </div>
    </div>
  );
}