import { useEffect, useState } from 'react';
import { onAuthStateChanged, User, updateProfile } from 'firebase/auth';
import { 
  auth, 
  db, 
  signOut, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword 
} from './lib/firebase';
import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { UserProfile } from './types';
import { 
  BookOpen, 
  Home, 
  Play, 
  User as UserIcon, 
  Zap,
  Languages,
  Loader2,
  Phone,
  Lock,
  UserPlus
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Dashboard } from './components/Dashboard';
import { Library } from './components/Library';
import { StudySession } from './components/StudySession';
import { Profile } from './components/Profile';
import { Button } from './components/ui/button';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'library' | 'study' | 'profile'>('home');
  
  // Auth states
  const [isRegister, setIsRegister] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userRef = doc(db, 'users', user.uid);
        // Real-time profile updates
        onSnapshot(userRef, (snap) => {
          if (snap.exists()) {
            setProfile(snap.data() as UserProfile);
          }
        });
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsAuthLoading(true);

    // Clean phone number to use as email prefix
    const cleanPhone = phoneNumber.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 9) {
      setAuthError('Iltimos, haqiqiy telefon raqamini kiriting');
      setIsAuthLoading(false);
      return;
    }
    const email = `${cleanPhone}@lexilearn.com`;

    try {
      if (isRegister) {
        if (!name) throw new Error('Ismingizni kiriting');
        if (password.length < 6) throw new Error('Parol kamida 6 ta belgidan iborat bo\'lsin');
        
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = userCredential.user;
        
        await updateProfile(newUser, { displayName: name });

        const initialProfile: UserProfile = {
          uid: newUser.uid,
          displayName: name,
          email: email,
          phoneNumber: phoneNumber,
          points: 0,
          level: 1,
          streak: 0,
          lastActive: new Date().toISOString(),
          dailyGoal: 10,
          learningLanguage: 'English',
          nativeLanguage: 'Uzbek'
        };
        await setDoc(doc(db, 'users', newUser.uid), initialProfile);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
    } catch (error: any) {
      console.error('Auth Error:', error.code, error.message);
      let msg = 'Xatolik yuz berdi. Iltimos, qaytadan urinib ko\'ring.';
      
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        msg = 'Telefon raqam yoki parol noto\'g\'ri.';
      } else if (error.code === 'auth/email-already-in-use') {
        msg = 'Bu telefon raqami allaqachon ro\'yxatdan o\'tgan.';
      } else if (error.code === 'auth/operation-not-allowed') {
        msg = 'Firebase konsolida "Email/Password" autentifikatsiyasini yoqish kerak.';
      } else if (error.code === 'auth/weak-password') {
        msg = 'Parol juda oddiy. Kamida 6 ta belgi kiriting.';
      } else if (error.message) {
        msg = error.message;
      }
      setAuthError(msg);
    } finally {
      setIsAuthLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-natural-bg">
        <Loader2 className="w-12 h-12 text-natural-olive animate-spin" />
        <p className="mt-4 text-stone-500 font-medium tracking-tight font-sans">Lexi-Learn yuklanmoqda...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-natural-olive px-6 text-white text-center">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="bg-white/10 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 backdrop-blur-xl border border-white/20">
            <Languages className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-2 text-white font-serif">Lexi-Learn</h1>
          <p className="text-stone-100 mb-8 text-lg opacity-80 font-sans">
            So'z boyligingizni aqlli ravishda oshiring.
          </p>

          <form onSubmit={handleAuth} className="bg-white/10 backdrop-blur-2xl p-8 rounded-[32px] border border-white/10 text-left space-y-4 shadow-2xl">
            <h2 className="text-2xl font-bold text-white mb-6 font-serif">
              {isRegister ? "Ro'yxatdan o'tish" : "Xush kelibsiz!"}
            </h2>
            
            {isRegister && (
              <div className="space-y-2">
                <label className="text-xs font-bold text-white/60 uppercase tracking-widest pl-1">Ismingiz</label>
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                  <input 
                    type="text" 
                    placeholder="Sardor..."
                    required
                    className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-white/30 focus:bg-white/20 outline-none transition-all"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-xs font-bold text-white/60 uppercase tracking-widest pl-1">Telefon raqam</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input 
                  type="tel" 
                  placeholder="+998..."
                  required
                  className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-white/30 focus:bg-white/20 outline-none transition-all"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-white/60 uppercase tracking-widest pl-1">Parol</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input 
                  type="password" 
                  placeholder="••••••••"
                  required
                  className="w-full bg-white/10 border border-white/10 rounded-2xl py-4 pl-12 pr-6 text-white placeholder:text-white/30 focus:bg-white/20 outline-none transition-all"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            {authError && <p className="text-natural-coral text-sm font-bold bg-white/10 p-3 rounded-xl border border-natural-coral/20">{authError}</p>}

            <Button 
              type="submit"
              disabled={isAuthLoading}
              className="w-full bg-white text-natural-olive hover:bg-natural-bg h-14 text-lg font-bold rounded-2xl transition-all active:scale-95 shadow-xl shadow-black/10 mt-4"
            >
              {isAuthLoading ? "Yuklanmoqda..." : (isRegister ? "Ro'yxatdan o'tish" : "Kirish")}
            </Button>
          </form>

          <button 
            onClick={() => setIsRegister(!isRegister)}
            className="mt-8 text-stone-200 text-sm hover:text-white transition-colors flex items-center justify-center gap-2 mx-auto font-sans"
          >
            {isRegister ? "Kirish sahifasiga qaytish" : "Hali profil yo'qmi? Yarating"}
            {isRegister ? <Home className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-natural-bg pb-20">
      {/* Header */}
      <header className="p-6 bg-natural-sidebar border-b border-natural-border sticky top-0 z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-natural-olive p-1.5 rounded-lg shadow-sm">
            <Languages className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-natural-text">Lexi-Learn</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-white/50 px-3 py-1 rounded-full border border-natural-border">
            <Zap className="w-4 h-4 text-natural-orange fill-natural-orange" />
            <span className="text-sm font-bold text-natural-text">{profile?.streak || 0}</span>
          </div>
          <div className="w-9 h-9 rounded-full bg-white flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
            {profile?.displayName ? (
              <span className="font-bold text-natural-olive font-serif">{profile.displayName[0]}</span>
            ) : (
                <UserIcon className="w-5 h-5 text-natural-olive" />
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <div className="max-w-xl mx-auto px-6 py-8">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
              >
                <Dashboard profile={profile} />
              </motion.div>
            )}
            {activeTab === 'library' && (
              <motion.div
                key="library"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
              >
                <Library user={user} />
              </motion.div>
            )}
            {activeTab === 'study' && (
              <motion.div
                key="study"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
              >
                <StudySession user={user} profile={profile} onFinish={() => setActiveTab('home')} />
              </motion.div>
            )}
            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
              >
                <Profile user={user} profile={profile} onLogout={() => signOut(auth)} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-natural-sidebar/80 backdrop-blur-xl border-t border-natural-border px-8 flex items-center justify-between z-20">
        <NavButton 
          active={activeTab === 'home'} 
          icon={<Home className="w-6 h-6" />} 
          label="Asosiy" 
          onClick={() => setActiveTab('home')} 
        />
        <NavButton 
          active={activeTab === 'library'} 
          icon={<BookOpen className="w-6 h-6" />} 
          label="Lug'at" 
          onClick={() => setActiveTab('library')} 
        />
        <NavButton 
          active={activeTab === 'study'} 
          icon={<Play className="w-6 h-6" />} 
          label="Mashq" 
          onClick={() => setActiveTab('study')} 
        />
        <NavButton 
          active={activeTab === 'profile'} 
          icon={<UserIcon className="w-6 h-6" />} 
          label="Profil" 
          onClick={() => setActiveTab('profile')} 
        />
      </nav>
    </div>
  );
}

function NavButton({ active, icon, label, onClick }: { active: boolean, icon: React.ReactNode, label: string, onClick: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-natural-olive scale-110' : 'text-stone-400'}`}
    >
      <div className={`${active ? 'bg-natural-bg/50 p-2 rounded-xl shadow-sm border border-natural-border' : ''}`}>
        {icon}
      </div>
      <span className={`text-[10px] font-black uppercase tracking-widest ${active ? 'opacity-100' : 'opacity-0'} font-sans`}>
        {label}
      </span>
    </button>
  );
}
