import { useEffect, useState } from 'react';
import { UserProfile, UserWord } from '../types';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { 
  Zap, 
  Trophy, 
  Clock, 
  ArrowRight,
  TrendingUp,
  Brain
} from 'lucide-react';
import { motion } from 'motion/react';

export function Dashboard({ profile }: { profile: UserProfile | null }) {
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    if (profile) {
      fetchCounts();
    }
  }, [profile]);

  const fetchCounts = async () => {
    if (!profile) return;
    
    // In a real app, I'd query for nextReview <= now
    // For now, let's just get the count of words in the learning/reviewing status
    const wordsRef = collection(db, 'users', profile.uid, 'words');
    const qReview = query(wordsRef, where('status', 'in', ['learning', 'reviewing']));
    const snap = await getDocs(qReview);
    setReviewCount(snap.size);
  };

  return (
    <div className="space-y-8">
      {/* Greeting Section */}
      <section>
        <h2 className="text-3xl font-bold tracking-tight text-natural-text">Xush kelibsiz, {profile?.displayName}!</h2>
        <p className="text-stone-500 mt-1 font-medium italic">Bugun til o'rganish uchun ajoyib kun.</p>
      </section>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          icon={<Zap className="w-5 h-5 text-natural-orange" />} 
          label="Streak" 
          value={profile?.streak || 0} 
          unit="kun"
          color="bg-white"
        />
        <StatCard 
          icon={<Trophy className="w-5 h-5 text-natural-olive" />} 
          label="Ballar" 
          value={profile?.points || 0} 
          unit="XP"
          color="bg-white"
        />
      </div>

      {/* Main Action Section */}
      <section className="bg-natural-olive rounded-[32px] p-8 text-white shadow-xl shadow-natural-olive/10 relative overflow-hidden">
        <div className="relative z-10">
          <div className="bg-white/20 w-12 h-12 rounded-xl flex items-center justify-center mb-6 backdrop-blur-md">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-3xl font-bold mb-2">Kunlik Takrorlash</h3>
          <p className="text-stone-100 mb-8 opacity-90 text-lg">
            {reviewCount > 0 
              ? `Sizda ${reviewCount} ta so'z takrorlash uchun tayyor.` 
              : "Barcha so'zlar yod olindi! Yangi so'zlar qo'shing."}
          </p>
          <button className="bg-white text-natural-olive px-8 py-4 rounded-2xl font-bold flex items-center gap-2 group transition-all active:scale-95 shadow-lg text-lg">
            Boshlash
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-[-20%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-20%] left-[-10%] w-48 h-48 bg-stone-400/20 rounded-full blur-2xl" />
      </section>

      {/* Secondary Stats */}
      <section className="space-y-4">
        <h4 className="font-bold text-natural-text px-1 text-sm uppercase tracking-widest font-sans">Progress Insights</h4>
        <div className="bg-white border border-natural-border rounded-[32px] p-5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-natural-bg p-3 rounded-xl border border-natural-border">
              <TrendingUp className="w-5 h-5 text-natural-olive" />
            </div>
            <div>
              <p className="font-bold text-lg text-natural-text">Daraja {profile?.level || 1}</p>
              <p className="text-[10px] text-stone-400 uppercase tracking-widest font-black mt-0.5 font-sans">Yangi bosqichga yaqin</p>
            </div>
          </div>
          <div className="w-20 h-2 bg-natural-sidebar rounded-full overflow-hidden">
            <div className="w-2/3 h-full bg-natural-olive rounded-full" />
          </div>
        </div>

        <div className="bg-white border border-natural-border rounded-[32px] p-5 flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-4">
            <div className="bg-natural-bg p-3 rounded-xl border border-natural-border">
              <Clock className="w-5 h-5 text-natural-olive" />
            </div>
            <div>
              <p className="font-bold text-lg text-natural-text">Kunlik Maqsad</p>
              <p className="text-[10px] text-stone-400 uppercase tracking-widest font-black mt-0.5 font-sans">0 / {profile?.dailyGoal || 10} so'z</p>
            </div>
          </div>
          <div className="w-20 h-2 bg-natural-sidebar rounded-full overflow-hidden">
            <div className="w-0 h-full bg-natural-olive rounded-full opacity-50" />
          </div>
        </div>
      </section>
    </div>
  );
}

function StatCard({ icon, label, value, unit, color }: { icon: React.ReactNode, label: string, value: number, unit: string, color: string }) {
  return (
    <div className={`p-6 rounded-[32px] border border-natural-border shadow-sm flex flex-col gap-3 ${color}`}>
      <div className="flex items-center justify-between">
        <div className="p-2 bg-natural-bg rounded-xl shadow-sm border border-natural-border">
          {icon}
        </div>
      </div>
      <div>
        <p className="text-4xl font-black text-natural-text font-serif leading-none">{value} <span className="text-sm font-medium text-stone-400 font-sans">{unit}</span></p>
        <p className="text-[10px] font-black text-stone-400 uppercase tracking-[0.2em] mt-2 font-sans">{label}</p>
      </div>
    </div>
  );
}
