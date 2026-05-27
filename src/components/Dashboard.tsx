import React, { useState } from "react";
import { LECTURES, PRACTICES } from "../data";
import { StudentProgress, Lecture } from "../types";
import { 
  BookOpen, 
  Award, 
  Sparkles, 
  CheckCircle, 
  ArrowRight, 
  Calendar, 
  TrendingUp, 
  BookMarked,
  Layers,
  HelpCircle,
  Terminal,
  Cpu
} from "lucide-react";

interface DashboardProps {
  progress: StudentProgress;
  onSelectLecture: (lecture: Lecture) => void;
  onStartQuiz: (lecture: Lecture) => void;
  onResetProgress: () => void;
  onSelectPractice?: (practiceId: number) => void;
  onGoToChat?: () => void;
}

export default function Dashboard({ 
  progress, 
  onSelectLecture, 
  onStartQuiz,
  onResetProgress,
  onSelectPractice,
  onGoToChat
}: DashboardProps) {
  const [examDate, setExamDate] = useState(() => {
    const saved = localStorage.getItem("java_exam_date");
    return saved || "2026-06-20";
  });

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setExamDate(e.target.value);
    localStorage.setItem("java_exam_date", e.target.value);
  };

  // Calculations for progress
  const totalLecturesCount = LECTURES.length;
  const completedLecturesCount = progress.completedLectures ? progress.completedLectures.length : 0;
  
  const totalQuizzesCount = progress.quizScores ? Object.keys(progress.quizScores).length : 0;
  const completedPracticesCount = progress.completedPractices ? progress.completedPractices.length : 0;
  const totalPracticesCount = PRACTICES.length;

  // Calculate average quiz score (max 3 per quiz)
  const quizScoresList = progress.quizScores ? Object.values(progress.quizScores) : [];
  const averageScore = quizScoresList.length > 0 
    ? Math.round((quizScoresList.reduce((a, b) => a + b, 0) / (quizScoresList.length * 3)) * 100)
    : 0;

  // Calculate Java Exam Readiness percentage:
  // - 40% weight to completed lectures (7)
  // - 40% weight to completed practices (10)
  // - 20% weight to quiz performance (scores scale)
  const lectureWeight = totalLecturesCount > 0 ? (completedLecturesCount / totalLecturesCount) * 40 : 0;
  const practiceWeight = totalPracticesCount > 0 ? (completedPracticesCount / totalPracticesCount) * 40 : 0;
  const quizWeight = totalLecturesCount > 0 
    ? (quizScoresList.reduce((sum, score) => sum + (score / 3), 0) / totalLecturesCount) * 20
    : 0;
  
  const examReadiness = Math.round(lectureWeight + practiceWeight + quizWeight);

  // Time remaining to exam
  const getDaysRemaining = () => {
    const today = new Date();
    const target = new Date(examDate);
    const diffTime = target.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  const daysLeft = getDaysRemaining();

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-root">
      
      {/* Top Banner section - Royal Indigo / Warm Amber accent */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden border border-indigo-500/15 select-none">
        <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none">
          <BookOpen className="w-64 h-64 text-amber-500" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Подготовка к экзаменам Java Core & OCA SE
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight font-display text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-amber-200">
              Учебный Java-Портал
            </h1>
            <p className="text-indigo-200/90 text-xs md:text-sm leading-relaxed">
              7 интерактивных лекций, 10 зачетных практических задач с автоматической проверкой compiler-сигнатур и адаптивный ИИ-Тьютор на базе модели Gemini для идеального усвоения теории.
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-md rounded-2xl p-5 border border-white/10 w-full md:w-auto min-w-[220px] text-center space-y-2">
            <span className="text-xs uppercase tracking-wider text-indigo-300 font-mono block">До зачета / экзамена</span>
            <div className="text-4xl font-black text-amber-400 font-display">
              {daysLeft} {daysLeft === 1 ? "день" : (daysLeft > 1 && daysLeft < 5 ? "дня" : "дней")}
            </div>
            <div className="flex items-center justify-center gap-2 pt-2 border-t border-white/10">
              <Calendar className="w-3.5 h-3.5 text-indigo-350" />
              <input 
                type="date" 
                value={examDate}
                onChange={handleDateChange}
                className="bg-transparent text-xs text-indigo-100 focus:outline-none cursor-pointer font-mono"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Progress Cards with Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Readiness Circular Progress Bar */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col items-center justify-center text-center space-y-4 select-none">
          <h3 className="text-xs font-bold text-slate-500 font-mono tracking-wider uppercase">Прогресс готовности</h3>
          <div className="relative flex items-center justify-center w-36 h-36">
            <svg className="w-full h-full transform -rotate-90">
              <circle 
                cx="72" cy="72" r="62" 
                stroke="#f1f5f9" strokeWidth="10" fill="transparent" 
              />
              <circle 
                cx="72" cy="72" r="62" 
                stroke="#4f46e5" strokeWidth="10" fill="transparent" 
                strokeDasharray={2 * Math.PI * 62}
                strokeDashoffset={2 * Math.PI * 62 * (1 - examReadiness / 100)}
                strokeLinecap="round"
                className="transition-all duration-750 ease-out"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-3xl font-black text-neutral-900 font-display">{examReadiness}%</span>
              <span className="text-[10px] text-slate-400 block uppercase font-mono tracking-tight mt-0.5">Уровень знаний</span>
            </div>
          </div>
          <p className="text-2xs text-slate-500 leading-normal max-w-xs font-sans">
            {examReadiness >= 85 ? "🔥 Великолепная подготовка! Вы в превосходной форме, синтаксис отшлифован." : 
             examReadiness >= 50 ? "👍 Хороший прогресс. Досдайте тесты лекций и завершите оставшиеся практики!" : 
             examReadiness >= 20 ? "📖 Неплохой разгон. Читайте теорию, пишите код в компиляторе." : 
             "⏳ Самое время начать обучение! 7 структурированных тем подготовят вас к любым вопросам."}
          </p>
        </div>

        {/* Dashboard Stats Cards */}
        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Теория пройдена</p>
                <h4 className="text-3xl font-extrabold text-slate-900 mt-2 font-display">
                  {completedLecturesCount} / {totalLecturesCount} <span className="text-xs font-normal text-slate-500 font-sans">лекций</span>
                </h4>
              </div>
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
                <BookMarked className="w-6 h-6" />
              </div>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
              <div 
                className="bg-indigo-600 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${totalLecturesCount > 0 ? (completedLecturesCount / totalLecturesCount) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="text-2xs text-slate-450 mt-2 block font-mono">
              Изучено {completedLecturesCount} из {totalLecturesCount} тем (по 7 страниц в каждой)
            </span>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-slate-400 font-mono uppercase tracking-wider">Практические задачи</p>
                <h4 className="text-3xl font-extrabold text-slate-900 mt-2 font-display">
                  {completedPracticesCount} / {totalPracticesCount} <span className="text-xs font-normal text-slate-500 font-sans">задач</span>
                </h4>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-xl border border-amber-100">
                <Terminal className="w-6 h-6" />
              </div>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 mt-4 overflow-hidden">
              <div 
                className="bg-amber-500 h-2 rounded-full transition-all duration-500" 
                style={{ width: `${totalPracticesCount > 0 ? (completedPracticesCount / totalPracticesCount) * 100 : 0}%` }}
              ></div>
            </div>
            <span className="text-2xs text-slate-450 mt-2 block font-mono">
              Контрольные тесты сданы: <strong className="text-slate-800">{totalQuizzesCount} / {totalLecturesCount}</strong> (ср. рез-т: {averageScore}%)
            </span>
          </div>

          {/* Quick AI Tutor Teaser */}
          <div className="sm:col-span-2 bg-indigo-50/40 rounded-2xl p-5 border border-indigo-100/80 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex gap-3.5 items-start">
              <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-xl shrink-0 mt-0.5">
                <Sparkles className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h5 className="font-extrabold text-indigo-950 text-xs sm:text-sm font-display">
                  Академический ИИ-Тьютор Java
                </h5>
                <p className="text-2xs sm:text-xs text-indigo-900/95 leading-relaxed font-sans">
                  Задавайте сложные теоретические вопросы по Java Core! Наша интерактивная база знаний содержит ответы на 160+ экзаменационных вопросов с мгновенным автоматическим подбором тем.
                </p>
              </div>
            </div>
            <button 
              onClick={onGoToChat}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shrink-0 transition-all cursor-pointer shadow-3xs flex items-center gap-1.5"
            >
              Спросить Тьютора <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Lectures Syllabus List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between select-none">
          <h2 className="text-lg md:text-xl font-extrabold tracking-tight text-slate-950 font-display flex items-center gap-2">
            <Layers className="text-indigo-600 w-5 h-5" /> Учебный план лекций портала
          </h2>
          <button 
            onClick={() => {
              if (window.confirm("Вы уверены, что хотите сбросить весь прогресс обучения? Это сотрет данные о пройденных лекциях, тестах и задачах.")) {
                onResetProgress();
              }
            }}
            className="text-2xs text-red-650 hover:text-red-700 font-bold font-mono border-b border-red-250 pb-0.5 transition-all cursor-pointer"
          >
            Сбросить весь прогресс
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {LECTURES.map((lecture, idx) => {
            const isCompleted = progress.completedLectures ? progress.completedLectures.includes(lecture.id) : false;
            const quizScore = progress.quizScores ? progress.quizScores[lecture.id] : undefined;
            const hasQuizPassed = quizScore !== undefined;

            return (
              <div 
                key={lecture.id} 
                className="group bg-white rounded-2xl p-6 border border-slate-200 hover:border-indigo-400 hover:shadow-md transition-all flex flex-col justify-between space-y-4 relative overflow-hidden"
              >
                {/* Visual decoration band */}
                <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-200 group-hover:bg-indigo-650 transition-colors"></div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-mono select-none">
                    <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-500 font-bold">
                      {lecture.category}
                    </span>
                    <span className="text-slate-400">
                      ~ {lecture.duration}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider font-mono select-none">Тема 0{idx + 1}</span>
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug group-hover:text-indigo-700 transition-colors font-display">
                      {lecture.title.replace(/Лекция \d+: /, "")}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                    {lecture.summary}
                  </p>
                </div>

                {/* Status indicators */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 select-none">
                  <div className="flex gap-2 text-3xs font-mono items-center">
                    <div className="flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${isCompleted ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                      <span className="text-slate-500 font-bold">
                        {isCompleted ? 'ПРОЙДЕНО' : 'НЕ НАЧАТО'}
                      </span>
                    </div>

                    {hasQuizPassed && (
                      <span className="bg-emerald-50 text-emerald-700 px-1.5 py-0.5 rounded font-extrabold text-[9px]">
                        Тест: {quizScore}/3
                      </span>
                    )}
                  </div>

                  <button
                    onClick={() => onSelectLecture(lecture)}
                    className="p-1.5 rounded-full bg-slate-100 group-hover:bg-indigo-600 group-hover:text-white text-slate-600 transition-all cursor-pointer"
                    title="Изучать теорию"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Practices Section (10 Tasks) */}
      <div className="space-y-4 pt-4 animate-fade-in" id="practices-syllabus">
        <div className="flex items-center justify-between select-none">
          <h2 className="text-lg md:text-xl font-extrabold tracking-tight text-slate-950 font-display flex items-center gap-2">
            <Terminal className="text-amber-500 w-5 h-5" /> Контрольные задачи практики (10 шт.)
          </h2>
          <span className="text-xs text-slate-400 font-mono">С автоматическим разбором</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {PRACTICES.map((task) => {
            const isFinished = progress.completedPractices ? progress.completedPractices.includes(task.id) : false;

            return (
              <div 
                key={task.id}
                className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-amber-400 shadow-2xs transition-all flex items-start gap-4"
              >
                <div className={`p-2 rounded-xl shrink-0 border select-none ${
                  isFinished 
                    ? "bg-emerald-50 border-emerald-100 text-emerald-600" 
                    : "bg-amber-50 border-amber-100 text-amber-550"
                }`}>
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex items-center justify-between text-[10px] font-mono select-none">
                    <span className="text-slate-450 uppercase font-bold">{task.category}</span>
                    <span className={`px-2 py-0.5 rounded font-bold ${
                      isFinished ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"
                    }`}>
                      {isFinished ? "СДАНО ✓" : "АКТИВНО"}
                    </span>
                  </div>
                  <h3 className="font-extrabold text-slate-900 text-xs sm:text-sm truncate">{task.title}</h3>
                  <p className="text-2xs sm:text-xs text-slate-500 line-clamp-2 leading-relaxed">{task.description}</p>
                  
                  <div className="pt-2 flex justify-end select-none">
                    <button
                      onClick={() => {
                        if (onSelectPractice) {
                          onSelectPractice(task.id);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-550 hover:bg-amber-600 text-white rounded-xl text-2xs font-bold transition-colors cursor-pointer shadow-3xs"
                    >
                      Решать в симуляторе <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Academic Guide */}
      <div className="bg-slate-100/80 rounded-2xl p-6 border border-slate-200 grid md:grid-cols-2 gap-6 items-center select-none">
        <div className="space-y-3">
          <h4 className="text-sm sm:text-base font-extrabold text-slate-950 font-display flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-indigo-600" /> Как построен процесс зачетной подготовки?
          </h4>
          <ol className="text-xs text-slate-600 list-decimal pl-4 space-y-2 font-sans">
            <li><strong>7 зачетных лекций:</strong> Каждая лекция разделена ровно на 7 удобных шагов-страниц для поэтапного чтения.</li>
            <li><strong>10 контрольных симуляторов кода:</strong> Пишите логику алгоритмов и проверяйте их в реальном времени.</li>
            <li><strong>Контрольные экспресс-тесты:</strong> Ответьте на 3 экзаменационных вопроса по окончании каждой лекции.</li>
            <li><strong>Поддержка Gemini AI тьютора:</strong> Получите мгновенную расшифровку кода или спросите совет.</li>
          </ol>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 space-y-3 text-center">
          <div className="text-2xs font-bold uppercase text-slate-400 font-mono">Методические материалы</div>
          <p className="text-2xs text-slate-500 leading-relaxed font-sans">
            Интерактивный контент и тестовые вопросы составлены в строгом соответствии с зачетными нормативами вузов по Java SE Core и спецификации экзамена Oracle Certified Associate (OCA).
          </p>
          <div className="pt-1">
            <span className="text-3xs font-mono font-bold bg-indigo-50 text-indigo-700 inline-block px-3 py-1 rounded-full border border-indigo-100">
              Стандарт JDK 21 LTS • OCA Prep Edition
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
