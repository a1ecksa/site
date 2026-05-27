import React, { useState, useEffect } from "react";
import { LECTURES } from "./data";
import { Lecture, StudentProgress } from "./types";
import Dashboard from "./components/Dashboard";
import LectureView from "./components/LectureView";
import QuizView from "./components/QuizView";
import CodePlayground from "./components/CodePlayground";
import AiTutor from "./components/AiTutor";
import { 
  BookOpen, 
  Terminal, 
  Sparkles, 
  GraduationCap, 
  Award, 
  MessageSquare, 
  X
} from "lucide-react";

// Unique offline storage key for Java progress
const PROGRESS_STORAGE_KEY = "java_exam_prep_progress_v3";

const DEFAULT_PROGRESS: StudentProgress = {
  theme: "light",
  completedLectures: [],
  quizScores: {},
  savedNotes: {},
  completedPractices: []
};

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "lecture" | "playground" | "chat">("dashboard");
  const [selectedLecture, setSelectedLecture] = useState<Lecture | null>(null);
  const [quizMode, setQuizMode] = useState(false);
  const [isFloatingTutorOpen, setIsFloatingTutorOpen] = useState(false);
  
  // Triggers loading a specific practice exercise in CodePlayground
  const [selectedPracticeId, setSelectedPracticeId] = useState<number | null>(null);
  
  // Progress tracker state
  const [progress, setProgress] = useState<StudentProgress>(DEFAULT_PROGRESS);

  // Load progress from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Fallback for older formats
        if (!parsed.completedPractices) {
          parsed.completedPractices = [];
        }
        setProgress(parsed);
      } catch (e) {
        console.error("Failed to parse student progress", e);
      }
    }
  }, []);

  const saveProgressToDisk = (newProgress: StudentProgress) => {
    setProgress(newProgress);
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(newProgress));
  };

  // Mark a lecture as completed read
  const handleMarkAsRead = (lectureId: number) => {
    if (progress.completedLectures.includes(lectureId)) return;
    
    const updated = {
      ...progress,
      completedLectures: [...progress.completedLectures, lectureId]
    };
    saveProgressToDisk(updated);
  };

  // Save quiz score
  const handleSaveQuizScore = (lectureId: number, score: number) => {
    const currentScore = progress.quizScores[lectureId] || 0;
    const finalScore = Math.max(currentScore, score);

    const updated = {
      ...progress,
      quizScores: {
        ...progress.quizScores,
        [lectureId]: finalScore
      }
    };
    saveProgressToDisk(updated);
  };

  // Save notes
  const handleSaveNotes = (lectureId: number, notesText: string) => {
    const updated = {
      ...progress,
      savedNotes: {
        ...progress.savedNotes,
        [lectureId]: notesText
      }
    };
    saveProgressToDisk(updated);
  };

  // Save completed practice
  const handleCompletePractice = (practiceId: number) => {
    const isCompleted = progress.completedPractices.includes(practiceId);
    const updatedPractices = isCompleted
      ? progress.completedPractices.filter(id => id !== practiceId)
      : [...progress.completedPractices, practiceId];
    
    const updated = {
      ...progress,
      completedPractices: updatedPractices
    };
    saveProgressToDisk(updated);
  };

  // Reset entire progress
  const handleResetProgress = () => {
    saveProgressToDisk(DEFAULT_PROGRESS);
    setActiveTab("dashboard");
    setSelectedLecture(null);
    setQuizMode(false);
    setSelectedPracticeId(null);
  };

  // Context triggers
  const handleSelectLecture = (lecture: Lecture) => {
    setSelectedLecture(lecture);
    setQuizMode(false);
    setActiveTab("lecture");
  };

  const handleSelectPracticeNav = (practiceId: number) => {
    setSelectedPracticeId(practiceId);
    setActiveTab("playground");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col justify-between">
      
      {/* Dynamic Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs select-none animate-fade-in">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Brand cap */}
          <div 
            onClick={() => {
              setActiveTab("dashboard");
              setSelectedLecture(null);
              setQuizMode(false);
              setSelectedPracticeId(null);
            }}
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-8.5 h-8.5 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-lg italic shadow-md border border-indigo-500 animate-pulse">
              ☕
            </div>
            <div>
              <h1 className="text-md font-extrabold text-slate-800 tracking-tight font-display">
                JavaPortal <span className="text-indigo-600 font-medium font-sans">Учебный Хостинг</span>
              </h1>
            </div>
          </div>

          {/* Nav menu links */}
          <nav className="hidden md:flex items-center gap-1.5">
            <button
              onClick={() => {
                setActiveTab("dashboard");
                setSelectedLecture(null);
                setQuizMode(false);
                setSelectedPracticeId(null);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-indigo-50 text-indigo-700 font-black shadow-3xs"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Award className="w-4 h-4" /> Личный Прогресс
            </button>
            
            <button
              onClick={() => {
                const target = selectedLecture || LECTURES[0];
                handleSelectLecture(target);
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "lecture"
                  ? "bg-indigo-50 text-indigo-700 font-black shadow-3xs"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <BookOpen className="w-4 h-4" /> Лекции (7)
            </button>

            <button
              onClick={() => {
                setActiveTab("playground");
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "playground"
                  ? "bg-indigo-50 text-indigo-700 font-black shadow-3xs"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Terminal className="w-4 h-4" /> Практика
            </button>

            <button
              onClick={() => setActiveTab("chat")}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "chat"
                  ? "bg-indigo-50 text-indigo-700 font-black shadow-3xs"
                  : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
              }`}
            >
              <Sparkles className="w-4 h-4" /> ИИ-Тьютор
            </button>
          </nav>

          {/* Quick Stats bubble */}
          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex flex-col items-end text-right font-mono text-[10px] font-bold text-slate-400">
              <span className="text-slate-700 font-black">Теория: {progress.completedLectures.length} / 7</span>
              <span>Тесты: {Object.keys(progress.quizScores).length} / 7</span>
              <span className="text-amber-600">Код: {progress.completedPractices.length} / 10</span>
            </div>
          </div>

        </div>
      </header>

      {/* Mobile Tab bar controls */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-slate-200 shadow px-4 py-2 flex items-center justify-around select-none">
        <button
          onClick={() => {
            setActiveTab("dashboard");
            setSelectedLecture(null);
            setQuizMode(false);
            setSelectedPracticeId(null);
          }}
          className={`flex flex-col items-center gap-1 p-1 text-[10px] font-bold cursor-pointer ${
            activeTab === "dashboard" ? "text-indigo-600 font-extrabold" : "text-slate-400 font-medium"
          }`}
        >
          <Award className="w-4.5 h-4.5" />
          <span>Кабинет</span>
        </button>

        <button
          onClick={() => {
            const target = selectedLecture || LECTURES[0];
            handleSelectLecture(target);
          }}
          className={`flex flex-col items-center gap-1 p-1 text-[10px] font-bold cursor-pointer ${
            activeTab === "lecture" ? "text-indigo-600 font-extrabold" : "text-slate-400 font-medium"
          }`}
        >
          <BookOpen className="w-4.5 h-4.5" />
          <span>Лекции</span>
        </button>

        <button
          onClick={() => {
            setActiveTab("playground");
          }}
          className={`flex flex-col items-center gap-1 p-1 text-[10px] font-bold cursor-pointer ${
            activeTab === "playground" ? "text-indigo-600 font-extrabold" : "text-slate-400 font-medium"
          }`}
        >
          <Terminal className="w-4.5 h-4.5" />
          <span>Практика</span>
        </button>

        <button
          onClick={() => setActiveTab("chat")}
          className={`flex flex-col items-center gap-1 p-1 text-[10px] font-bold cursor-pointer ${
            activeTab === "chat" ? "text-indigo-600 font-extrabold" : "text-slate-400 font-medium"
          }`}
        >
          <Sparkles className="w-4.5 h-4.5" />
          <span>Тьютор</span>
        </button>
      </div>

      {/* Main Body container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full pb-20 md:pb-12">
        
        {/* Render Tab Screens */}
        {activeTab === "dashboard" && (
          <Dashboard
            progress={progress}
            onSelectLecture={handleSelectLecture}
            onStartQuiz={(lecture) => {
              setSelectedLecture(lecture);
              setQuizMode(true);
              setActiveTab("lecture");
            }}
            onResetProgress={handleResetProgress}
            onSelectPractice={handleSelectPracticeNav}
            onGoToChat={() => setActiveTab("chat")}
          />
        )}

        {activeTab === "lecture" && selectedLecture && (
          <div>
            {!quizMode ? (
              <LectureView
                lecture={selectedLecture}
                isCompleted={progress.completedLectures.includes(selectedLecture.id)}
                onBack={() => {
                  setActiveTab("dashboard");
                  setSelectedLecture(null);
                }}
                onMarkAsRead={handleMarkAsRead}
                onOpenQuiz={() => setQuizMode(true)}
                onOpenPlayground={() => setActiveTab("playground")}
                savedNotes={progress.savedNotes[selectedLecture.id] || ""}
                onSaveNotes={handleSaveNotes}
              />
            ) : (
              <QuizView
                lecture={selectedLecture}
                onFinishQuiz={(score) => {
                  handleSaveQuizScore(selectedLecture.id, score);
                  handleMarkAsRead(selectedLecture.id);
                }}
                onBackToLecture={() => setQuizMode(false)}
              />
            )}
          </div>
        )}

        {activeTab === "playground" && (
          <CodePlayground 
            currentLecture={selectedLecture || LECTURES[0]} 
            selectedPracticeId={selectedPracticeId}
            completedPractices={progress.completedPractices}
            onCompletePractice={handleCompletePractice}
            onClearSelectedPractice={() => setSelectedPracticeId(null)}
          />
        )}

        {activeTab === "chat" && (
          <div className="max-w-4xl mx-auto h-[600px] shadow-sm">
            <AiTutor 
              currentLecture={selectedLecture || undefined} 
              isFloating={false} 
            />
          </div>
        )}

      </main>

      {/* Floating conversational Assistant drawer for quick study lookup */}
      {activeTab !== "chat" && (
        <>
          <button
            onClick={() => setIsFloatingTutorOpen(prev => !prev)}
            className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-2xl flex items-center gap-2 font-extrabold text-xs border border-indigo-500/20 cursor-pointer animate-bounce select-none"
            title="Спросить ИИ-Преподавателя"
          >
            {isFloatingTutorOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <>
                <MessageSquare className="w-5 h-5" />
                <span className="hidden sm:inline">Спросить ИИ-Тьютора</span>
              </>
            )}
          </button>
          
          {isFloatingTutorOpen && (
            <AiTutor
              currentLecture={selectedLecture || undefined}
              isFloating={true}
              onCloseFloating={() => setIsFloatingTutorOpen(false)}
            />
          )}
        </>
      )}

      {/* Academic structural Human-Label footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-center select-none pb-24 md:pb-8">
        <div className="max-w-7xl mx-auto px-4 text-3xs sm:text-2xs text-slate-400 space-y-1">
          <p>© 2026 Учебный зачетный портал «Java Study Portal & Core». Все права защищены.</p>
          <p>Разработано в соответствии с нормативами профессиональных билетов и стандартами Oracle Java.</p>
        </div>
      </footer>

    </div>
  );
}
