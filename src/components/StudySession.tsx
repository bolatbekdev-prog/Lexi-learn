import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Word, UserWord, UserProfile } from '../types';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  query, 
  getDocs, 
  doc, 
  updateDoc,
  getDoc,
  increment,
  where
} from 'firebase/firestore';
import { calculateSRS, getQualityFromPerformance } from '../lib/srs';
import { 
  X, 
  Check, 
  Volume2, 
  ArrowRight,
  RefreshCw,
  Trophy,
  Brain
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';

export function StudySession({ 
  user, 
  profile, 
  onFinish 
}: { 
  user: User, 
  profile: UserProfile | null, 
  onFinish: () => void 
}) {
  const [queue, setQueue] = useState<{ word: Word, userWord: UserWord }[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [startTime, setStartTime] = useState(Date.now());
  const [pointsEarned, setPointsEarned] = useState(0);

  useEffect(() => {
    fetchQueue();
  }, [user]);

  const fetchQueue = async () => {
    setLoading(true);
    try {
      const userWordsRef = collection(db, 'users', user.uid, 'words');
      // For demo purposes, we'll just get words that are in "learning" or "reviewing"
      const userSnap = await getDocs(query(userWordsRef));
      const studyItems = [];

      for (const d of userSnap.docs) {
        const uw = d.data() as UserWord;
        // In a real app, strictly check: if (new Date(uw.nextReview) <= new Date())
        const wordSnap = await getDoc(doc(db, 'words', uw.wordId));
        if (wordSnap.exists()) {
          studyItems.push({ word: { id: wordSnap.id, ...wordSnap.data() } as Word, userWord: uw });
        }
      }
      
      setQueue(studyItems.sort(() => Math.random() - 0.5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setStartTime(Date.now());
    }
  };

  const handleReview = async (quality: number) => {
    const current = queue[currentIndex];
    const { interval, repetition, ease } = calculateSRS(
      quality, 
      current.userWord.repetition, 
      current.userWord.interval, 
      current.userWord.ease
    );

    const now = new Date();
    const nextReviewDate = new Date();
    nextReviewDate.setDate(now.getDate() + interval);

    try {
      const userWordRef = doc(db, 'users', user.uid, 'words', current.word.id);
      await updateDoc(userWordRef, {
        lastReview: now.toISOString(),
        nextReview: nextReviewDate.toISOString(),
        interval,
        repetition,
        ease,
        status: repetition > 5 ? 'mastered' : 'reviewing'
      });

      // Update total points
      const userRef = doc(db, 'users', user.uid);
      const xp = quality * 10;
      await updateDoc(userRef, {
        points: increment(xp)
      });
      setPointsEarned(prev => prev + xp);

      if (currentIndex < queue.length - 1) {
        setCurrentIndex(prev => prev + 1);
        setShowAnswer(false);
      } else {
        setCompleted(true);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/words/${current.word.id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <RefreshCw className="w-10 h-10 text-indigo-600 animate-spin" />
        <p className="mt-4 text-zinc-500 font-medium tracking-tight">O'quv sessiyasi tayyorlanmoqda...</p>
      </div>
    );
  }

  if (queue.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-6">
        <div className="bg-indigo-50 p-8 rounded-full">
          <Brain className="w-12 h-12 text-indigo-600" />
        </div>
        <div className="space-y-2">
          <h3 className="text-2xl font-bold tracking-tight">Hamma so'zlar takrorlandi!</h3>
          <p className="text-zinc-500 max-w-xs mx-auto">
            Hozircha takrorlash uchun so'zlar yo'q. Kutubxonadan yangi so'zlar qo'shing.
          </p>
        </div>
        <Button onClick={onFinish} className="bg-indigo-600 h-14 px-10 rounded-2xl font-bold">
          Darsbordga qaytish
        </Button>
      </div>
    );
  }

  if (completed) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-20 text-center gap-8"
      >
        <div className="relative">
          <div className="bg-amber-100 p-10 rounded-full animate-bounce">
            <Trophy className="w-16 h-16 text-amber-500" />
          </div>
          <div className="absolute -top-2 -right-2 bg-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-black animate-pulse">
            !
          </div>
        </div>
        
        <div className="space-y-3">
          <h3 className="text-3xl font-black tracking-tight">Tabriklaymiz!</h3>
          <p className="text-zinc-500 text-lg">
            Bugungi dars muvaffaqiyatli yakunlandi.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full max-w-xs mx-auto">
          <div className="bg-white border border-zinc-200 p-4 rounded-2xl">
            <p className="text-2xl font-black text-indigo-600">+{pointsEarned}</p>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">XP to'plandi</p>
          </div>
          <div className="bg-white border border-zinc-200 p-4 rounded-2xl">
            <p className="text-2xl font-black text-indigo-600">{queue.length}</p>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">So'zlar</p>
          </div>
        </div>

        <Button onClick={onFinish} className="w-full bg-zinc-900 h-14 rounded-2xl font-bold text-lg mt-4">
          Davom etish
        </Button>
      </motion.div>
    );
  }

  const current = queue[currentIndex];
  const progress = ((currentIndex + 1) / queue.length) * 100;

  return (
    <div className="flex flex-col min-h-[60vh] gap-8">
      {/* Progress Header */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-black text-zinc-400 uppercase tracking-widest">
            Mashq {currentIndex + 1} / {queue.length}
          </span>
          <button onClick={onFinish} className="text-zinc-400 hover:text-zinc-900">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="h-2 w-full bg-zinc-100 rounded-full overflow-hidden">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-indigo-600 rounded-full"
          />
        </div>
      </div>

      {/* Card Section */}
      <div className="flex-1 perspective-1000 flex items-center justify-center py-4">
        <AnimatePresence mode="wait">
          <motion.div 
            key={current.word.id}
            initial={{ opacity: 0, rotateY: 90 }}
            animate={{ opacity: 1, rotateY: 0 }}
            exit={{ opacity: 0, rotateY: -90 }}
            transition={{ type: "spring", damping: 20, stiffness: 100 }}
            className="w-full relative h-[400px]"
            onClick={() => setShowAnswer(true)}
          >
            <div className={`w-full h-full rounded-[40px] p-8 shadow-2xl transition-all duration-500 flex flex-col items-center justify-center text-center cursor-pointer border-[8px] ${showAnswer ? 'bg-white border-natural-border' : 'bg-natural-olive border-natural-olive/30'}`}>
              {!showAnswer ? (
                <div className="space-y-6">
                  <Volume2 className="w-8 h-8 text-natural-bg mx-auto opacity-50" />
                  <h3 className="text-6xl font-black text-white selection:bg-transparent tracking-tighter font-serif">
                    {current.word.text}
                  </h3>
                  <p className="text-stone-100 font-medium uppercase tracking-[0.2em] text-sm italic font-sans">
                    {current.word.phonetic || '/əˈfem(ə)rəl/'}
                  </p>
                  <p className="text-white/40 mt-12 animate-pulse text-sm font-bold uppercase tracking-widest font-sans">
                    Tarjimani ko'rish uchun bosing
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  <div className="space-y-2">
                    <h3 className="text-4xl font-black text-natural-text tracking-tight font-serif">
                      {current.word.text}
                    </h3>
                    <p className="text-2xl font-bold text-natural-olive">
                      {current.word.translation}
                    </p>
                  </div>
                  <div className="h-[1px] w-20 bg-natural-border mx-auto border-dashed border-t" />
                  <div className="space-y-3 px-4">
                    <p className="text-natural-text italic leading-relaxed text-lg font-serif">
                      "{current.word.exampleSentence || 'Example sentence goes here...'}"
                    </p>
                    <p className="text-stone-400 text-sm font-medium font-sans">
                      {current.word.exampleTranslation || 'Example translation...'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Actions Section */}
      <div className="h-32 flex items-center justify-center">
        {!showAnswer ? (
          <Button 
            onClick={() => setShowAnswer(true)}
            className="w-full bg-natural-olive h-16 rounded-3xl text-xl font-bold shadow-xl shadow-natural-olive/10 active:scale-95"
          >
            Javobni ko'rish
          </Button>
        ) : (
          <div className="grid grid-cols-4 gap-4 w-full">
            <ReactionButton color="bg-natural-coral" textColor="text-white" label="Yana" onClick={() => handleReview(1)} rate="0" />
            <ReactionButton color="bg-natural-orange" textColor="text-white" label="Qiyin" onClick={() => handleReview(3)} rate="1" />
            <ReactionButton color="bg-natural-olive" textColor="text-white" label="Yaxshi" onClick={() => handleReview(4)} rate="2" />
            <ReactionButton color="bg-natural-blue" textColor="text-white" label="Oson" onClick={() => handleReview(5)} rate="3" />
          </div>
        )}
      </div>
    </div>
  );
}

function ReactionButton({ color, textColor, label, onClick, rate }: { color: string, textColor: string, label: string, onClick: () => void, rate: string }) {
  return (
    <button 
      onClick={onClick}
      className={`${color} ${textColor} p-3 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all active:scale-90 border border-transparent hover:border-zinc-200 h-24`}
    >
      <span className="text-xs font-black uppercase tracking-tight leading-tight">{label}</span>
    </button>
  );
}
