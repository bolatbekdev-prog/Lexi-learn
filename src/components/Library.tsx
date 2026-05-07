import { useEffect, useState } from 'react';
import { User } from 'firebase/auth';
import { Word, UserWord } from '../types';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  query, 
  getDocs, 
  setDoc, 
  doc, 
  deleteDoc,
  where,
  limit,
  addDoc
} from 'firebase/firestore';
import { 
  Plus, 
  Check, 
  Search, 
  Volume2,
  BookOpen,
  Trash2,
  X
} from 'lucide-react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'motion/react';

export function Library({ user }: { user: User }) {
  const [words, setWords] = useState<Word[]>([]);
  const [userWordIds, setUserWordIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // New word form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newWordText, setNewWordText] = useState('');
  const [newWordTranslation, setNewWordTranslation] = useState('');
  const [newWordLevel, setNewWordLevel] = useState('B1');

  useEffect(() => {
    fetchWords();
  }, [user]);

  const fetchWords = async () => {
    setLoading(true);
    try {
      // 1. Fetch global words
      const wordsRef = collection(db, 'words');
      const snap = await getDocs(query(wordsRef, limit(100)));
      const wordsList = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Word));
      setWords(wordsList);

      // 2. Fetch user's word progress
      const userWordsRef = collection(db, 'users', user.uid, 'words');
      const userSnap = await getDocs(userWordsRef);
      const userIds = new Set(userSnap.docs.map(doc => doc.id));
      setUserWordIds(userIds);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addWordToStudy = async (word: Word) => {
    try {
      const userWordRef = doc(db, 'users', user.uid, 'words', word.id);
      const newUserWord: UserWord = {
        userId: user.uid,
        wordId: word.id,
        status: 'learning',
        interval: 0,
        repetition: 0,
        ease: 2.5,
        nextReview: new Date().toISOString()
      };
      await setDoc(userWordRef, newUserWord);
      setUserWordIds(prev => new Set([...prev, word.id]));
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/words/${word.id}`);
    }
  };

  const removeWordFromStudy = async (wordId: string) => {
    try {
      const userWordRef = doc(db, 'users', user.uid, 'words', wordId);
      await deleteDoc(userWordRef);
      setUserWordIds(prev => {
        const next = new Set(prev);
        next.delete(wordId);
        return next;
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/words/${wordId}`);
    }
  };

  const addNewCustomWord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWordText || !newWordTranslation) return;

    try {
      const wordsRef = collection(db, 'words');
      const wordDoc = await addDoc(wordsRef, {
        text: newWordText,
        translation: newWordTranslation,
        level: newWordLevel,
        category: 'Personal',
        createdAt: new Date().toISOString()
      });
      
      const wordId = wordDoc.id;
      const newWord: Word = {
        id: wordId,
        text: newWordText,
        translation: newWordTranslation,
        level: newWordLevel,
        category: 'Personal'
      };
      
      setWords(prev => [newWord, ...prev]);
      await addWordToStudy(newWord);
      
      // Reset form
      setNewWordText('');
      setNewWordTranslation('');
      setShowAddForm(false);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredWords = words.filter(w => 
    w.text.toLowerCase().includes(searchTerm.toLowerCase()) || 
    w.translation.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 pb-10">
      <header className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-3xl font-bold tracking-tight text-natural-text font-serif">Kutubxona</h2>
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex items-center gap-2 bg-natural-olive text-white px-4 py-2.5 rounded-2xl font-bold shadow-lg shadow-natural-olive/20 active:scale-95 transition-all text-sm"
          >
            <Plus className="w-4 h-4" />
            Yangi so'z
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
          <input 
            type="text"
            placeholder="Qidirish (inglizcha yoki o'zbekcha)..."
            className="w-full bg-white border border-natural-border rounded-2xl py-4 pl-12 pr-6 focus:ring-2 focus:ring-natural-olive outline-none transition-all shadow-sm font-sans"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      {/* Add New Word Form Modal */}
      <AnimatePresence>
        {showAddForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-6 sm:p-0">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowAddForm(false)}
              className="absolute inset-0 bg-natural-text/40 backdrop-blur-sm" 
            />
            <motion.form 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onSubmit={addNewCustomWord}
              className="relative w-full max-w-md bg-white rounded-[32px] p-8 shadow-2xl border border-natural-border space-y-6"
            >
              <div className="flex justify-between items-center">
                <h3 className="text-2xl font-bold text-natural-text font-serif">Yangi so'z qo'shish</h3>
                <button type="button" onClick={() => setShowAddForm(false)} className="p-2 hover:bg-natural-bg rounded-xl transition-colors">
                  <X className="w-5 h-5 text-stone-400" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase tracking-widest pl-1">Inglizcha</label>
                  <input 
                    autoFocus
                    required
                    placeholder="Word..."
                    className="w-full bg-natural-bg border border-natural-border rounded-2xl py-4 px-6 focus:ring-2 focus:ring-natural-olive outline-none transition-all"
                    value={newWordText}
                    onChange={(e) => setNewWordText(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase tracking-widest pl-1">Tarjimasi</label>
                  <input 
                    required
                    placeholder="Tarjimasi..."
                    className="w-full bg-natural-bg border border-natural-border rounded-2xl py-4 px-6 focus:ring-2 focus:ring-natural-olive outline-none transition-all"
                    value={newWordTranslation}
                    onChange={(e) => setNewWordTranslation(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-stone-400 uppercase tracking-widest pl-1">Daraja</label>
                  <select 
                    className="w-full bg-natural-bg border border-natural-border rounded-2xl py-4 px-6 focus:ring-2 focus:ring-natural-olive outline-none transition-all appearance-none"
                    value={newWordLevel}
                    onChange={(e) => setNewWordLevel(e.target.value)}
                  >
                    <option value="A1">A1 - Beginner</option>
                    <option value="A2">A2 - Elementary</option>
                    <option value="B1">B1 - Intermediate</option>
                    <option value="B2">B2 - Upper-Int</option>
                    <option value="C1">C1 - Advanced</option>
                    <option value="C2">C2 - Proficiency</option>
                  </select>
                </div>
              </div>

              <Button type="submit" className="w-full bg-natural-olive h-14 rounded-2xl text-lg font-bold">
                Qo'shish
              </Button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {loading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-natural-sidebar/50 rounded-[28px] animate-pulse" />
          ))}
        </div>
      ) : words.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="bg-natural-sidebar p-8 rounded-full mb-4">
            <BookOpen className="w-10 h-10 text-stone-400" />
          </div>
          <p className="text-stone-500 font-medium font-sans">Hozircha so'zlar topilmadi.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredWords.map((word) => (
            <motion.div 
              layout
              key={word.id} 
              className="bg-white border border-natural-border rounded-[28px] p-6 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow group"
            >
              <div className="flex gap-4">
                <div className="w-14 h-14 bg-natural-bg rounded-2xl flex items-center justify-center shrink-0 border border-natural-border group-hover:bg-natural-sidebar transition-colors">
                  <Volume2 className="w-6 h-6 text-natural-olive" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-xl text-natural-text font-serif leading-tight">{word.text}</h4>
                    <span className="text-[10px] font-black bg-natural-olive text-white px-2 py-0.5 rounded leading-none uppercase font-sans">
                      {word.level}
                    </span>
                  </div>
                  <p className="text-stone-500 font-medium mt-1 font-sans">{word.translation}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {userWordIds.has(word.id) ? (
                  <>
                    <button 
                      onClick={() => removeWordFromStudy(word.id)}
                      className="text-stone-300 hover:text-natural-coral p-3 transition-colors"
                      title="O'chirish"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                    <div className="bg-white text-natural-olive p-4 rounded-2xl border border-natural-border shadow-sm">
                      <Check className="w-6 h-6 shrink-0" />
                    </div>
                  </>
                ) : (
                  <button 
                    onClick={() => addWordToStudy(word)}
                    className="bg-natural-olive text-white p-4 rounded-2xl hover:bg-natural-olive/90 transition-colors active:scale-90 shadow-md shadow-natural-olive/10"
                  >
                    <Plus className="w-6 h-6 shrink-0" />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
