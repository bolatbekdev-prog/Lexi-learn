import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { UserProfile, ActivityLog } from '../types';
import { db } from '../lib/firebase';
import { collection, query, getDocs, doc, setDoc, writeBatch } from 'firebase/firestore';
import { 
  LogOut, 
  Settings, 
  Award, 
  TrendingUp, 
  PieChart, 
  Database,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { Button } from './ui/button';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';

export function Profile({ 
  user, 
  profile, 
  onLogout 
}: { 
  user: User, 
  profile: UserProfile | null, 
  onLogout: () => void 
}) {
  const [stats, setStats] = useState<any[]>([]);
  const [seeding, setSeeding] = useState(false);

  useEffect(() => {
    // Mock stats for chart
    const data = [
      { day: 'Dush', count: 12 },
      { day: 'Sesh', count: 18 },
      { day: 'Chor', count: 15 },
      { day: 'Pay', count: 25 },
      { day: 'Jum', count: 22 },
      { day: 'Shan', count: 30 },
      { day: 'Yak', count: 35 },
    ];
    setStats(data);
  }, []);

  const seedInitialData = async () => {
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      const words = [
        { text: 'Aberration', translation: 'Og\'ish, chetlanish', level: 'C1', audioUrl: '', exampleSentence: 'A person with a logical mind would see that as an aberration.', exampleTranslation: 'Mantiqiy fikrlaydigan odam buni og\'ish deb bilgan bo\'lardi.' },
        { text: 'Benevolent', translation: 'Saxovatli, mehribon', level: 'B2', audioUrl: '', exampleSentence: 'The benevolent gentleman left a large sum of money to the orphanage.', exampleTranslation: 'Saxovatli janob yetimxonaga katta miqdorda pul qoldirdi.' },
        { text: 'Capricious', translation: 'Sertukal, o\'zgaruvchan', level: 'C1', audioUrl: '', exampleSentence: 'The court ruled that the decision was arbitrary and capricious.', exampleTranslation: 'Sud qarorning asossiz va o\'zgaruvchan ekanligini ta\'kidladi.' },
        { text: 'Diligent', translation: 'G\'ayratli, tirishqoq', level: 'B1', audioUrl: '', exampleSentence: 'He is a diligent worker who always stays late to finish his tasks.', exampleTranslation: 'U doim ishlarini tugatish uchun kechgacha qoladigan tirishqoq ishchi.' },
        { text: 'Ephemeral', translation: 'O\'tkinchi, qisqa umrli', level: 'C2', audioUrl: '', exampleSentence: 'The beauty of sunset is ephemeral, lasting only for a few minutes.', exampleTranslation: 'Quyosh botishining go\'zalligi o\'tkinchi bo\'lib, atigi bir necha daqiqa davom etadi.' },
        { text: 'Frugal', translation: 'Tejamkor', level: 'B2', audioUrl: '', exampleSentence: 'He was frugal with his money, but generous with his time.', exampleTranslation: 'U pulga nisbatan tejamkor edi, lekin vaqtini ayamay sarf qilardi.' },
        { text: 'Garrulous', translation: 'Vatillaydigan, gapdon', level: 'C1', audioUrl: '', exampleSentence: 'Polonius is a garrulous old man in Shakespeare\'s Hamlet.', exampleTranslation: 'Polonius Shekspirning Gamlet asaridagi vatillaydigan chol.' },
        { text: 'Haughty', translation: 'Kibru havoli, manman', level: 'C1', audioUrl: '', exampleSentence: 'The haughty waiter smirked at the young couple.', exampleTranslation: 'Kibru havoli ofitsiant yosh er-xotinga istehzo bilan qaradi.' },
        { text: 'Impudent', translation: 'Beadab, shilqim', level: 'B2', audioUrl: '', exampleSentence: 'The impudent boy made faces at the principal.', exampleTranslation: 'Beadab bola direktorga qarab basharasini bujishtirdi.' },
        { text: 'Jubilant', translation: 'Shodon, xursand', level: 'B1', audioUrl: '', exampleSentence: 'The fans were jubilant after their team won the championship.', exampleTranslation: 'Jamoasi chempionatda g\'alaba qozongach, muxlislar shodon edilar.' },
      ];

      for (const w of words) {
        const ref = doc(collection(db, 'words'));
        batch.set(ref, w);
      }

      await batch.commit();
      alert('Data seeded successfully!');
    } catch (err) {
      console.error(err);
      alert('Seeding failed: ' + err);
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* User Info Header */}
      <section className="flex flex-col items-center text-center gap-4">
        <div className="relative">
          <div className="w-24 h-24 rounded-[32px] bg-natural-olive flex items-center justify-center border-4 border-white shadow-xl overflow-hidden">
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-black text-white font-serif">
                {user.displayName?.charAt(0) || user.email?.charAt(0)}
              </span>
            )}
          </div>
          <div className="absolute -bottom-1 -right-1 bg-natural-olive text-white p-1.5 rounded-xl border-2 border-white shadow-lg">
            <CheckCircle2 className="w-4 h-4" />
          </div>
        </div>
        <div className="space-y-1">
          <h2 className="text-3xl font-black tracking-tight text-natural-text font-serif">{profile?.displayName}</h2>
          <p className="text-stone-500 font-medium font-sans">{user.email}</p>
        </div>
      </section>

      {/* Stats Summary Grid */}
      <div className="grid grid-cols-3 gap-3">
        <StatsBox label="Mastered" value="124" icon={<Award className="w-4 h-4 text-natural-olive" />} />
        <StatsBox label="Learning" value="48" icon={<TrendingUp className="w-4 h-4 text-natural-orange" />} />
        <StatsBox label="Target" value={profile?.dailyGoal || 10} icon={<PieChart className="w-4 h-4 text-natural-blue" />} />
      </div>

      {/* Activity Chart */}
      <section className="bg-white border border-natural-border rounded-[32px] p-8 shadow-sm">
        <h3 className="font-bold text-natural-text mb-8 flex items-center gap-2 text-xl">
          <TrendingUp className="w-5 h-5 text-natural-olive" />
          O'quv Faolligi
        </h3>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats}>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fontSize: 10, fontWeight: 700, fill: '#A1A1AA', fontFamily: '"Outfit", sans-serif' }}
                dy={10}
              />
              <Tooltip 
                cursor={{ fill: 'rgba(107, 142, 35, 0.05)' }} 
                contentStyle={{ borderRadius: '24px', border: '1px solid #D9D7CE', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.05)', padding: '16px', fontFamily: '"Outfit", sans-serif' }}
              />
              <Bar dataKey="count" radius={[8, 8, 8, 8]} barSize={24}>
                {stats.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === stats.length - 1 ? '#6B8E23' : '#EBE9E1'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Developer Options */}
      <section className="bg-natural-text rounded-[32px] p-8 text-white overflow-hidden relative shadow-lg">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h4 className="font-bold text-xl flex items-center gap-2 font-serif">
              <Database className="w-5 h-5 text-natural-olive" />
              Ma'lumotlar Bazasi
            </h4>
            <p className="text-stone-400 text-sm mt-1 font-sans">Dastlabki so'zlarni bazaga yuklash</p>
          </div>
          <Button 
            onClick={seedInitialData} 
            disabled={seeding}
            className="bg-white text-natural-text hover:bg-natural-bg rounded-2xl h-12 px-6 font-bold shadow-sm"
          >
            {seeding ? 'Yuklanmoqda...' : 'Seed Data'}
          </Button>
        </div>
        <div className="absolute top-0 right-0 w-32 h-32 bg-natural-olive/20 rounded-full blur-3xl translate-x-10 -translate-y-10" />
      </section>

      {/* Action List */}
      <div className="space-y-4">
        <ActionButton icon={<Settings className="w-5 h-5" />} label="Sozlamalar" />
        <ActionButton 
          icon={<LogOut className="w-5 h-5 text-natural-coral" />} 
          label="Chiqish" 
          onClick={onLogout}
          danger 
        />
      </div>
    </div>
  );
}

function StatsBox({ label, value, icon }: { label: string, value: string | number, icon: React.ReactNode }) {
  return (
    <div className="bg-white border border-natural-border rounded-[28px] p-5 flex flex-col items-center text-center gap-1 shadow-sm">
      <div className="p-2 bg-natural-bg rounded-xl border border-natural-border mb-2">{icon}</div>
      <p className="text-2xl font-black text-natural-text font-serif leading-none">{value}</p>
      <p className="text-[10px] font-black text-stone-400 uppercase tracking-[0.2em] mt-2 font-sans">{label}</p>
    </div>
  );
}

function ActionButton({ icon, label, onClick, danger }: { icon: React.ReactNode, label: string, onClick?: () => void, danger?: boolean }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center justify-between p-6 bg-white border border-natural-border rounded-[28px] group transition-all active:scale-[0.98] hover:bg-natural-sidebar/30 shadow-sm ${danger ? 'text-natural-coral' : 'text-natural-text'}`}
    >
      <div className="flex items-center gap-4">
        <div className={`p-2.5 rounded-2xl transition-colors ${danger ? 'bg-natural-coral/10' : 'bg-natural-bg group-hover:bg-white border border-natural-border'}`}>
          {icon}
        </div>
        <span className="font-bold text-lg font-sans">{label}</span>
      </div>
      <ArrowRight className={`w-5 h-5 opacity-30 group-hover:opacity-100 group-hover:translate-x-1 transition-all ${danger ? 'text-natural-coral' : 'text-natural-text'}`} />
    </button>
  );
}

function ArrowRight(props: any) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      {...props}
    >
      <path d="M5 12h14" />
      <path d="m12 5 7 7-7 7" />
    </svg>
  );
}
