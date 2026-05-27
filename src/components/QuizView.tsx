import React, { useState } from "react";
import { Lecture, QuizQuestion } from "../types";
import { 
  CheckCircle, 
  XCircle, 
  Award, 
  ArrowRight, 
  BookOpen, 
  RefreshCw, 
  GraduationCap
} from "lucide-react";

interface QuizViewProps {
  lecture: Lecture;
  onFinishQuiz: (score: number) => void;
  onBackToLecture: () => void;
}

export default function QuizView({
  lecture,
  onFinishQuiz,
  onBackToLecture
}: QuizViewProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [openAnswerText, setOpenAnswerText] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const questions: QuizQuestion[] = lecture.quiz;
  const currentQuestion = questions[currentIdx];

  const checkOpenCorrect = (question: QuizQuestion, answerText: string) => {
    if (!question.correctAnswer) return false;
    const cleanAnswer = answerText.trim().toLowerCase();
    return question.correctAnswer.split("|").some(ans => ans.trim().toLowerCase() === cleanAnswer);
  };

  const isCurrentAnswerCorrect = () => {
    const qType = currentQuestion?.type || "multiple";
    if (qType === "multiple" || qType === "boolean") {
      return selectedOption === currentQuestion?.correctIndex;
    } else {
      return checkOpenCorrect(currentQuestion, openAnswerText);
    }
  };

  const handleOptionSelect = (idx: number) => {
    if (isSubmitted) return; // Prevent change after answer submit
    setSelectedOption(idx);
  };

  const handleSubmitAnswer = () => {
    if (isSubmitted) return;

    const qType = currentQuestion.type || "multiple";
    if (qType === "multiple" || qType === "boolean") {
      if (selectedOption === null) return;
      setIsSubmitted(true);
      if (selectedOption === currentQuestion.correctIndex) {
        setScore(prev => prev + 1);
      }
    } else if (qType === "open") {
      if (!openAnswerText.trim()) return;
      setIsSubmitted(true);
      if (checkOpenCorrect(currentQuestion, openAnswerText)) {
        setScore(prev => prev + 1);
      }
    }
  };

  const handleNextQuestion = () => {
    const wasCorrect = isCurrentAnswerCorrect();
    setSelectedOption(null);
    setOpenAnswerText("");
    setIsSubmitted(false);

    if (currentIdx + 1 < questions.length) {
      setCurrentIdx(prev => prev + 1);
    } else {
      setQuizFinished(true);
      // Pass the fully computed score to the parent handler
      onFinishQuiz(score + (wasCorrect ? 0 : 0)); // score is already updated by handleSubmitAnswer
    }
  };

  const handleRestartQuiz = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setOpenAnswerText("");
    setIsSubmitted(false);
    setScore(0);
    setQuizFinished(false);
  };

  const isSubmitDisabled = () => {
    const qType = currentQuestion?.type || "multiple";
    if (qType === "multiple" || qType === "boolean") {
      return selectedOption === null;
    } else {
      return !openAnswerText.trim();
    }
  };

  const currentOptions = currentQuestion?.options || (currentQuestion?.type === "boolean" ? ["Да (True)", "Нет (False)"] : []);

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 md:p-8 max-w-3xl mx-auto animate-fade-in" id="quiz-view-root">
      
      {/* Quiz Header */}
      {!quizFinished && (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-200 mb-6 select-none">
          <div className="space-y-1">
            <span className="text-3xs font-bold text-indigo-600 uppercase tracking-widest font-mono">Контрольный мини-зачет</span>
            <div className="flex items-center gap-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono uppercase ${
                currentQuestion?.type === "open" ? "bg-amber-100 text-amber-800" :
                currentQuestion?.type === "boolean" ? "bg-blue-100 text-blue-800" :
                "bg-indigo-100 text-indigo-850"
              }`}>
                {currentQuestion?.type === "open" ? "Открытый ответ" :
                 currentQuestion?.type === "boolean" ? "Логический" :
                 "Тест"}
              </span>
              <h2 className="text-xl font-bold text-slate-900 font-display">
                {lecture.title.replace(/Лекция \d+: /, "")}
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold px-3 py-1 bg-slate-100 text-slate-600 rounded-full font-mono">
              Вопрос {currentIdx + 1} из {questions.length}
            </span>
          </div>
        </div>
      )}

      {/* Main quiz interface */}
      {!quizFinished ? (
        <div className="space-y-6">
          {/* Question Text */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 select-text">
            <h3 className="text-base md:text-md font-bold text-slate-900 leading-normal font-display">
              {currentQuestion.question}
            </h3>
          </div>

          {/* Options / Input list based on type */}
          {(currentQuestion.type === "multiple" || currentQuestion.type === "boolean" || !currentQuestion.type) ? (
            <div className="space-y-3">
              {currentOptions.map((option, idx) => {
                // Custom styles for options depending on state
                let optionStyle = "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-3xs hover:border-slate-300";
                let iconElement = null;

                if (selectedOption === idx) {
                  optionStyle = "border-indigo-600 bg-indigo-50/40 text-indigo-900 font-semibold shadow-sm";
                }

                if (isSubmitted) {
                  if (idx === currentQuestion.correctIndex) {
                    optionStyle = "border-emerald-500 bg-emerald-50/30 text-emerald-950 font-bold shadow-xs";
                    iconElement = <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />;
                  } else if (selectedOption === idx) {
                    optionStyle = "border-red-500 bg-red-50/30 text-red-950 shadow-xs";
                    iconElement = <XCircle className="w-4 h-4 text-red-650 shrink-0" />;
                  } else {
                    optionStyle = "border-slate-200 bg-white text-slate-400 opacity-60";
                  }
                }

                return (
                  <button
                    key={idx}
                    onClick={() => handleOptionSelect(idx)}
                    disabled={isSubmitted}
                    className={`w-full flex items-center justify-between p-4 border text-left rounded-xl text-xs sm:text-sm cursor-pointer transition-all ${optionStyle}`}
                  >
                    <div className="flex gap-3 items-center">
                      <span className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center border border-slate-200 text-2xs font-mono font-bold bg-slate-50">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span>{option}</span>
                    </div>
                    {iconElement}
                  </button>
                );
              })}
            </div>
          ) : (
            // Open questions simple text input
            <div className="space-y-2 select-text">
              <label className="block text-xs font-semibold text-slate-500 font-mono">Ваш ответ:</label>
              <input
                type="text"
                disabled={isSubmitted}
                value={openAnswerText}
                onChange={(e) => setOpenAnswerText(e.target.value)}
                placeholder="Введите ответ словом или термином на русском/английском..."
                className="w-full px-4 py-3.5 text-sm border border-slate-250 rounded-xl bg-white shadow-3xs focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-505 transition-all font-sans"
              />
            </div>
          )}

          {/* Feedback/Explanation Panel if answered */}
          {isSubmitted && (
            <div className={`rounded-xl p-5 border animate-fade-in select-text ${
              isCurrentAnswerCorrect() 
                ? "bg-emerald-50/50 border-emerald-100 text-emerald-950" 
                : "bg-red-50/20 border-red-100 text-slate-800"
            }`}>
              <div className="flex gap-2 items-center font-bold text-xs uppercase tracking-wider font-mono mb-2">
                {isCurrentAnswerCorrect() ? (
                  <>
                    <CheckCircle className="w-4.5 h-4.5 text-emerald-600" />
                    <span>Правильный ответ!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4.5 h-4.5 text-red-600" />
                    <span>Неверный ответ</span>
                  </>
                )}
              </div>

              {currentQuestion.type === "open" && (
                <div className="mb-3 p-3 bg-white/75 rounded-lg border border-slate-200 text-xs text-slate-705 space-y-1">
                  <div><strong>Ваш ответ:</strong> <code className="font-mono text-indigo-700 bg-indigo-50 px-1 py-0.5 rounded">{openAnswerText}</code></div>
                  <div><strong>Ожидалось:</strong> <code className="font-mono text-emerald-700 bg-emerald-50 px-1 py-0.5 rounded">{currentQuestion.correctAnswer?.split("|").join(" ИЛИ ")}</code></div>
                </div>
              )}

              <p className="text-xs leading-relaxed font-sans">
                <strong>Теория билета:</strong> {currentQuestion.explanation}
              </p>
            </div>
          )}

          {/* Bottom Action buttons */}
          <div className="flex gap-4 pt-4 border-t border-slate-150 select-none">
            {!isSubmitted ? (
              <button
                onClick={handleSubmitAnswer}
                disabled={isSubmitDisabled()}
                className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl text-xs sm:text-sm shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex justify-center items-center gap-2"
              >
                Подтвердить ответ
              </button>
            ) : (
              <button
                onClick={handleNextQuestion}
                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs sm:text-sm shadow-xs transition-colors cursor-pointer flex justify-center items-center gap-2"
              >
                {currentIdx + 1 < questions.length ? "Следующий вопрос" : "Завершить тест"} <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Scorecard view */
        <div className="text-center py-6 space-y-8 animate-fade-in select-none">
          <div className="inline-flex p-4.5 bg-indigo-50 text-indigo-600 rounded-full border border-indigo-150">
            <Award className="w-16 h-16" />
          </div>

          <div className="space-y-2">
            <h3 className="text-2xl font-black text-slate-900 font-display">Результат зачета по билету</h3>
            <p className="text-xs text-slate-400">
              Раздел: {lecture.title}
            </p>
          </div>

          {/* Circular Score visual */}
          <div className="bg-slate-50 border border-slate-200 p-6 rounded-2xl max-w-sm mx-auto space-y-4">
            <div className="text-5xl font-black text-neutral-900 font-display">
              {score} <span className="text-2xl font-normal text-slate-400">/ {questions.length}</span>
            </div>
            <p className="text-xs font-semibold text-slate-700 leading-normal font-sans">
              {score === questions.length ? "🏆 Выдающийся результат! Вы безукоризненно ответили на все зачетные вопросы." : 
               score >= Math.round(questions.length * 0.7) ? "👍 Хорошие базовые знания! Но некоторые ловушки в Java все же застали вас врасплох." : 
               "📖 Советуем перечитать страницы теории лекции заново и повторить сложный синтаксис."}
            </p>
          </div>

          {/* Bottom Actions */}
          <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto justify-center pt-4">
            <button
              onClick={handleRestartQuiz}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 border border-slate-250 hover:bg-slate-50 text-slate-700 bg-white font-semibold rounded-xl text-xs sm:text-sm transition-all cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" /> Пройти заново
            </button>
            <button
              onClick={onBackToLecture}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl text-xs sm:text-sm transition-all cursor-pointer"
            >
              <BookOpen className="w-4 h-4" /> Вернуться к теории
            </button>
          </div>
        </div>
      )}

      {/* Footer explanation notice */}
      <div className="mt-8 text-center text-3xs text-slate-400 max-w-md mx-auto leading-relaxed select-none">
        Методические вопросы охватывают реальный спектр ловушек и билетов, предъявляемых на устных экзаменах в ВУЗах и сертификационных тестах Oracle OCA.
      </div>
    </div>
  );
}
