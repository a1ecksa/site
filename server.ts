import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY required. Please configure it in your Secrets setting in AI Studio.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Check Status / Health
  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      hasApiKey: !!process.env.GEMINI_API_KEY,
    });
  });

  // AI Java Tutor Ask Route
  app.post("/api/tutor/ask", async (req, res) => {
    try {
      const { message, history, contextLecture } = req.body;
      const ai = getAiClient();

      const systemInstruction = 
        `Вы — опытный академический преподаватель программирования и эксперт по языку Java. Ваша цель — помочь студенту подготовиться к экзамену по Java на основе 7 лекций.
        Отвечайте на русском языке. Объясняйте сложные концепции (JVM, Стек и Куча, принципы ООП, интерфейсы, исключения checked/unchecked, коллекции JCF, лямбды, Stream API) простыми словами, используйте наглядные примеры и жизненные аналогии.
        Приводите красивые, чистые примеры кода Java в блоках markdown с комментариями.
        Если студент спрашивает не про Java или не про программирование, мягко верните его к теме изучения Java и подготовки к экзамену.
        ${contextLecture ? `Текущий контекст: Студент изучает лекцию "${contextLecture}". Сфокусируйтесь на этой теме, если вопрос связан с ней.` : ""}`;

      const chatContents = [];
      if (history && Array.isArray(history)) {
        for (const turn of history) {
          chatContents.push({
            role: turn.role === "user" ? "user" : "model",
            parts: [{ text: turn.content }],
          });
        }
      }
      chatContents.push({ role: "user", parts: [{ text: message }] });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: chatContents,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini AI API Error:", error);
      res.status(500).json({ 
        error: error.message || "Ошибка при обращении к искусственному интеллекту.",
        isMissingKey: !process.env.GEMINI_API_KEY
      });
    }
  });

  // Code explainer and simulator advice endpoint
  app.post("/api/tutor/explain-code", async (req, res) => {
    try {
      const { code, title } = req.body;
      const ai = getAiClient();

      const prompt = `Объясни подробно этот код на Java для подготовки к экзамену. Напиши, что делает программа, какие ключевые особенности синтаксиса Java тут демонстрируются (например, ООП, типы данных, обработка исключений Checked/Unchecked или коллекция JCF) и какой будет результат компиляции и вывода. Отвечай на русском языке с четким разделением на секции:
1. Краткое описание роли кода
2. Пошаговый разбор (что происходит на каждой важной строчке)
3. Особенности концепции Java в этом коде
4. Примерный вывод консоли при запуске.

Код (${title || "Пример"}):
\`\`\`java
${code}
\`\`\`
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: "Вы — экспертный ИИ-ментор по Java. Пишите подробно, структурировано, академично, но доступным для понимания языком.",
        }
      });

      res.json({ text: response.text });
    } catch (error: any) {
      console.error("Gemini Code explanation error:", error);
      res.status(500).json({ 
        error: error.message || "Ошибка объяснения кода.",
        isMissingKey: !process.env.GEMINI_API_KEY
      });
    }
  });

  // Innovative Simulated Java Compiler and Execution Engine
  app.post("/api/compiler/run", async (req, res) => {
    try {
      const { code } = req.body;
      const ai = getAiClient();

      const prompt = `Ты — виртуальный компилятор и интерпретатор Java (JVM Core). Проанализируй следующий код и выполни компиляцию и виртуальное исполнение.
Определи, скомпилируется ли следующий код на Java 21 без синтаксических ошибок (например отсутствующие скобки, кавычки, неправильные типы, неверные сигнатуры классов или методов, опечатки в системных библиотеках). 
Ответь строго по схеме JSON.

Правила виртуальной JVM:
1. Если код содержит КРИТИЧЕСКИЕ синтаксические ошибки, опечатки или несоответствия сигнатур, верни "compileSuccess": false и подробный текст ошибок в "errors" с номерами строк. "output" должен остаться пустым.
2. Если код корректен, верни "compileSuccess": true, "errors" оставь пустым, а в "output" выведи полный текст, который выводится в консоль при успешном исполнении точки входа main(String[] args) этой программы. Игнорируй мелкие недочеты, если они не мешают компиляции. Пойми суть и веди себя в точности как реальная JVM.

Код для анализа:
\`\`\`java
${code}
\`\`\`
`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              compileSuccess: {
                type: Type.BOOLEAN,
                description: "true if Java code compiles successfully on JDK 21, false otherwise"
              },
              errors: {
                type: Type.STRING,
                description: "Detailed Java compilation errors with line numbers. Empty if success."
              },
              output: {
                type: Type.STRING,
                description: "Standard console output printed of System.out when run. Empty if compileSuccess is false."
              }
            },
            required: ["compileSuccess", "errors", "output"]
          }
        }
      });

      const parsed = JSON.parse(response.text.trim());
      res.json(parsed);

    } catch (error: any) {
      console.error("Gemini Compiler simulation error:", error);
      res.status(500).json({ 
        compileSuccess: false,
        errors: "Сбой связи с виртуальной JVM сервером: " + (error.message || "Неверный синтаксис"),
        output: ""
      });
    }
  });

  // Serve static assets or use Vite dev middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
