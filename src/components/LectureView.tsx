import React, { useState, useEffect } from "react";
import { Lecture } from "../types";
import { 
  ArrowLeft, 
  BookOpen, 
  HelpCircle, 
  Cpu, 
  FileText, 
  PenSquare, 
  CheckCircle,
  PlayCircle,
  Lightbulb,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from "lucide-react";

interface LectureViewProps {
  lecture: Lecture;
  isCompleted: boolean;
  onBack: () => void;
  onMarkAsRead: (id: number) => void;
  onOpenQuiz: () => void;
  onOpenPlayground: () => void;
  savedNotes: string;
  onSaveNotes: (id: number, notes: string) => void;
}

export default function LectureView({
  lecture,
  isCompleted,
  onBack,
  onMarkAsRead,
  onOpenQuiz,
  onOpenPlayground,
  savedNotes,
  onSaveNotes,
}: LectureViewProps) {
  const [activeTab, setActiveTab] = useState<"text" | "summary">("text");
  const [currentPage, setCurrentPage] = useState(0); // 7 pages: index 0 to 6
  const [localNotes, setLocalNotes] = useState(savedNotes);
  const [isNotesSaved, setIsNotesSaved] = useState(false);

  // Synchronize notes and page reset when lecture changes
  useEffect(() => {
    setLocalNotes(savedNotes);
    setCurrentPage(0);
  }, [savedNotes, lecture.id]);

  const handleSaveNotes = () => {
    onSaveNotes(lecture.id, localNotes);
    setIsNotesSaved(true);
    setTimeout(() => {
      setIsNotesSaved(false);
    }, 2000);
  };

  // Convert rich markdown sections to styled JSX
  const renderFormattedMarkdown = (markdown: string) => {
    if (!markdown) return <p className="text-slate-500 italic">Контент страницы отсутствует.</p>;
    
    const lines = markdown.split("\n");
    let inCodeBlock = false;
    let codeString = "";

    return lines.map((line, idx) => {
      // Code block check
      if (line.trim().startsWith("```")) {
        if (!inCodeBlock) {
          inCodeBlock = true;
          codeString = "";
          return null; // Skip line
        } else {
          inCodeBlock = false;
          // Render accumulated code
          const completedCode = codeString;
          return (
            <div key={`code-${idx}`} className="my-5 rounded-xl overflow-hidden bg-slate-950 border border-slate-900 shadow-md font-mono text-xs md:text-sm">
              <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800/80 flex justify-between items-center">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-500/90"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/90"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/90"></div>
                  <span className="ml-2 text-2xs font-mono font-medium text-slate-400">Main.java</span>
                </div>
                <span className="text-3xs text-amber-400 uppercase tracking-widest font-mono font-bold">Java bytecode</span>
              </div>
              <pre className="p-4 text-slate-100 overflow-x-auto leading-relaxed select-text bg-slate-950">
                <code>{completedCode.trim()}</code>
              </pre>
            </div>
          );
        }
      }

      if (inCodeBlock) {
        codeString += line + "\n";
        return null;
      }

      // Headers parsing
      if (line.trim().startsWith("### ")) {
        return (
          <h3 key={idx} className="text-lg md:text-xl font-bold tracking-tight text-slate-900 mt-6 mb-3 font-display flex items-center gap-2">
            <span className="inline-block w-2.5 h-2.5 rounded-sm bg-indigo-600"></span>
            {line.replace("### ", "")}
          </h3>
        );
      }

      if (line.trim().startsWith("#### ")) {
        return (
          <h4 key={idx} className="text-sm md:text-base font-semibold text-slate-800 mt-4 mb-2 font-display">
            {line.replace("#### ", "")}
          </h4>
        );
      }

      // List parsing
      if (line.trim().startsWith("* ") || line.trim().startsWith("- ")) {
        const text = line.trim().substring(2);
        const formattedText = parseBoldText(text);
        return (
          <ul key={idx} className="list-disc pl-5 mb-2 text-slate-600 text-xs md:text-sm leading-relaxed">
            <li>{formattedText}</li>
          </ul>
        );
      }

      if (line.trim().match(/^\d+\.\s/)) {
        const text = line.trim().replace(/^\d+\.\s/, "");
        const formattedText = parseBoldText(text);
        return (
          <ol key={idx} className="list-decimal pl-5 mb-2 text-slate-600 text-xs md:text-sm leading-relaxed font-sans">
            <li>{formattedText}</li>
          </ol>
        );
      }

      // Horizontal Rule
      if (line.trim() === "---") {
        return <hr key={idx} className="my-5 border-slate-200" />;
      }

      // Regular Paragraphs with support for bold parse
      if (line.trim() !== "") {
        return (
          <p key={idx} className="text-slate-600 text-xs md:text-sm leading-relaxed mb-3.5">
            {parseBoldText(line)}
          </p>
        );
      }

      return <div key={idx} className="h-1"></div>;
    });
  };

  // Helper function to render bold formatting string: **some text** -> <strong>
  const parseBoldText = (text: string) => {
    const parts = text.split(/\*\*([^*]+)\*\*/);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-bold text-slate-900 bg-amber-500/15 px-0.5 rounded">{part}</strong>;
      }
      
      // Inline code `code`
      const codeParts = part.split(/`([^`]+)`/);
      return codeParts.map((subPart, subIdx) => {
        if (subIdx % 2 === 1) {
          return <code key={`code-${subIdx}`} className="bg-slate-100 text-amber-700 font-mono text-[0.8rem] px-1 py-0.5 rounded border border-slate-200">{subPart}</code>;
        }
        return subPart;
      });
    });
  };

  // Get current page markdown text (guaranteed 7 lengths)
  const currentPageContent = lecture.contentPages && lecture.contentPages[currentPage] 
    ? lecture.contentPages[currentPage] 
    : "";

  return (
    <div className="space-y-6 animate-fade-in" id="lecture-view-root">
      
      {/* Top action header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-indigo-600 transition-colors py-1 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Назад на главную
        </button>

        <div className="flex items-center gap-2 w-full sm:w-auto select-none">
          {isCompleted ? (
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-xs font-bold font-mono">
              <CheckCircle className="w-4 h-4" /> Раздел полностью пройден
            </div>
          ) : (
            <button 
              onClick={() => {
                onMarkAsRead(lecture.id);
                // Trigger visual completion alert
                const notify = document.getElementById("paged-completion-congrats");
                if (notify) notify.classList.remove("hidden");
              }}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
            >
              Отметить тему как прочитанную
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Left is lecture text, Right is Study Notepad / Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Course content Panel */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden flex flex-col justify-between">
          
          {/* Lecture Info area */}
          <div className="p-6 md:p-8 border-b border-slate-100 bg-slate-50/50 space-y-4 select-none">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-md bg-indigo-50 border border-indigo-100 text-indigo-700 font-mono font-bold text-2xs uppercase">
                {lecture.category}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                ⌚ Время на освоение ~ {lecture.duration}
              </span>
            </div>
            
            <div className="space-y-2">
              <h1 className="text-2xl md:text-3xl font-extrabold text-slate-950 tracking-tight font-display">
                {lecture.title}
              </h1>
              <p className="text-slate-500 text-xs md:text-sm italic font-medium">
                {lecture.subtitle}
              </p>
            </div>

            {/* View tab selector */}
            <div className="flex p-0.5 bg-slate-100 rounded-lg w-max border border-slate-200">
              <button 
                onClick={() => setActiveTab("text")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "text" 
                    ? "bg-white text-slate-900 shadow-3xs" 
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" /> Подробная лекция
              </button>
              <button 
                onClick={() => setActiveTab("summary")}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-md text-xs font-bold transition-all cursor-pointer ${
                  activeTab === "summary" 
                    ? "bg-white text-slate-900 shadow-3xs" 
                    : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <FileText className="w-3.5 h-3.5" /> Шпаргалка-Резюме
              </button>
            </div>
          </div>

          {/* Sub content text Area */}
          <div className="p-6 md:p-8 flex-1 select-text">
            {activeTab === "text" ? (
              <div className="space-y-6">
                
                {/* 7-Page Dot Stepper Navigation Header */}
                <div className="bg-slate-50/80 border border-slate-200/60 rounded-xl p-4 flex flex-col gap-3 justify-between items-center select-none mb-6">
                  <div className="flex items-center justify-between w-full">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wide font-mono">
                      Раздел {currentPage + 1} из 7
                    </span>
                    <span className="text-3xs font-mono font-semibold text-indigo-600 bg-indigo-50/70 border border-indigo-100 px-2 py-0.5 rounded">
                      Прогресс темы: {Math.round(((currentPage + 1) / 7) * 100)}%
                    </span>
                  </div>
                  
                  {/* Stepper Dots */}
                  <div className="flex items-center gap-2 w-full pt-1">
                    {Array.from({ length: 7 }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setCurrentPage(i)}
                        className={`h-2.5 rounded-full flex-1 transition-all cursor-pointer ${
                          i === currentPage 
                            ? "bg-indigo-600 w-8" 
                            : i < currentPage 
                            ? "bg-emerald-500" 
                            : "bg-slate-200 hover:bg-slate-300"
                        }`}
                        title={`Перейти к странице ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>

                {/* Actual Page Markdown Content */}
                <div className="markdown-body select-text">
                  {renderFormattedMarkdown(currentPageContent)}
                </div>

                {/* Bottom Pager Controls */}
                <div className="pt-6 border-t border-slate-100 flex items-center justify-between select-none">
                  <button
                    onClick={() => {
                      if (currentPage > 0) setCurrentPage(prev => prev - 1);
                    }}
                    disabled={currentPage === 0}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs bg-slate-100 hover:bg-slate-200 disabled:opacity-45 disabled:cursor-not-allowed transition-all font-bold text-slate-700 rounded-lg cursor-pointer border border-slate-200"
                  >
                    <ChevronLeft className="w-4 h-4" /> Предыдущий шаг
                  </button>

                  <div className="text-xs font-mono font-bold text-slate-400">
                    стр. {currentPage + 1} / 7
                  </div>

                  {currentPage < 6 ? (
                    <button
                      onClick={() => {
                        setCurrentPage(prev => prev + 1);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs bg-indigo-600 hover:bg-indigo-700 transition-all font-bold text-white rounded-lg cursor-pointer shadow-xs"
                    >
                      Следующий шаг <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        onMarkAsRead(lecture.id);
                        const congrats = document.getElementById("paged-completion-congrats");
                        if (congrats) congrats.classList.remove("hidden");
                      }}
                      className="inline-flex items-center gap-1.5 px-4.5 py-2 text-xs bg-emerald-600 hover:bg-emerald-700 transition-all font-extrabold text-white rounded-lg cursor-pointer shadow-md"
                    >
                      Завершить чтение лекции! 🎉
                    </button>
                  )}
                </div>

                {/* Animated Congrats Card */}
                <div 
                  id="paged-completion-congrats" 
                  className="hidden bg-emerald-50 border border-emerald-100 rounded-xl p-4.5 text-slate-900 animate-fade-in flex gap-3.5 items-start mt-4"
                >
                  <Sparkles className="w-5 h-5 text-emerald-600 animate-bounce shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-emerald-950 text-xs sm:text-sm font-display">Лекция прочитана! Прогресс обновлен.</h5>
                    <p className="text-2xs sm:text-xs text-emerald-800">
                      Отлично! Вы освоили все 7 разделов лекции. Ознакомьтесь со шпаргалкой справа, сдайте проверочный зачетный тест-экспресс или перейдите к решению практических задач в компиляторе.
                    </p>
                  </div>
                </div>

              </div>
            ) : (
              <div className="space-y-6">
                <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 flex gap-3 items-start select-none">
                  <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-amber-900 font-mono uppercase tracking-wider">Суть билета простыми словами:</h4>
                    <p className="text-xs text-amber-800 leading-relaxed font-sans">
                      Лекционная выжимка и ответы на самые опасные вопросы академической комиссии на зачете по Java SE. Повторите перед экзаменационным билетом!
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-bold text-slate-900 font-display select-none">Главные шпаргалки по теме лекции:</h3>
                  
                  <div className="bg-slate-50 rounded-xl p-5 border border-slate-200/60 space-y-4 select-text">
                    <p className="font-semibold text-slate-850 text-sm leading-relaxed">
                      🔥 {lecture.summary}
                    </p>
                    <div className="text-xs text-slate-600 space-y-4 pt-4 border-t border-slate-200">
                      <div>
                        <strong className="text-slate-950 block font-mono">1. Ключевые слова и определения билета:</strong>
                        <span className="leading-relaxed text-slate-500 block mt-1 font-sans">
                          {lecture.id === 1 && "JVM (Виртуальная машина), JRE (Среда запуска Java), JDK (Инструменты разработчика), Байт-код (файлы .class), JIT-компилятор (динамический оптимизатор), ClassLoader, GC."}
                          {lecture.id === 2 && "Memory: Stack (локальные переменные и ссылки) против Heap (динамическая память всех объектов). Ссылки лежат на стеке, объекты — в куче."}
                          {lecture.id === 3 && "Управляющие структуры: if-else, циклы while/do-while, усовершенствованный switch-expressions, одномерные и двумерные (рваные) массивы."}
                          {lecture.id === 4 && "Принципы ООП: Инкапсуляция (семейство геттеров/сеттеров), Наследование (extends, одиночное деление предков, super), Ссылочный Полиморфизм (Override)."}
                          {lecture.id === 5 && "Абстракции: abstract классы (содержат состояние, нельзя вызвать new) и интерфейсы (множественная имплементация, default-методы, статические константы)."}
                          {lecture.id === 6 && "Exception Hierarchy: Throwable, Error (необрабатываемые сбои), Checked (должны быть обработаны) vs Unchecked (ошибки логики RuntimeException)."}
                          {lecture.id === 7 && "Collections Framework: List (ArrayList, LinkedList), Set (HashSet и контракт equals/hashCode), Map (HashMap, бакеты и красно-черные деревья) и Stream API."}
                        </span>
                      </div>
                      <div>
                        <strong className="text-slate-950 block font-mono">2. Опасные ловушки на экзаменах:</strong>
                        <span className="leading-relaxed text-slate-500 block mt-1 font-sans">
                          {lecture.id === 1 && "Вопрос: Что такое WORA? Ответ: Платформонезависимость. javac компилирует исходник в байт-код .class. Предустановленная под конкретную OS виртуальная машина JVM запускает этот байт-код локально."}
                          {lecture.id === 2 && "Вопрос: Сравниваются ли строки через ==? Ответ: Нет, == сверяет идентичность адресов ссылок на стеке. Текстовое содержимое String всегда сравнивают через метод .equals()."}
                          {lecture.id === 3 && "Вопрос: Может ли размер массива превысить 2 миллиарда? Ответ: Нет, индексы в Java описываются типом int. Предел размера массива — Integer.MAX_VALUE."}
                          {lecture.id === 4 && "Вопрос: Вызываются ли конструкторы при наследовании? Ответ: Да, конструктор подкласса всегда сначала неявно или явно вызывает конструктор родителя super() первой строчкой."}
                          {lecture.id === 5 && "Вопрос: Имеется ли конфликт у одинаковых default-методов? Ответ: Да, если класс имплементирует два интерфейса с идентичной дефолтной сигнатурой, возникнет ошибка компиляции. Нужно переопределить метод вручную."}
                          {lecture.id === 6 && "Вопрос: Всегда ли срабатывает блок finally? Ответ: Да, кроме аварийного завершения JVM (System.exit(0)), зависания ОС или бесконечного цикла."}
                          {lecture.id === 7 && "Вопрос: Как HashMap решает проблему коллизий? Ответ: Элементы с одинаковым хэшем кладутся в связанный список (bucket). Начиная с 8 элементов, список преобразуется в бинарное дерево ( красно-черное)."}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Panel: Notes Pad and Action Cards */}
        <div className="space-y-6 select-none">
          
          {/* Practice Action list */}
          <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-sm space-y-4">
            <h3 className="font-extrabold text-base font-display flex items-center gap-2">
              <Cpu className="text-amber-500 w-5 h-5" /> Закрепление материала
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed font-sans">
              Теория без практики быстро забывается! Пройдите тестирование или поупражняйтесь в симуляторе.
            </p>

            <div className="space-y-3 pt-2">
              <button 
                onClick={onOpenPlayground}
                className="w-full inline-flex items-center justify-between p-3.5 bg-slate-800 hover:bg-slate-750 rounded-xl text-left border border-slate-700/50 transition-all cursor-pointer group"
              >
                <div className="flex gap-2.5 items-center">
                  <PlayCircle className="w-5 h-5 text-amber-550 group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="text-xs font-bold block text-slate-100">Интерактивный симулятор</span>
                    <span className="text-3xs text-slate-450 block">Написание и компиляция кода</span>
                  </div>
                </div>
              </button>

              <button 
                onClick={onOpenQuiz}
                className="w-full inline-flex items-center justify-between p-3.5 bg-slate-800 hover:bg-slate-750 rounded-xl text-left border border-slate-700/50 transition-all cursor-pointer group"
              >
                <div className="flex gap-2.5 items-center">
                  <HelpCircle className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                  <div>
                    <span className="text-xs font-bold block text-slate-100">Пройти Зачетный Тест</span>
                    <span className="text-3xs text-slate-450 block">Контрольные вопросы билета</span>
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Persistent Personal Notes scratchpad */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-extrabold text-sm font-display text-slate-900 flex items-center gap-2">
              <PenSquare className="text-indigo-600 w-4 h-4" /> Ваши пометки по теме
            </h3>
            <p className="text-3xs text-slate-500 leading-relaxed font-sans">
              Собственные формулы, пометки или шпаргалки. Они сохраняются в локальную память браузера автоматически.
            </p>
            <textarea
              className="w-full h-40 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-1 focus:ring-indigo-500 focus:outline-none resize-none placeholder-slate-400 font-sans"
              placeholder="Введите свои заметки по лекции..."
              value={localNotes}
              onChange={(e) => setLocalNotes(e.target.value)}
            />
            <div className="flex justify-between items-center pt-1">
              <span className="text-3xs text-slate-400 uppercase font-mono tracking-wider">
                {isNotesSaved ? "Сохранено! ✓" : "Готово к сохранению"}
              </span>
              <button
                onClick={handleSaveNotes}
                className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold select-none transition-colors cursor-pointer"
              >
                Записать
              </button>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
