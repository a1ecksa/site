import React, { useState, useEffect } from "react";
import { PracticeTask } from "../types";
import { PRACTICES } from "../data";
import { 
  Copy, 
  Check, 
  Code,
  CheckCircle,
  GraduationCap,
  ExternalLink
} from "lucide-react";

interface CodePlaygroundProps {
  currentLecture: any; // Kept for prop type compatibility
  selectedPracticeId?: number | null;
  completedPractices?: number[];
  onCompletePractice?: (taskId: number) => void;
  onClearSelectedPractice?: () => void;
}

export default function CodePlayground({ 
  selectedPracticeId,
  completedPractices = [],
  onCompletePractice,
  onClearSelectedPractice
}: CodePlaygroundProps) {
  const [activePracticeTask, setActivePracticeTask] = useState<PracticeTask>(PRACTICES[0]);
  const [copied, setCopied] = useState(false);

  // Sync state if selectedPracticeId is passed from Dashboard
  useEffect(() => {
    if (selectedPracticeId !== undefined && selectedPracticeId !== null) {
      const foundTask = PRACTICES.find(t => t.id === selectedPracticeId);
      if (foundTask) {
        setActivePracticeTask(foundTask);
      }
    }
  }, [selectedPracticeId]);

  const handleSelectPracticeTask = (task: PracticeTask) => {
    setActivePracticeTask(task);
    if (onClearSelectedPractice) onClearSelectedPractice();
  };

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isFinished = completedPractices.includes(activePracticeTask.id);

  return (
    <div className="space-y-6 animate-fade-in" id="code-playground-root">
      
      {/* Page Header */}
      <div className="bg-white p-6 border border-slate-200 rounded-2xl shadow-xs select-none">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-indigo-50 text-indigo-700 rounded-xl flex items-center justify-center">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 font-display">
              Практические задания по Java Core
            </h2>
            <p className="text-xs text-slate-500 font-sans mt-0.5">
              10 зачетных упражнений для закрепления тем лекций на внешнем JVM-компиляторе
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT SIDEBAR SELECTOR */}
        <div className="lg:col-span-4 bg-white p-5 border border-slate-200 rounded-2xl shadow-xs space-y-4 select-none">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-xs text-slate-800 uppercase tracking-wider font-mono">Список заданий:</h3>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 bg-slate-100 text-slate-600 rounded">
                Сдано: {completedPractices.length} / 10
              </span>
            </div>
            
            <div className="space-y-2 max-h-[550px] overflow-y-auto pr-1">
              {PRACTICES.map((task) => {
                const isTaskFinished = completedPractices.includes(task.id);
                const isSelected = activePracticeTask.id === task.id;
                
                return (
                  <button
                    key={task.id}
                    onClick={() => handleSelectPracticeTask(task)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all text-xs cursor-pointer block ${
                      isSelected
                        ? "bg-indigo-50/70 border-indigo-300 text-indigo-950 font-bold shadow-3xs"
                        : "bg-white border-slate-150 text-slate-600 hover:bg-slate-50 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex justify-between items-center text-[10px] font-mono mb-1 select-none">
                      <span className={isSelected ? "text-indigo-600 font-bold" : "text-slate-400"}>
                        Задание {task.id}
                      </span>
                      {isTaskFinished ? (
                        <span className="text-emerald-650 font-bold flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> СДАНО
                        </span>
                      ) : (
                        <span className="text-slate-400">В процессе</span>
                      )}
                    </div>
                    <span className="block text-slate-800 font-semibold truncate">
                      {task.title.replace(/^\d+\.\s/, "")}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT WORKSPACE */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Detailed Task View card */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
            {/* Header banner */}
            <div className="bg-slate-50 border-b border-slate-200 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="px-2 py-0.5 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-full font-mono text-[10.5px] font-bold uppercase tracking-wider select-none">
                  {activePracticeTask.category}
                </span>
                <h3 className="font-extrabold text-slate-900 text-lg font-display select-text">
                  {activePracticeTask.title}
                </h3>
              </div>
              
              {/* Completed Checkbox status trigger */}
              <button
                onClick={() => onCompletePractice && onCompletePractice(activePracticeTask.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer select-none ${
                  isFinished
                    ? "bg-emerald-50 border-emerald-250 text-emerald-850 hover:bg-emerald-100/70 shadow-3xs"
                    : "bg-white border-slate-250 text-slate-700 hover:bg-slate-50"
                }`}
              >
                {isFinished ? (
                  <>
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    <span>✓ Решено (Снять отметку)</span>
                  </>
                ) : (
                  <>
                    <div className="w-4 h-4 rounded-full border border-slate-300"></div>
                    <span>Отметить как выполненное</span>
                  </>
                )}
              </button>
            </div>

            {/* Main content body of task description */}
            <div className="p-6 md:p-8 space-y-6 select-text">
              
              {/* Description */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Описание задачи:</h4>
                <p className="text-sm text-slate-700 leading-relaxed font-sans">
                  {activePracticeTask.description}
                </p>
              </div>

              {/* Instructions Box */}
              <div className="bg-amber-50/50 border border-amber-200 rounded-xl p-5 space-y-2.5">
                <h4 className="text-xs font-extrabold text-amber-950 uppercase tracking-wide font-sans">
                  👉 Что нужно сделать (Инструкция):
                </h4>
                <p className="text-xs text-slate-850 leading-relaxed">
                  {activePracticeTask.instructions}
                </p>
              </div>

              {/* Code template section */}
              <div className="space-y-3">
                <div className="flex justify-between items-center select-none">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Code className="w-4 h-4 text-indigo-650" /> Заготовка Java-кода:
                  </h4>
                  <button
                    onClick={() => handleCopyCode(activePracticeTask.startCode)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg font-bold transition-all cursor-pointer shadow-3xs"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700">Скопировано!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                        <span>Копировать код</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-slate-950 rounded-xl overflow-hidden shadow-inner relative group border border-slate-900">
                  <pre className="p-4 overflow-x-auto text-slate-200 font-mono text-xs leading-relaxed max-h-[300px] whitespace-pre select-text">
                    <code>{activePracticeTask.startCode}</code>
                  </pre>
                </div>
              </div>

              {/* Expected Output block if exists */}
              {activePracticeTask.expectedOutput && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Ожидаемый вывод программы:</h4>
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 font-mono text-xs text-slate-600 whitespace-pre-wrap select-text">
                    {activePracticeTask.expectedOutput}
                  </div>
                </div>
              )}

            </div>

            {/* Footer with a huge link to external compiler */}
            <div className="bg-slate-900 p-6 md:p-8 border-t border-slate-950 flex flex-col md:flex-row items-center justify-between gap-6 select-none">
              <div className="space-y-1 text-center md:text-left">
                <h4 className="text-sm font-extrabold text-amber-400 font-display">
                  Откройте компилятор и запустите ваш класс!
                </h4>
                <p className="text-xs text-slate-400 leading-normal font-sans max-w-md">
                  Нажмите на кнопку справа, вставьте заготовку исходного кода на <strong>CodeChef</strong>, дополните её решением и проверьте работу JVM в живом режиме.
                </p>
              </div>

              <a 
                href="https://www.codechef.com/java-online-compiler" 
                target="_blank" 
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-sm rounded-xl shadow-lg hover:shadow-amber-500/10 transition-all hover:scale-[1.02] shrink-0 font-sans cursor-pointer"
              >
                <span>Запустить на CodeChef</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
