import React, { useState, useRef, useEffect } from "react";
import { Lecture } from "../types";
import { TUTOR_QUESTIONS, TutorItem } from "../tutorData";
import { 
  Send, 
  Sparkles, 
  Trash2, 
  User, 
  GraduationCap, 
  Search,
  BookOpen,
  CheckCircle,
  HelpCircle,
  X
} from "lucide-react";

interface Message {
  role: "user" | "model";
  content: string;
}

interface AiTutorProps {
  currentLecture?: Lecture;
  isFloating?: boolean;
  onCloseFloating?: () => void;
}

// 4 iconic recommended presets to show initially
const PRESET_QUESTIONS = [
  "Что такое JVM, JDK, JRE?",
  "В чем разница передачи параметров по ссылке и значению?",
  "Какие типы данных в Java? Чем отличается объект от простых типов данных?",
  "Что такое SOLID? Приведите примеры."
];

export default function AiTutor({ 
  currentLecture, 
  isFloating = false,
  onCloseFloating 
}: AiTutorProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Search index states
  const [searchQuery, setSearchQuery] = useState("");
  const [showMobileList, setShowMobileList] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Initialize welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          role: "model",
          content: `Привет! Я твой академический Тьютор по спецификациям Java Core ☕.

В моей базе загружено **более 160 детальных экзаменационных вопросов** и зачетных билетов по стандартам Oracle Java!

Вы можете ввести любой вопрос в поле ввода ниже, либо выбрать тему из поискового каталога слева.`
        }
      ]);
    }
  }, []);

  // Auto Scroll
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Clean a string to calculate simple keyword overlaps
  const getKeywords = (text: string): string[] => {
    return text
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()? Russian]/g, "")
      .split(/\s+/)
      .filter(w => w.length > 2); // only count words of length 3+
  };

  // Matching algorithm
  const findBestResponse = (query: string): { matched: TutorItem; score: number; secondaryMatches: TutorItem[] } => {
    const cleanQuery = query.toLowerCase().trim();
    const queryWords = getKeywords(cleanQuery);
    
    let bestMatch: TutorItem = TUTOR_QUESTIONS[0];
    let maxOverlapScore = 0;
    const scoresList: { item: TutorItem; score: number }[] = [];

    TUTOR_QUESTIONS.forEach(item => {
      const qText = item.question.toLowerCase();
      
      // 1. Direct exact or substring matches get absolute priority
      if (cleanQuery && (qText.includes(cleanQuery) || cleanQuery.includes(qText))) {
        scoresList.push({ item, score: 100 });
        return;
      }

      // 2. Keyword overlap score
      const itemWords = getKeywords(item.question);
      let matchCount = 0;
      queryWords.forEach(word => {
        if (itemWords.some(iw => iw.includes(word) || word.includes(iw))) {
          matchCount++;
        }
      });

      const percentageScore = queryWords.length > 0 ? (matchCount / queryWords.length) * 100 : 0;
      scoresList.push({ item, score: percentageScore });
    });

    // Sort by score descending
    scoresList.sort((a, b) => b.score - a.score);
    
    // Top match
    const top = scoresList[0];
    const secondary = scoresList.slice(1, 5).map(x => x.item);

    return {
      matched: top.score > 15 ? top.item : scoresList[0].item,
      score: top.score,
      secondaryMatches: secondary
    };
  };

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    // 1. Post user message
    const userMsg: Message = { role: "user", content: textToSend };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      // Collect the current conversation context
      const historyToSend = messages.slice(-15);

      const response = await fetch("/api/tutor/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: textToSend,
          history: historyToSend,
          contextLecture: currentLecture?.title,
        }),
      });

      if (!response.ok) {
        throw new Error("Не удалось связаться с сервером ИИ-тьютора.");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setMessages(prev => [...prev, { role: "model", content: data.text }]);
    } catch (error: any) {
      console.error("Tutor API Error:", error);
      
      // Local fallback in case of server/key issues
      const { matched, score, secondaryMatches } = findBestResponse(textToSend);
      let answerText = "";
      if (score > 15) {
        answerText = `**[Внимание: Оффлайн-режим]**\n\n**Ответ на зачетный вопрос:** «_${matched.question}_»\n\n${matched.answer}`;
      } else {
        answerText = `Не удалось подключить ИИ Тьютора (${error?.message || "ошибка сети"}).\n\nПохожие темы в оффлайн-базе:\n${secondaryMatches.map((m) => `• **${m.question}**`).join("\n\n")}`;
      }
      setMessages(prev => [...prev, { role: "model", content: answerText }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectFromIndex = async (item: TutorItem) => {
    if (isLoading) return;
    setShowMobileList(false);
    
    // Send to the real AI endpoint
    const userMsg: Message = { role: "user", content: item.question };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const historyToSend = messages.slice(-15);
      const response = await fetch("/api/tutor/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: item.question,
          history: historyToSend,
          contextLecture: currentLecture?.title,
        }),
      });

      if (!response.ok) {
        throw new Error("Не удалось связаться с сервером.");
      }

      const data = await response.json();
      if (data.error) {
        throw new Error(data.error);
      }

      setMessages(prev => [...prev, { role: "model", content: data.text }]);
    } catch (error: any) {
      console.error("Index select API Error:", error);
      // Fast high-quality local fallback
      setMessages(prev => [
        ...prev,
        {
          role: "model",
          content: `**[Внимание: Оффлайн-режим]**\n\n**Ответ на выбранный вопрос:** «_${item.question}_»\n\n${item.answer}`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetChat = () => {
    if (window.confirm("Очистить историю диалога с Тьютором?")) {
      setMessages([
        {
          role: "model",
          content: "Диалог сброшен. Я готов ответить на любые новые каверзные вопросы по спецификации и синтаксису Java Core! Выберите вопрос из каталога слева или задайте свой."
        }
      ]);
    }
  };

  // Filter questions dynamically
  const filteredQuestions = TUTOR_QUESTIONS.filter(item => 
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div 
      className={`bg-white border border-slate-200 flex flex-col md:grid md:grid-cols-12 overflow-hidden ${
        isFloating 
          ? "fixed bottom-5 right-5 w-[360px] sm:w-[460px] h-[600px] shadow-2xl rounded-2xl z-50 animate-slide-up" 
          : "h-full min-h-[620px] rounded-2xl shadow-xs"
      }`}
      id="tutor-chat-panel"
    >
      
      {/* DESKTOP INDEX INDEX BAR (Col 4) */}
      {!isFloating && (
        <div className="hidden md:flex md:col-span-4 border-r border-slate-200 flex-col bg-slate-50 overflow-hidden h-full">
          <div className="p-4 border-b border-slate-150 bg-white">
            <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-wider font-mono mb-2 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-600" /> Реестр вопросов ({TUTOR_QUESTIONS.length})
            </h4>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Поиск по теме зачета..."
                className="w-full bg-slate-100 border border-slate-200 rounded-xl py-2 pl-8.5 pr-4 text-xs focus:outline-none focus:bg-white focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 font-sans"
              />
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredQuestions.map((item, idx) => (
              <button
                key={idx}
                onClick={() => handleSelectFromIndex(item)}
                className="w-full text-left p-2 rounded-lg hover:bg-white border border-transparent hover:border-slate-250 transition-all text-2xs cursor-pointer block text-slate-700 leading-normal"
              >
                <span className="font-mono text-indigo-600 font-bold mr-1.5">#{idx + 1}</span>
                <span className="font-semibold text-slate-850">{item.question}</span>
              </button>
            ))}
            {filteredQuestions.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-xs">
                Ничего не найдено
              </div>
            )}
          </div>
        </div>
      )}

      {/* CHAT CONTAINER (Col 8) */}
      <div className={`flex flex-col h-full bg-white ${isFloating ? "w-full" : "md:col-span-8"}`}>
        
        {/* Header bar */}
        <div className="bg-slate-950 text-white px-5 py-4 flex items-center justify-between border-b border-slate-800 select-none">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-indigo-650 rounded-lg text-white">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-bold font-display">Академический Тьютор Java</h3>
              <p className="text-[10px] text-indigo-300 font-mono block truncate max-w-[210px] sm:max-w-xs leading-none">
                Офлайн-База знаний: 160+ зачетных ответов
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Mobile Index Trigger Button */}
            {!isFloating && (
              <button
                onClick={() => setShowMobileList(true)}
                className="md:hidden px-2.5 py-1 text-2xs bg-slate-800 rounded-lg text-slate-300 hover:text-white flex items-center gap-1 cursor-pointer font-bold font-sans"
              >
                <Search className="w-3.5 h-3.5" /> Справочник
              </button>
            )}

            <button 
              onClick={handleResetChat}
              className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-red-400 transition-colors cursor-pointer"
              title="Сбросить историю"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            {isFloating && onCloseFloating && (
              <button 
                onClick={onCloseFloating}
                className="p-1.5 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* MESSAGES LIST AREA */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 select-text">
          {messages.map((msg, index) => {
            const isUser = msg.role === "user";
            return (
              <div 
                key={index}
                className={`flex gap-2.5 max-w-[90%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                <div className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold select-none shadow-3xs ${
                  isUser ? "bg-slate-900 text-white" : "bg-indigo-600 text-white"
                }`}>
                  {isUser ? <User className="w-4 h-4" /> : <GraduationCap className="w-4.5 h-4.5" />}
                </div>

                <div className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-3xs ${
                  isUser 
                    ? "bg-slate-900 text-white rounded-tr-none border border-slate-900" 
                    : "bg-white text-slate-800 border border-slate-200 rounded-tl-none"
                }`}>
                  <div className="space-y-3 whitespace-pre-wrap">
                    {msg.content.split("\n\n").map((part, pidx) => {
                      if (part.startsWith("• **") || part.startsWith("1. **") || part.startsWith("2. **") || part.startsWith("3. **") || part.startsWith("4. **") || part.startsWith("5. **")) {
                        return (
                          <div key={pidx} className="pl-2 border-l-2 border-indigo-400 bg-slate-50/50 py-1 px-2.5 rounded-r-lg font-sans text-xs sm:text-xs">
                            {part}
                          </div>
                        );
                      }
                      if (part.startsWith("```java")) {
                        return (
                          <pre key={pidx} className="p-3 bg-slate-950 text-slate-250 font-mono text-2xs sm:text-xs rounded-xl overflow-x-auto border border-slate-900">
                            <code>{part.replace("```java", "").replace("```", "").trim()}</code>
                          </pre>
                        );
                      }
                      return <p key={pidx} className="font-sans leading-relaxed text-xs sm:text-sm">{part}</p>;
                    })}
                  </div>
                </div>
              </div>
            );
          })}

          {/* SIMULATED AGENT LOADING EFFECT */}
          {isLoading && (
            <div className="flex gap-2.5 max-w-[85%] mr-auto select-none">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4 animate-spin" />
              </div>
              <div className="bg-white border border-slate-200 p-4 rounded-2xl rounded-tl-none shadow-3xs text-xs text-slate-500 font-sans italic flex items-center gap-2.5">
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce"></span>
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce delay-100"></span>
                <span className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-bounce delay-200"></span>
                <span>Тьютор ищет зачетный ответ по базе...</span>
              </div>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* PRESET INTEGRATED GUIDES */}
        {messages.length <= 1 && !isLoading && (
          <div className="bg-slate-50 px-4 py-3 border-t border-slate-150 space-y-1.5 select-none">
            <span className="text-[10px] uppercase text-slate-400 font-mono tracking-wider block">Быстрый запуск (Рекомендуемые тесты):</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {PRESET_QUESTIONS.map((q, qidx) => (
                <button
                  key={qidx}
                  onClick={() => handleSendMessage(q)}
                  className="text-2xs bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-350 p-2.5 rounded-xl text-slate-800 transition-colors text-left cursor-pointer font-bold shadow-3xs line-clamp-1 truncate"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* INPUT FORM PANEL */}
        <div className="p-3.5 bg-white border-t border-slate-100 rounded-b-2xl">
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Задать зачетный вопрос по Java (например: SOLID, Поток, HashMap)..."
              disabled={isLoading}
              className="flex-1 bg-slate-100 border border-slate-250 focus:bg-white focus:border-indigo-600 rounded-xl px-4 py-3 text-xs sm:text-xs focus:outline-none focus:ring-1 focus:ring-indigo-600 transition-all placeholder-slate-400 font-sans"
            />
            <button 
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-150 text-white rounded-xl transition-colors cursor-pointer shrink-0 shadow-3xs"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

      {/* MOBILE POPUP DIRECTORY DRAWER */}
      {showMobileList && !isFloating && (
        <div className="md:hidden fixed inset-0 bg-slate-900/60 z-50 flex flex-col justify-end">
          <div className="bg-white rounded-t-3xl max-h-[85vh] flex flex-col overflow-hidden animate-slide-up">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-800 font-display">Вопросы зачетных билетов</h3>
              <button 
                onClick={() => setShowMobileList(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs"
              >
                ✕
              </button>
            </div>
            <div className="p-4 bg-slate-50 border-b border-slate-200">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Быстрый поиск темы..."
                  className="w-full bg-white border border-slate-200 rounded-xl py-2 pl-8.5 pr-4 text-xs font-sans"
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredQuestions.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectFromIndex(item)}
                  className="w-full text-left p-3 rounded-xl bg-slate-50 hover:bg-white border border-slate-200 text-xs text-slate-850 font-bold block"
                >
                  <span className="font-mono text-indigo-600 mr-2">#{idx + 1}</span>
                  {item.question}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
