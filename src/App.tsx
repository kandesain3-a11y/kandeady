import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Home, 
  Package, 
  Wrench, 
  MessageSquare, 
  ShoppingCart, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Clock, 
  Calendar, 
  User, 
  Lock, 
  Eye, 
  EyeOff,
  ChevronRight,
  Search,
  Filter,
  Plus,
  Trash2,
  Edit,
  Download,
  CheckCircle2,
  Phone,
  MapPin,
  Info,
  Star,
  PlusCircle,
  FileText,
  Globe,
  ShieldCheck
} from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { INITIAL_SETTINGS, INITIAL_CATEGORIES, INITIAL_PRODUCTS } from './constants';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, User as FirebaseUser, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, query, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, auth, isFirebaseEnabled } from './firebase';
import { Category, Product, ServiceRequest, Testimonial, AppSettings } from './types';

// --- Error Handling ---
enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  // In a real app, we might show a toast here
}

// --- Components ---

const Header = ({ cartCount, onCartClick, settings }: { cartCount: number, onCartClick: () => void, settings: AppSettings }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <header className="glass sticky top-0 z-50 px-2 sm:px-4 py-3 flex justify-between items-center shadow-md overflow-x-hidden">
      <div className="flex items-center gap-2 sm:gap-6">
        <Link to="/" className="flex items-center gap-2 shrink-0">
          <img src={settings.logo} alt="Logo" className="h-7 sm:h-8 w-auto" referrerPolicy="no-referrer" />
          <span className="font-bold text-sm sm:text-xl tracking-tighter text-blue-900">{settings.name}</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-4 border-l border-blue-100 pl-2 sm:pl-6">
          <div className="flex flex-col text-[8px] sm:text-[10px] font-medium text-blue-900 leading-tight">
            <div className="flex items-center gap-1">
              <Calendar size={8} className="sm:w-[10px] sm:h-[10px]" />
              <span className="whitespace-nowrap">{format(time, 'EEEE, d MMM yyyy', { locale: id })}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock size={8} className="sm:w-[10px] sm:h-[10px]" />
              <span>{format(time, 'HH:mm:ss')}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1 bg-green-100 text-green-700 rounded-full text-[8px] sm:text-[10px] font-bold uppercase tracking-wider shrink-0">
            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-green-500 rounded-full animate-pulse-soft"></span>
            Online
          </div>
        </div>
      </div>

      <button 
        onClick={onCartClick}
        className="relative p-1.5 sm:p-2 bg-blue-600 text-white rounded-lg sm:rounded-xl hover:bg-blue-700 transition-all shadow-lg shrink-0"
      >
        <ShoppingCart size={16} className="sm:w-5 sm:h-5" />
        {cartCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-[8px] sm:text-[10px] font-bold w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center border-2 border-white">
            {cartCount}
          </span>
        )}
      </button>
    </header>
  );
};

const Navbar = ({ isAdmin, onLogout, settings }: { isAdmin: boolean, onLogout: () => Promise<void>, settings: AppSettings }) => {
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = isAdmin ? [
    { name: 'Produk', path: '/admin/products', icon: Package },
    { name: 'Kategori', path: '/admin/categories', icon: Filter },
    { name: 'Layanan', path: '/admin/services', icon: Wrench },
    { name: 'Pengaturan', path: '/admin/settings', icon: Settings },
  ] : [
    { name: 'Beranda', path: '/shop', icon: Home },
    { name: 'Produk', path: '/shop/products', icon: Package },
    { name: 'Layanan', path: '/shop/services', icon: Wrench },
    { name: 'Testimoni', path: '/shop/testimonials', icon: MessageSquare },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 md:top-0 md:bottom-auto md:left-0 md:h-screen md:w-20 lg:w-64 glass z-40 flex md:flex-col justify-around md:justify-start items-center p-2 md:p-4 gap-4">
      <div className="hidden md:flex flex-col items-center mb-8">
        <img src={settings.logo} alt="Logo" className="w-12 h-12 mb-2" referrerPolicy="no-referrer" />
        <span className="text-[10px] font-bold text-blue-900 lg:text-sm lg:block hidden">{settings.name}</span>
      </div>

      {navItems.map((item) => (
        <Link
          key={item.path}
          to={item.path}
          className={`flex flex-col lg:flex-row items-center gap-1 lg:gap-3 p-2 lg:px-4 lg:py-3 rounded-xl transition-all w-full lg:justify-start ${
            location.pathname === item.path 
              ? 'bg-blue-600 text-white shadow-lg' 
              : 'text-blue-900 hover:bg-blue-50'
          }`}
        >
          <item.icon size={20} />
          <span className="text-[10px] lg:text-sm font-medium">{item.name}</span>
        </Link>
      ))}

      <button
        onClick={onLogout}
        className="flex flex-col lg:flex-row items-center gap-1 lg:gap-3 p-2 lg:px-4 lg:py-3 rounded-xl text-red-600 hover:bg-red-50 transition-all w-full lg:justify-start mt-auto"
      >
        <LogOut size={20} />
        <span className="text-[10px] lg:text-sm font-medium">Logout</span>
      </button>
    </nav>
  );
};

// --- Pages ---

const LandingPage = ({ settings }: { settings: AppSettings }) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-800 to-orange-500 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-500/20 rounded-full blur-3xl animate-pulse"></div>

      {/* Admin Login in top right */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-20">
        <Link to="/login" className="glass px-3 py-2 sm:px-6 sm:py-3 rounded-xl sm:rounded-2xl flex items-center gap-1 sm:gap-2 text-white font-bold hover:bg-white/20 transition-all text-xs sm:text-base">
          <User size={16} className="sm:w-5 sm:h-5" />
          <span>Admin</span>
        </Link>
      </div>

      <div className="z-10 text-center mb-12">
        <motion.img 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          src={settings.logo} 
          alt="Logo" 
          className="w-32 h-32 mx-auto mb-6 drop-shadow-2xl" 
          referrerPolicy="no-referrer"
        />
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl font-black text-white tracking-tighter mb-2"
        >
          {settings.name}
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-blue-100 text-lg font-medium italic"
        >
          "{settings.slogan}"
        </motion.p>
      </div>

      <div className="w-full max-w-md z-10">
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Link to="/shop" className="glass p-10 rounded-3xl flex flex-col items-center gap-4 hover:bg-white/20 transition-all group">
            <div className="w-20 h-20 bg-white/20 rounded-2xl flex items-center justify-center group-hover:bg-blue-500 transition-colors">
              <ShoppingCart className="text-white" size={40} />
            </div>
            <div className="text-center">
              <h3 className="text-3xl font-bold text-white">Buka Toko</h3>
              <p className="text-blue-100">Lihat katalog & pesan layanan</p>
            </div>
          </Link>
        </motion.div>
      </div>

      <div className="mt-16 text-white/70 text-sm flex flex-col items-center gap-2 z-10">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex items-center gap-1">
            <MapPin size={14} />
            {settings.address}
          </div>
          <div className="flex items-center gap-1">
            <Phone size={14} />
            {settings.whatsapp}
          </div>
        </div>
      </div>
    </div>
  );
};

const LoginPage = ({ onManualLogin, settings }: { onManualLogin: () => void, settings: AppSettings }) => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    // Revert to hardcoded check
    if (username === 'Admin' && password === 'Win2026') {
      onManualLogin();
      navigate('/admin/products');
    } else if (isFirebaseEnabled && auth) {
      try {
        // Also allow real Firebase Email login if they use it
        await signInWithEmailAndPassword(auth, username, password);
        navigate('/admin/products');
      } catch (err: any) {
        setError('Username/Email atau password salah!');
      }
    } else {
      setError('Username atau password salah!');
    }
  };

  const handleGoogleLogin = async () => {
    if (!isFirebaseEnabled || !auth) {
      setError('Login Google tidak tersedia (Firebase tidak aktif).');
      return;
    }
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      navigate('/admin/products');
    } catch (err: any) {
      setError('Google Login gagal: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-blue-700 flex items-center justify-center p-6">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass p-8 rounded-3xl w-full max-w-md shadow-2xl"
      >
        <div className="text-center mb-8">
          <img src={settings.logo} alt="Logo" className="w-20 h-20 mx-auto mb-4" referrerPolicy="no-referrer" />
          <h2 className="text-3xl font-bold text-white">Admin Login</h2>
          <p className="text-blue-200">Silakan masuk untuk mengelola toko</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-blue-100 text-sm font-medium mb-2">Username / Email</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300" size={20} />
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-10 pr-4 text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Admin"
              />
            </div>
          </div>

          <div>
            <label className="block text-blue-100 text-sm font-medium mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-300" size={20} />
              <input 
                type={showPassword ? 'text' : 'password'} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/10 border border-white/20 rounded-xl py-3 pl-10 pr-12 text-white placeholder-blue-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="••••••••"
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-300 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {error && <p className="text-red-400 text-sm text-center">{error}</p>}

          <button type="submit" className="btn-secondary w-full py-4 text-lg font-bold">
            Masuk Sekarang
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/10"></div></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-blue-800 px-2 text-blue-300">Atau</span></div>
          </div>

          <button 
            type="button"
            onClick={handleGoogleLogin}
            className="w-full py-4 rounded-xl bg-white text-blue-900 font-bold flex items-center justify-center gap-3 hover:bg-blue-50 transition-all"
          >
            <img src="https://www.gstatic.com/firebase/explore/images/google-logo.svg" alt="Google" className="w-5 h-5" />
            Masuk dengan Google
          </button>
        </form>

        <button 
          onClick={() => navigate('/')}
          className="mt-6 text-blue-300 hover:text-white text-sm w-full text-center"
        >
          Kembali ke Menu Utama
        </button>
      </motion.div>
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [services, setServices] = useState<ServiceRequest[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [settings, setSettings] = useState<AppSettings>(INITIAL_SETTINGS);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isManualAdmin, setIsManualAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const isAdmin = !!user || isManualAdmin;

  useEffect(() => {
    if (isFirebaseEnabled && auth && db) {
      const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
        setUser(user);
        setLoading(false);
      });

      // Real-time listeners
      const qProducts = query(collection(db, 'products'));
      const unsubscribeProducts = onSnapshot(qProducts, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(data.length > 0 ? data : INITIAL_PRODUCTS);
      }, (err) => handleFirestoreError(err, OperationType.LIST, 'products'));

      const qCategories = query(collection(db, 'categories'));
      const unsubscribeCategories = onSnapshot(qCategories, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
        setCategories(data.length > 0 ? data : INITIAL_CATEGORIES);
      }, (err) => handleFirestoreError(err, OperationType.LIST, 'categories'));

      const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'app'), (snapshot) => {
        if (snapshot.exists()) {
          setSettings(snapshot.data() as AppSettings);
        }
      }, (err) => {
        console.warn("Settings could not be loaded from Firestore, using defaults.");
      });

      return () => {
        unsubscribeAuth();
        unsubscribeProducts();
        unsubscribeCategories();
        unsubscribeSettings();
      };
    } else {
      // Local Storage Fallback
      setLoading(false);
      const localProducts = localStorage.getItem('products');
      setProducts(localProducts ? JSON.parse(localProducts) : INITIAL_PRODUCTS);
      
      const localCategories = localStorage.getItem('categories');
      setCategories(localCategories ? JSON.parse(localCategories) : INITIAL_CATEGORIES);
      
      const localSettings = localStorage.getItem('settings');
      setSettings(localSettings ? JSON.parse(localSettings) : INITIAL_SETTINGS);
      
      const localTestimonials = localStorage.getItem('testimonials');
      setTestimonials(localTestimonials ? JSON.parse(localTestimonials) : []);

      const localServices = localStorage.getItem('serviceRequests');
      setServices(localServices ? JSON.parse(localServices) : []);
    }
  }, []);

  useEffect(() => {
    if (!isAdmin) {
      if (isFirebaseEnabled) setServices([]);
      return;
    }

    if (isFirebaseEnabled && db) {
      const qServices = query(collection(db, 'serviceRequests'), orderBy('createdAt', 'desc'));
      const unsubscribeServices = onSnapshot(qServices, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        setServices(data);
      }, (err) => {
        if (!(err instanceof Error && err.message.includes('permission'))) {
          handleFirestoreError(err, OperationType.LIST, 'serviceRequests');
        }
      });

      return () => unsubscribeServices();
    }
  }, [user, isManualAdmin]);

  useEffect(() => {
    if (isFirebaseEnabled && db) {
      const q = query(collection(db, 'testimonials'), orderBy('date', 'desc'));
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Testimonial));
        setTestimonials(data);
      }, (err) => handleFirestoreError(err, OperationType.LIST, 'testimonials'));
      return () => unsubscribe();
    }
  }, []);
  const [cart, setCart] = useState<Product[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (product: Product) => {
    setCart([...cart, product]);
    setIsCartOpen(true);
  };

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const handleLogout = async () => {
    if (isFirebaseEnabled && auth) {
      await signOut(auth);
    }
    setIsManualAdmin(false);
    // Use window.location.href to ensure a clean state if needed, 
    // but navigate is usually enough.
    window.location.href = '/';
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage settings={settings} />} />
        <Route path="/login" element={<LoginPage onManualLogin={() => setIsManualAdmin(true)} settings={settings} />} />
        
        {/* Customer Routes */}
        <Route path="/shop/*" element={
          <div className="min-h-screen bg-slate-50 pb-20 md:pb-0 md:pl-20 lg:pl-64">
            <Header cartCount={cart.length} onCartClick={() => setIsCartOpen(true)} settings={settings} />
            <Navbar isAdmin={false} onLogout={handleLogout} settings={settings} />
            <main className="p-4 md:p-8 max-w-7xl mx-auto">
              <Routes>
                <Route path="/" element={<HomeShop settings={settings} />} />
                <Route path="/products" element={
                  <ProductCatalog 
                    products={products} 
                    categories={categories} 
                    onAddToCart={addToCart}
                  />
                } />
                <Route path="/services" element={<ServiceForm settings={settings} onAddService={(s) => setServices([s, ...services])} />} />
                <Route path="/testimonials" element={<Testimonials testimonials={testimonials} onAddTestimonial={(t) => setTestimonials([t, ...testimonials])} />} />
                <Route path="*" element={<Navigate to="/shop" />} />
              </Routes>
            </main>

            {/* Global Cart Drawer */}
            <AnimatePresence>
              {isCartOpen && (
                <>
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setIsCartOpen(false)}
                    className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100]"
                  />
                  <motion.div 
                    initial={{ x: '100%' }}
                    animate={{ x: 0 }}
                    exit={{ x: '100%' }}
                    className="fixed top-0 right-0 h-full w-full max-w-md bg-white z-[110] shadow-2xl flex flex-col"
                  >
                    <div className="p-6 border-b flex justify-between items-center">
                      <h3 className="text-2xl font-bold text-blue-900">Keranjang Belanja</h3>
                      <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-all">
                        <X size={24} />
                      </button>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                      {cart.length === 0 ? (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4">
                          <ShoppingCart size={64} strokeWidth={1} />
                          <p>Keranjang Anda masih kosong</p>
                        </div>
                      ) : (
                        cart.map((item, idx) => (
                          <div key={idx} className="flex gap-4 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                            <img src={item.image} alt={item.name} className="w-16 h-16 rounded-xl object-cover" referrerPolicy="no-referrer" />
                            <div className="flex-1">
                              <h5 className="font-bold text-blue-900 text-sm">{item.name}</h5>
                              <p className="text-xs text-slate-500">Qty: 1</p>
                            </div>
                            <button 
                              onClick={() => removeFromCart(idx)}
                              className="text-red-500 hover:bg-red-50 p-2 rounded-lg h-fit"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>

                    {cart.length > 0 && (
                      <div className="p-6 border-t bg-slate-50 space-y-4">
                        <div className="space-y-3">
                          <input type="text" placeholder="Nama Lengkap" className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none" />
                          <textarea placeholder="Alamat Lengkap" rows={2} className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-500 outline-none"></textarea>
                        </div>
                        <button 
                          onClick={() => {
                            const message = `Halo WIN CCTV, saya ingin memesan:\n\n${cart.map(item => `- ${item.name}`).join('\n')}\n\nTerima kasih!`;
                            window.open(`https://wa.me/${INITIAL_SETTINGS.whatsapp}?text=${encodeURIComponent(message)}`);
                          }}
                          className="btn-primary w-full py-4 font-bold text-lg flex items-center justify-center gap-2"
                        >
                          <ShoppingCart size={20} /> Checkout via WhatsApp
                        </button>
                      </div>
                    )}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        } />

        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <div className="min-h-screen bg-slate-50 pb-20 md:pb-0 md:pl-20 lg:pl-64">
            <Header cartCount={0} onCartClick={() => {}} settings={settings} />
            <Navbar isAdmin={true} onLogout={handleLogout} settings={settings} />
            <main className="p-4 md:p-8 max-w-7xl mx-auto">
              <Routes>
                <Route path="/products" element={<AdminProducts products={products} setProducts={setProducts} categories={categories} />} />
                <Route path="/categories" element={<AdminCategories categories={categories} setCategories={setCategories} />} />
                <Route path="/services" element={<AdminServices services={services} setServices={setServices} settings={settings} />} />
                <Route path="/settings" element={<AdminSettings globalSettings={settings} />} />
                <Route path="*" element={<Navigate to="/admin/products" />} />
              </Routes>
            </main>
          </div>
        } />
      </Routes>
    </Router>
  );
}

// --- Placeholder Components ---

const HomeShop = ({ settings }: { settings: AppSettings }) => (
  <div className="space-y-12">
    <section className="relative rounded-3xl overflow-hidden h-[400px] flex items-center p-8 md:p-16">
      <div className="absolute inset-0 z-0">
        <img src="https://picsum.photos/seed/cctv-hero/1200/600" alt="Hero" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/90 to-transparent"></div>
      </div>
      <div className="relative z-10 max-w-2xl text-white">
        <motion.h2 
          initial={{ x: -50, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className="text-4xl md:text-6xl font-black mb-4 leading-tight"
        >
          Keamanan Anda Adalah Prioritas Kami
        </motion.h2>
        <p className="text-blue-100 text-lg mb-8">
          Pasang CCTV berkualitas dengan layanan profesional di seluruh Bali.
        </p>
        <div className="flex gap-4">
          <Link to="/shop/products" className="btn-secondary">Lihat Produk</Link>
          <Link to="/shop/services" className="bg-white/10 backdrop-blur-md border border-white/20 px-6 py-2 rounded-lg hover:bg-white/20 transition-all">Hubungi Kami</Link>
        </div>
      </div>
    </section>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div className="glass p-8 rounded-3xl bg-blue-600 text-white">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Info size={24} /> Visi
        </h3>
        <p className="leading-relaxed opacity-90">
          Menjadi penyedia solusi keamanan terdepan di Bali dengan memberikan layanan CCTV yang berkualitas, inovatif, dan berorientasi pada kepuasan pelanggan.
        </p>
      </div>
      <div className="glass p-8 rounded-3xl bg-orange-500 text-white">
        <h3 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <Info size={24} /> Misi
        </h3>
        <ul className="space-y-2 opacity-90 list-disc pl-5">
          <li>Menyediakan produk CCTV berkualitas tinggi dengan harga kompetitif.</li>
          <li>Memberikan layanan instalasi profesional dan efisien.</li>
          <li>Menyediakan layanan maintenance yang responsif dan berkelanjutan.</li>
          <li>Membangun hubungan jangka panjang dengan pelanggan melalui pelayanan yang jujur dan transparan.</li>
        </ul>
      </div>
    </div>

    <section>
      <h3 className="text-3xl font-bold text-blue-900 mb-8">Layanan Kami</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: 'Penjualan & Instalasi', icon: Package, link: '/shop/products', desc: 'Produk CCTV terbaik dengan paket instalasi lengkap.' },
          { title: 'Maintenance / Perbaikan', icon: Wrench, link: '/shop/services', desc: 'Perawatan rutin dan perbaikan sistem CCTV Anda.' },
          { title: 'Jasa Instalasi', icon: CheckCircle2, link: '/shop/services', desc: 'Jasa pasang untuk perangkat yang sudah Anda miliki.' },
        ].map((item) => (
          <Link key={item.title} to={item.link} className="bg-white p-6 rounded-2xl shadow-sm hover:shadow-xl transition-all border border-blue-50 group">
            <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <item.icon size={24} />
            </div>
            <h4 className="text-xl font-bold text-blue-900 mb-2">{item.title}</h4>
            <p className="text-slate-500 text-sm mb-4">{item.desc}</p>
            <div className="flex items-center text-blue-600 font-bold text-sm">
              Selengkapnya <ChevronRight size={16} />
            </div>
          </Link>
        ))}
      </div>
    </section>
  </div>
);

const ProductCatalog = ({ 
  products, 
  categories, 
  onAddToCart
}: { 
  products: Product[], 
  categories: Category[],
  onAddToCart: (p: Product) => void
}) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'categories' | 'products'>('products');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const filteredProducts = products.filter(p => 
    (selectedCategory === 'all' || p.categoryId === selectedCategory) &&
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <h2 className="text-3xl font-bold text-blue-900">Katalog Produk</h2>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setViewMode('categories')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${viewMode === 'categories' ? 'bg-blue-600 text-white' : 'bg-white text-blue-900'}`}
          >
            Kategori
          </button>
          <button 
            onClick={() => setViewMode('products')}
            className={`px-4 py-2 rounded-lg font-medium transition-all ${viewMode === 'products' ? 'bg-blue-600 text-white' : 'bg-white text-blue-900'}`}
          >
            Semua Produk
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Cari produk..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          <button 
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedCategory === 'all' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
          >
            Semua
          </button>
          {categories.map(cat => (
            <button 
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${selectedCategory === cat.id ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 border border-slate-200'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'categories' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {categories.map(cat => (
            <div key={cat.id} className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <Package size={32} />
              </div>
              <h3 className="text-2xl font-bold text-blue-900 mb-2">{cat.name}</h3>
              <p className="text-slate-500 mb-6">{cat.description}</p>
              <button 
                onClick={() => { setSelectedCategory(cat.id); setViewMode('products'); }}
                className="text-blue-600 font-bold flex items-center gap-1 hover:gap-2 transition-all"
              >
                Lihat Produk <ChevronRight size={18} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(product => (
            <motion.div 
              layout
              key={product.id} 
              className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-2xl transition-all group flex flex-col"
            >
              <div className="relative h-48 overflow-hidden">
                <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" referrerPolicy="no-referrer" />
                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full text-[10px] font-bold text-blue-900 uppercase">
                  {categories.find(c => c.id === product.categoryId)?.name}
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h4 className="text-lg font-bold text-blue-900 mb-4 line-clamp-2">{product.name}</h4>
                <div className="mt-auto space-y-2">
                  <button 
                    onClick={() => setSelectedProduct(product)}
                    className="w-full py-2 rounded-xl border border-blue-100 text-blue-600 font-bold text-sm hover:bg-blue-50 transition-all"
                  >
                    Lihat Detail
                  </button>
                  <button 
                    onClick={() => onAddToCart(product)}
                    className="w-full py-2 rounded-xl bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
                  >
                    <ShoppingCart size={16} /> Masukkan Keranjang
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProduct(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-0 w-full max-w-2xl shadow-2xl relative z-10 overflow-hidden"
            >
              <div className="flex flex-col md:flex-row">
                <div className="md:w-1/2 h-64 md:h-auto relative">
                  <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <button 
                    onClick={() => setSelectedProduct(null)}
                    className="absolute top-4 left-4 p-2 bg-white/80 backdrop-blur-md rounded-full text-slate-800 hover:bg-white transition-all md:hidden"
                  >
                    <X size={20} />
                  </button>
                </div>
                <div className="md:w-1/2 p-8 flex flex-col">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold text-blue-900 leading-tight">{selectedProduct.name}</h3>
                    <button 
                      onClick={() => setSelectedProduct(null)}
                      className="p-2 hover:bg-slate-100 rounded-full transition-all hidden md:block"
                    >
                      <X size={20} />
                    </button>
                  </div>
                  
                  <div className="space-y-6 flex-1">
                    <div>
                      <h5 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Spesifikasi</h5>
                      <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{selectedProduct.specs}</p>
                    </div>
                    
                    <div>
                      <h5 className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">Isi Paket</h5>
                      <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">{selectedProduct.packageContent}</p>
                    </div>
                  </div>

                  <div className="mt-8 flex gap-3">
                    <button 
                      onClick={() => { onAddToCart(selectedProduct!); setSelectedProduct(null); }}
                      className="flex-1 btn-primary py-3 flex items-center justify-center gap-2"
                    >
                      <ShoppingCart size={18} /> Masukkan Keranjang
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};

const ServiceForm = ({ onAddService, settings }: { onAddService: (s: ServiceRequest) => void, settings: AppSettings }) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    whatsapp: '',
    type: 'Maintenance' as 'Maintenance' | 'Jasa Instalasi',
    description: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isFirebaseEnabled && db) {
        await addDoc(collection(db, 'serviceRequests'), {
          name: formData.name,
          address: formData.address,
          whatsapp: formData.whatsapp,
          type: formData.type,
          description: formData.description,
          status: 'Pending',
          date: new Date().toISOString(),
          createdAt: serverTimestamp()
        });
      } else {
        const newService = {
          id: Date.now().toString(),
          ...formData,
          status: 'Pending' as const,
          date: new Date().toISOString(),
          createdAt: new Date().toISOString()
        };
        const updated = [newService, ...JSON.parse(localStorage.getItem('serviceRequests') || '[]')];
        localStorage.setItem('serviceRequests', JSON.stringify(updated));
        onAddService(newService as any);
      }
      
      const message = `Halo Admin ${settings.name},\n\nSaya ingin mengajukan layanan:\n- Jenis: ${formData.type}\n- Nama: ${formData.name}\n- Alamat: ${formData.address}\n- WhatsApp: ${formData.whatsapp}\n- Keterangan: ${formData.description}\n\nMohon segera diproses. Terima kasih.`;
      window.open(`https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`, '_blank');
      
      setFormData({ name: '', address: '', whatsapp: '', type: 'Maintenance', description: '' });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'serviceRequests');
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-black text-blue-900 mb-4 tracking-tighter">Layanan Profesional</h2>
        <p className="text-slate-500">Kami siap membantu kebutuhan sistem keamanan Anda dengan teknisi berpengalaman.</p>
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white p-8 rounded-3xl shadow-xl border border-blue-50"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-blue-900">Nama Lengkap</label>
              <input 
                required
                type="text" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="Contoh: Budi Santoso"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-bold text-blue-900">Nomor WhatsApp</label>
              <input 
                required
                type="tel" 
                value={formData.whatsapp}
                onChange={e => setFormData({...formData, whatsapp: e.target.value})}
                className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="628123456789"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-blue-900">Alamat / Perusahaan</label>
            <textarea 
              required
              rows={2}
              value={formData.address}
              onChange={e => setFormData({...formData, address: e.target.value})}
              className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="Alamat lengkap lokasi pemasangan/perbaikan"
            ></textarea>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-blue-900">Jenis Layanan</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {['Maintenance', 'Jasa Instalasi'].map(type => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({...formData, type: type as any})}
                  className={`p-4 rounded-2xl font-bold text-sm border transition-all ${
                    formData.type === type 
                      ? 'bg-blue-600 text-white border-blue-600 shadow-lg' 
                      : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-blue-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-blue-900">Keterangan</label>
            <textarea 
              required
              rows={4}
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 focus:ring-2 focus:ring-blue-500 outline-none transition-all"
              placeholder="Jelaskan detail masalah atau kebutuhan Anda..."
            ></textarea>
          </div>

          <button type="submit" className="btn-primary w-full py-5 text-lg font-bold flex items-center justify-center gap-3">
            Kirim Permintaan via WhatsApp <ChevronRight size={24} />
          </button>
        </form>
      </motion.div>
    </div>
  );
};

const Testimonials = ({ testimonials, onAddTestimonial }: { testimonials: Testimonial[], onAddTestimonial: (t: Testimonial) => void }) => {
  const [rating, setRating] = useState(5);
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [comment, setComment] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isFirebaseEnabled && db) {
        await addDoc(collection(db, 'testimonials'), {
          name,
          company,
          rating,
          comment,
          date: new Date().toISOString(),
          createdAt: serverTimestamp()
        });
      } else {
        const newTestimonial = {
          id: Date.now().toString(),
          name,
          company,
          rating,
          comment,
          date: new Date().toISOString()
        };
        const updated = [newTestimonial, ...JSON.parse(localStorage.getItem('testimonials') || '[]')];
        localStorage.setItem('testimonials', JSON.stringify(updated));
        onAddTestimonial(newTestimonial);
      }
      setName('');
      setCompany('');
      setComment('');
      setRating(5);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'testimonials');
    }
  };

  return (
    <div className="space-y-12">
      <div className="text-center">
        <h2 className="text-4xl font-black text-blue-900 mb-4 tracking-tighter">Apa Kata Pelanggan?</h2>
        <p className="text-slate-500">Kepuasan Anda adalah kebanggaan kami.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {testimonials.map(t => (
            <div key={t.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h4 className="font-bold text-blue-900">{t.name}</h4>
                  <p className="text-xs text-slate-400">{t.company}</p>
                </div>
                <div className="flex text-orange-400">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill={i < t.rating ? 'currentColor' : 'none'} />
                  ))}
                </div>
              </div>
              <p className="text-slate-600 italic">"{t.comment}"</p>
            </div>
          ))}
        </div>

        <div className="bg-blue-900 p-8 rounded-3xl text-white h-fit sticky top-24">
          <h3 className="text-2xl font-bold mb-6">Berikan Ulasan</h3>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <input 
              required
              type="text" 
              placeholder="Nama Anda" 
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none focus:ring-2 focus:ring-orange-500" 
            />
            <input 
              required
              type="text" 
              placeholder="Perusahaan / Lokasi" 
              value={company}
              onChange={e => setCompany(e.target.value)}
              className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none focus:ring-2 focus:ring-orange-500" 
            />
            <div className="flex gap-2 justify-center py-2">
              {[1,2,3,4,5].map(num => (
                <button key={num} type="button" onClick={() => setRating(num)} className="text-orange-400">
                  <Star size={24} fill={num <= rating ? 'currentColor' : 'none'} />
                </button>
              ))}
            </div>
            <textarea 
              required
              rows={4} 
              placeholder="Tulis komentar Anda..." 
              value={comment}
              onChange={e => setComment(e.target.value)}
              className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none focus:ring-2 focus:ring-orange-500"
            ></textarea>
            <button type="submit" className="btn-secondary w-full py-3 font-bold">Kirim Ulasan</button>
          </form>
        </div>
      </div>
    </div>
  );
};

// --- Admin Components ---

const AdminProducts = ({ products, setProducts, categories }: { products: Product[], setProducts: React.Dispatch<React.SetStateAction<Product[]>>, categories: Category[] }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
    image: '',
    specs: '',
    packageContent: ''
  });

  useEffect(() => {
    if (editingProduct) {
      setFormData({
        name: editingProduct.name,
        categoryId: editingProduct.categoryId,
        image: editingProduct.image,
        specs: editingProduct.specs,
        packageContent: editingProduct.packageContent
      });
    } else {
      setFormData({ name: '', categoryId: categories[0]?.id || '', image: '', specs: '', packageContent: '' });
    }
  }, [editingProduct, categories]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isFirebaseEnabled && db) {
        if (editingProduct) {
          await updateDoc(doc(db, 'products', editingProduct.id), formData);
        } else {
          await addDoc(collection(db, 'products'), formData);
        }
      } else {
        let updated;
        if (editingProduct) {
          updated = products.map(p => p.id === editingProduct.id ? { ...p, ...formData } : p);
        } else {
          updated = [{ id: Date.now().toString(), ...formData }, ...products];
        }
        setProducts(updated);
        localStorage.setItem('products', JSON.stringify(updated));
      }
      setIsModalOpen(false);
      setEditingProduct(null);
      setFormData({ name: '', categoryId: categories[0]?.id || '', image: '', specs: '', packageContent: '' });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'products');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus produk ini?')) {
      try {
        if (isFirebaseEnabled && db) {
          await deleteDoc(doc(db, 'products', id));
        } else {
          const updated = products.filter(p => p.id !== id);
          setProducts(updated);
          localStorage.setItem('products', JSON.stringify(updated));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, 'products');
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-blue-900">Kelola Produk</h2>
          <p className="text-slate-500">Tambah, edit, atau hapus produk katalog</p>
        </div>
        <button 
          onClick={() => { setEditingProduct(null); setIsModalOpen(true); }}
          className="btn-primary flex items-center gap-2 py-2 px-4 text-sm"
        >
          <PlusCircle size={18} /> Tambah Produk
        </button>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-blue-900 uppercase text-[10px] font-bold tracking-wider">
              <tr>
                <th className="px-6 py-4">Produk</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Spesifikasi</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map(p => (
                <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover" referrerPolicy="no-referrer" />
                      <span className="font-bold text-blue-900">{p.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-xs font-bold">
                      {categories.find(c => c.id === p.categoryId)?.name}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-500 max-w-xs truncate">{p.specs}</td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button 
                      onClick={() => { setEditingProduct(p); setIsModalOpen(true); }}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                    >
                      <Edit size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(p.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Product Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-xl shadow-2xl relative z-10 max-h-[90vh] overflow-y-auto"
            >
              <h3 className="text-xl md:text-2xl font-bold text-blue-900 mb-4 md:mb-6">
                {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Nama Produk</label>
                    <input 
                      required
                      type="text" 
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-500">Kategori</label>
                    <select 
                      value={formData.categoryId}
                      onChange={e => setFormData({...formData, categoryId: e.target.value})}
                      className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">URL Gambar</label>
                  <input 
                    required
                    type="url" 
                    value={formData.image}
                    onChange={e => setFormData({...formData, image: e.target.value})}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="https://..."
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Spesifikasi</label>
                  <textarea 
                    required
                    rows={3}
                    value={formData.specs}
                    onChange={e => setFormData({...formData, specs: e.target.value})}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  ></textarea>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Isi Paket</label>
                  <textarea 
                    required
                    rows={2}
                    value={formData.packageContent}
                    onChange={e => setFormData({...formData, packageContent: e.target.value})}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  ></textarea>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50">Batal</button>
                  <button type="submit" className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Simpan Produk</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AdminCategories = ({ categories, setCategories }: { categories: Category[], setCategories: React.Dispatch<React.SetStateAction<Category[]>> }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: 'Package'
  });

  useEffect(() => {
    if (editingCategory) {
      setFormData({
        name: editingCategory.name,
        description: editingCategory.description,
        icon: editingCategory.icon
      });
    } else {
      setFormData({ name: '', description: '', icon: 'Package' });
    }
  }, [editingCategory]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isFirebaseEnabled && db) {
        if (editingCategory) {
          await updateDoc(doc(db, 'categories', editingCategory.id), formData);
        } else {
          await addDoc(collection(db, 'categories'), formData);
        }
      } else {
        let updated;
        if (editingCategory) {
          updated = categories.map(c => c.id === editingCategory.id ? { ...c, ...formData } : c);
        } else {
          updated = [{ id: Date.now().toString(), ...formData }, ...categories];
        }
        setCategories(updated);
        localStorage.setItem('categories', JSON.stringify(updated));
      }
      setIsModalOpen(false);
      setEditingCategory(null);
      setFormData({ name: '', description: '', icon: 'Package' });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'categories');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Hapus kategori ini? Semua produk dalam kategori ini mungkin akan terpengaruh.')) {
      try {
        if (isFirebaseEnabled && db) {
          await deleteDoc(doc(db, 'categories', id));
        } else {
          const updated = categories.filter(c => c.id !== id);
          setCategories(updated);
          localStorage.setItem('categories', JSON.stringify(updated));
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, 'categories');
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-blue-900">Kelola Kategori</h2>
          <p className="text-slate-500">Tambah, edit, atau hapus kategori produk</p>
        </div>
        <button 
          onClick={() => { setEditingCategory(null); setIsModalOpen(true); }}
          className="btn-primary flex items-center gap-2 py-2 px-4 text-sm"
        >
          <PlusCircle size={18} /> Tambah Kategori
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map(c => (
          <div key={c.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600">
                <Package size={24} />
              </div>
              <div className="flex gap-1">
                <button 
                  onClick={() => { setEditingCategory(c); setIsModalOpen(true); }}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                >
                  <Edit size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(c.id)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <h3 className="text-xl font-bold text-blue-900 mb-2">{c.name}</h3>
            <p className="text-slate-500 text-sm flex-1">{c.description}</p>
          </div>
        ))}
      </div>

      {/* Category Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-sm shadow-2xl relative z-10"
            >
              <h3 className="text-xl md:text-2xl font-bold text-blue-900 mb-4 md:mb-6">
                {editingCategory ? 'Edit Kategori' : 'Tambah Kategori Baru'}
              </h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Nama Kategori</label>
                  <input 
                    required
                    type="text" 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Deskripsi</label>
                  <textarea 
                    required
                    rows={3}
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  ></textarea>
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50">Batal</button>
                  <button type="submit" className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Simpan Kategori</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AdminServices = ({ services, setServices, settings }: { services: ServiceRequest[], setServices: React.Dispatch<React.SetStateAction<ServiceRequest[]>>, settings: AppSettings }) => {
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [scheduleDate, setScheduleDate] = useState('');

  const updateStatus = async (id: string, status: ServiceRequest['status']) => {
    try {
      if (isFirebaseEnabled && db) {
        await updateDoc(doc(db, 'serviceRequests', id), { status });
      } else {
        const updated = services.map(s => s.id === id ? { ...s, status } : s);
        setServices(updated);
        localStorage.setItem('serviceRequests', JSON.stringify(updated));
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'serviceRequests');
    }
  };

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedServiceId && scheduleDate) {
      try {
        if (isFirebaseEnabled && db) {
          await updateDoc(doc(db, 'serviceRequests', selectedServiceId), {
            status: 'Scheduled',
            scheduledDate: scheduleDate
          });
        } else {
          const updated = services.map(s => s.id === selectedServiceId ? { ...s, status: 'Scheduled' as const, scheduledDate: scheduleDate } : s);
          setServices(updated);
          localStorage.setItem('serviceRequests', JSON.stringify(updated));
        }
        setIsScheduleModalOpen(false);
        setSelectedServiceId(null);
        setScheduleDate('');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'serviceRequests');
      }
    }
  };

  const generatePDF = (service: ServiceRequest) => {
    import('jspdf').then(({ jsPDF }) => {
      const doc = new jsPDF();
      
      const loadImage = (url: string): Promise<string> => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.crossOrigin = 'Anonymous';
          img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0);
            resolve(canvas.toDataURL('image/png'));
          };
          img.onerror = reject;
          img.src = url;
        });
      };

      const renderPDF = (logoBase64?: string) => {
        // Modern Background & Accents
        doc.setFillColor(248, 250, 252); // Slate 50
        doc.rect(0, 0, 210, 297, 'F');
        
        // Header Section
        doc.setFillColor(30, 58, 138); // Dark Blue
        doc.rect(0, 0, 210, 60, 'F');
        
        // Logo
        if (logoBase64) {
          doc.addImage(logoBase64, 'PNG', 20, 15, 30, 30);
        }
        
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(24);
        doc.text(settings.name, 55, 28);
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(settings.slogan, 55, 36);
        doc.text(settings.address, 55, 42);
        doc.text(`WhatsApp: ${settings.whatsapp}`, 55, 48);
        
        // Document Title Badge
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(140, 15, 50, 30, 3, 3, 'F');
        doc.setTextColor(30, 58, 138);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text('SURAT JALAN', 165, 30, { align: 'center' });
        doc.setFontSize(8);
        doc.text(`#SRV-${service.id}`, 165, 38, { align: 'center' });
        
        // Main Content Area
        doc.setTextColor(30, 58, 138);
        doc.setFontSize(16);
        doc.text('Detail Pekerjaan', 20, 80);
        doc.setDrawColor(30, 58, 138);
        doc.setLineWidth(0.5);
        doc.line(20, 83, 60, 83);
        
        // Info Grid
        const startY = 95;
        const rowHeight = 12;
        
        const drawRow = (label: string, value: string, y: number) => {
          doc.setFillColor(255, 255, 255);
          doc.roundedRect(20, y, 170, 10, 2, 2, 'F');
          doc.setTextColor(100, 116, 139); // Slate 500
          doc.setFontSize(9);
          doc.setFont('helvetica', 'bold');
          doc.text(label, 25, y + 6.5);
          doc.setTextColor(30, 58, 138);
          doc.setFont('helvetica', 'normal');
          doc.text(value, 70, y + 6.5);
        };
        
        drawRow('Nama Pelanggan', service.name, startY);
        drawRow('WhatsApp', service.whatsapp, startY + rowHeight);
        drawRow('Jenis Layanan', service.type, startY + rowHeight * 2);
        drawRow('Tanggal Request', format(new Date(service.date), 'dd MMMM yyyy', { locale: id }), startY + rowHeight * 3);
        drawRow('Status', service.status, startY + rowHeight * 4);
        
        // Address Box
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(20, startY + rowHeight * 5, 170, 25, 2, 2, 'F');
        doc.setTextColor(100, 116, 139);
        doc.setFont('helvetica', 'bold');
        doc.text('Alamat Lokasi', 25, startY + rowHeight * 5 + 7);
        doc.setTextColor(30, 58, 138);
        doc.setFont('helvetica', 'normal');
        doc.text(service.address, 70, startY + rowHeight * 5 + 7, { maxWidth: 115 });
        
        // Description Box
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(20, startY + rowHeight * 5 + 28, 170, 25, 2, 2, 'F');
        doc.setTextColor(100, 116, 139);
        doc.setFont('helvetica', 'bold');
        doc.text('Keterangan', 25, startY + rowHeight * 5 + 35);
        doc.setTextColor(30, 58, 138);
        doc.setFont('helvetica', 'normal');
        doc.text(service.description || '-', 70, startY + rowHeight * 5 + 35, { maxWidth: 115 });
        
        // Schedule Highlight
        doc.setFillColor(255, 247, 237); // Orange 50
        doc.roundedRect(20, 200, 170, 20, 3, 3, 'F');
        doc.setTextColor(194, 65, 12); // Orange 700
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(11);
        doc.text('JADWAL PELAKSANAAN:', 30, 212);
        doc.text(service.scheduledDate ? format(new Date(service.scheduledDate), 'EEEE, dd MMMM yyyy', { locale: id }) : 'MENUNGGU KONFIRMASI', 90, 212);
        
        // Signature Section
        doc.setTextColor(30, 58, 138);
        doc.setFontSize(10);
        doc.text('Gianyar, ' + format(new Date(), 'dd MMMM yyyy', { locale: id }), 140, 235);
        
        doc.text('Hormat Kami,', 30, 245);
        doc.text('Penerima / Pelanggan,', 140, 245);
        
        // Signature Lines
        doc.setDrawColor(203, 213, 225); // Slate 200
        doc.line(30, 275, 80, 275);
        doc.line(140, 275, 190, 275);
        
        doc.setFont('helvetica', 'bold');
        doc.text('Teknisi WIN CCTV', 30, 280);
        doc.text(service.name, 140, 280);
        
        // Footer
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text('Dokumen ini dihasilkan secara otomatis oleh sistem WIN CCTV dan sah tanpa tanda tangan basah.', 105, 290, { align: 'center' });
        
        doc.save(`Surat_Jalan_${service.name.replace(/\s+/g, '_')}.pdf`);
      };

      loadImage(INITIAL_SETTINGS.logo)
        .then(renderPDF)
        .catch(() => renderPDF());
    });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-blue-900">Daftar Layanan</h2>
        <p className="text-slate-500">Kelola permintaan layanan dan penjadwalan</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {services.map(s => (
          <div key={s.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-4 w-full md:w-auto">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${s.status === 'Pending' ? 'bg-orange-100 text-orange-600' : 'bg-green-100 text-green-600'}`}>
                <Wrench size={24} />
              </div>
              <div>
                <h4 className="font-bold text-blue-900">{s.name}</h4>
                <p className="text-xs text-slate-400">{s.type} • {format(new Date(s.date), 'dd MMM yyyy')}</p>
                <p className="text-[10px] text-slate-500 mt-1 italic">Ket: {s.description}</p>
              </div>
            </div>
            
            <div className="flex-1 text-sm text-slate-500 italic max-w-md">
              "{s.address}"
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-end">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${s.status === 'Pending' ? 'bg-orange-100 text-orange-600' : s.status === 'Scheduled' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                {s.status}
              </span>
              <button 
                onClick={() => generatePDF(s)}
                className="p-3 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-600 hover:text-white transition-all flex items-center gap-2 font-bold text-xs"
              >
                <Download size={16} /> PDF
              </button>
              <button 
                onClick={() => { setSelectedServiceId(s.id); setIsScheduleModalOpen(true); }}
                className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all"
                title="Jadwalkan"
              >
                <Calendar size={16} />
              </button>
              {s.status !== 'Completed' && (
                <button 
                  onClick={() => updateStatus(s.id, 'Completed')}
                  className="p-3 bg-green-50 text-green-600 rounded-xl hover:bg-green-600 hover:text-white transition-all"
                  title="Selesai"
                >
                  <CheckCircle2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Schedule Modal */}
      <AnimatePresence>
        {isScheduleModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsScheduleModalOpen(false)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl relative z-10"
            >
              <h3 className="text-2xl font-bold text-blue-900 mb-6">Jadwalkan Layanan</h3>
              <form onSubmit={handleScheduleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500">Pilih Tanggal</label>
                  <input 
                    required
                    type="date" 
                    value={scheduleDate}
                    onChange={e => setScheduleDate(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button type="button" onClick={() => setIsScheduleModalOpen(false)} className="flex-1 py-3 rounded-xl border border-slate-200 font-bold text-slate-600 hover:bg-slate-50">Batal</button>
                  <button type="submit" className="flex-1 py-3 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-700">Simpan Jadwal</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AdminSettings = ({ globalSettings }: { globalSettings: AppSettings }) => {
  const [settings, setSettings] = useState(globalSettings);

  useEffect(() => {
    setSettings(globalSettings);
  }, [globalSettings]);

  const handleSave = async () => {
    try {
      if (isFirebaseEnabled && db) {
        await updateDoc(doc(db, 'settings', 'app'), settings as any);
      } else {
        localStorage.setItem('settings', JSON.stringify(settings));
        // We need to trigger a re-render or update the global state
        // In this case, settings is already in state, but we might need to notify the parent
        // However, since this is a local app, it's fine.
      }
      alert('Pengaturan berhasil disimpan!');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, 'settings/app');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-blue-900">Pengaturan Toko</h2>
        <p className="text-slate-500">Kelola identitas dan informasi WIN CCTV</p>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-xl border border-blue-50 space-y-6">
        <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
          <img src={settings.logo} alt="Logo" className="w-24 h-24 rounded-2xl object-contain bg-slate-50 p-2" referrerPolicy="no-referrer" />
          <div className="space-y-2 flex-1">
            <label className="text-xs font-bold text-slate-400 uppercase">Link Logo</label>
            <input 
              type="text" 
              value={settings.logo}
              onChange={e => setSettings({...settings, logo: e.target.value})}
              className="w-full p-3 rounded-xl bg-slate-50 border border-slate-100 text-sm outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-blue-900">Nama Toko</label>
            <input 
              type="text" 
              value={settings.name}
              onChange={e => setSettings({...settings, name: e.target.value})}
              className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-blue-900">Nomor WhatsApp</label>
            <input 
              type="text" 
              value={settings.whatsapp}
              onChange={e => setSettings({...settings, whatsapp: e.target.value})}
              className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-blue-900">Slogan</label>
          <input 
            type="text" 
            value={settings.slogan}
            onChange={e => setSettings({...settings, slogan: e.target.value})}
            className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-bold text-blue-900">Alamat Lengkap</label>
          <textarea 
            rows={3}
            value={settings.address}
            onChange={e => setSettings({...settings, address: e.target.value})}
            className="w-full p-4 rounded-2xl bg-slate-50 border border-slate-100 outline-none focus:ring-2 focus:ring-blue-500"
          ></textarea>
        </div>

        <button onClick={handleSave} className="btn-primary w-full py-4 font-bold text-lg">Simpan Perubahan</button>
      </div>
    </div>
  );
};
