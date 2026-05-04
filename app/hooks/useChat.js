"use client";

import { useEffect, useRef, useState } from "react";
import {
  MODEL_OPTIONS,
  chooseAutoModel,
} from "../utils/models";

const welcomeMessage = {
  id: 1,
  role: "assistant",
  content:
    "Hey bro! Use Auto for smart routing, or pick a specific Puter model. Auto chooses a model based on your message and tells you what it used.",
};

function createChatSession() {
  return {
    id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: "New chat",
    messages: [welcomeMessage],
    createdAt: Date.now(),
    updatedAt: Date.now(),
  };
}

function makeChatTitle(content) {
  const title = content.trim().replace(/\s+/g, " ").slice(0, 42);
  return title || "New chat";
}

export function useChat() {
  const firstSessionRef = useRef(createChatSession());
  const [sessions, setSessions] = useState([firstSessionRef.current]);
  const [currentChatId, setCurrentChatId] = useState(
    firstSessionRef.current.id
  );
  const [messages, setMessages] = useState(firstSessionRef.current.messages);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState(MODEL_OPTIONS[0]);
  const [puterReady, setPuterReady] = useState(false);
  const [error, setError] = useState(null);
  const [storageReady, setStorageReady] = useState(false);

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const messageIdRef = useRef(2);

  function getNextId() {
    return messageIdRef.current++;
  }

  useEffect(() => {
    const checkPuter = setInterval(() => {
      if (typeof window !== "undefined" && window.puter) {
        setPuterReady(true);
        clearInterval(checkPuter);
      }
    }, 300);

    const timeout = setTimeout(() => {
      clearInterval(checkPuter);
    }, 15000);

    return () => {
      clearInterval(checkPuter);
      clearTimeout(timeout);
    };
  }, []);

  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem("ai-chat-sessions");
      const savedCurrentChatId = localStorage.getItem("ai-chat-current-id");
      const savedModel = localStorage.getItem("ai-chat-model");

      if (savedSessions) {
        const parsedSessions = JSON.parse(savedSessions);
        if (Array.isArray(parsedSessions) && parsedSessions.length > 0) {
          const normalizedSessions = parsedSessions.map((session) => ({
            ...session,
            title: session.title || "New chat",
            messages:
              Array.isArray(session.messages) && session.messages.length > 0
                ? session.messages
                : [welcomeMessage],
          }));
          const current =
            normalizedSessions.find(
              (chat) => chat.id === savedCurrentChatId
            ) || normalizedSessions[0];
          setSessions(normalizedSessions);
          setCurrentChatId(current.id);
          setMessages(current.messages);
          const messageIds = normalizedSessions.flatMap((chat) =>
            chat.messages.map((message) => message.id || 0)
          );
          messageIdRef.current =
            (messageIds.length > 0 ? Math.max(...messageIds) : 1) + 1;
        }
      } else {
        const savedMessages = localStorage.getItem("ai-chat-messages");
        if (savedMessages) {
          const parsedMessages = JSON.parse(savedMessages);
          if (Array.isArray(parsedMessages) && parsedMessages.length > 0) {
            const migratedSession = {
              ...createChatSession(),
              title: "Previous chat",
              messages: parsedMessages,
            };
            setSessions([migratedSession]);
            setCurrentChatId(migratedSession.id);
            setMessages(parsedMessages);
            messageIdRef.current =
              Math.max(...parsedMessages.map((m) => m.id || 0)) + 1;
          }
        }
      }

      if (savedModel) {
        const parsed = JSON.parse(savedModel);
        const found = MODEL_OPTIONS.find((m) => m.id === parsed.id);
        if (found) setSelectedModel(found);
      }
    } catch {
      console.log("Could not load saved chat");
    } finally {
      setStorageReady(true);
    }
  }, []);

  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem("ai-chat-sessions", JSON.stringify(sessions));
      localStorage.setItem("ai-chat-current-id", currentChatId);
    } catch {
      console.log("Could not save chat sessions");
    }
  }, [sessions, currentChatId, storageReady]);

  useEffect(() => {
    if (!storageReady) return;
    try {
      localStorage.setItem(
        "ai-chat-model",
        JSON.stringify(selectedModel)
      );
    } catch {
      console.log("Could not save model");
    }
  }, [selectedModel, storageReady]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function readPuterResponse(response) {
    if (typeof response === "string") return response;

    if (response?.error) {
      throw new Error(response.message || response.error);
    }

    if (response?.message?.content) {
      if (Array.isArray(response.message.content)) {
        return response.message.content
          .map((c) => c.text || "")
          .join("");
      }
      return String(response.message.content);
    }

    if (response?.text) return response.text;

    return JSON.stringify(response);
  }

  function isModelNotFound(error) {
    return String(error?.message || error)
      .toLowerCase()
      .includes("model not found");
  }

  async function callPuter(modelOption, allMessages) {
    if (!window.puter) {
      throw new Error(
        "Puter.js not loaded. Please refresh the page."
      );
    }

    const puterMessages = allMessages
      .slice(-10)
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role,
        content: m.content,
      }));

    const modelsToTry = [
      modelOption.model,
      ...(modelOption.aliases || []),
    ];

    let lastError;

    for (const model of modelsToTry) {
      try {
        const response = await window.puter.ai.chat(puterMessages, {
          model,
        });
        return readPuterResponse(response);
      } catch (err) {
        lastError = err;
        if (!isModelNotFound(err)) {
          break;
        }
      }
    }

    throw lastError;
  }

  async function callAutoModel(userPrompt, allMessages) {
    const route = chooseAutoModel(userPrompt);

    if (!route.option) {
      throw new Error("Auto mode could not choose a model.");
    }

    const reply = await callPuter(route.option, allMessages);
    return [
      `Using ${route.option.label} for this ${route.reason}.`,
      "",
      reply,
    ].join("\n");
  }

  async function callBackend(provider, model, allMessages) {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider,
        model,
        messages: allMessages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      const details = data.details ? ` ${data.details}` : "";
      const fix = data.fix ? ` ${data.fix}` : "";
      throw new Error(
        `${data.error || "Backend request failed"}.${details}${fix}`
      );
    }

    return data.reply;
  }

  function updateSession(chatId, updates) {
    setSessions((prev) =>
      prev.map((session) =>
        session.id === chatId
          ? { ...session, ...updates, updatedAt: Date.now() }
          : session
      )
    );
  }

  function applyMessages(chatId, nextMessages, nextTitle) {
    if (chatId === currentChatId) {
      setMessages(nextMessages);
    }

    updateSession(chatId, {
      messages: nextMessages,
      ...(nextTitle ? { title: nextTitle } : {}),
    });
  }

  async function sendMessage(e) {
    e?.preventDefault();

    if (!input.trim() || loading) return;

    setError(null);

    const activeChatId = currentChatId;
    const currentSession = sessions.find(
      (session) => session.id === activeChatId
    );
    const shouldRename =
      !currentSession || currentSession.title === "New chat";

    const userMessage = {
      id: getNextId(),
      role: "user",
      content: input.trim(),
    };

    const newMessages = [...messages, userMessage];
    const nextTitle = shouldRename
      ? makeChatTitle(userMessage.content)
      : undefined;

    applyMessages(activeChatId, newMessages, nextTitle);
    setInput("");
    setLoading(true);

    try {
      let reply = "";

      if (selectedModel.provider === "auto") {
        reply = await callAutoModel(userMessage.content, newMessages);
      } else if (selectedModel.provider === "puter") {
        reply = await callPuter(selectedModel, newMessages);
      } else {
        reply = await callBackend(
          selectedModel.provider,
          selectedModel.model,
          newMessages
        );
      }

      applyMessages(activeChatId, [
        ...newMessages,
        {
          id: getNextId(),
          role: "assistant",
          content: reply || "No response received.",
        },
      ]);
    } catch (err) {
      setError(err.message);
      applyMessages(activeChatId, [
        ...newMessages,
        {
          id: getNextId(),
          role: "error",
          content: `Error: ${err.message}`,
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }

  function clearChat() {
    const startMessage = [
      {
        id: getNextId(),
        role: "assistant",
        content:
          "Chat cleared. Use Auto when you want me to pick the best Puter model for the question.",
      },
    ];
    applyMessages(currentChatId, startMessage, "New chat");
    setError(null);
  }

  function createNewChat() {
    const nextSession = createChatSession();
    setSessions((prev) => [nextSession, ...prev]);
    setCurrentChatId(nextSession.id);
    setMessages(nextSession.messages);
    setInput("");
    setError(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  function selectChat(chatId) {
    const session = sessions.find((chat) => chat.id === chatId);
    if (!session || loading) return;

    setCurrentChatId(session.id);
    setMessages(session.messages);
    setInput("");
    setError(null);
    setTimeout(() => inputRef.current?.focus(), 100);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return {
    messages,
    input,
    setInput,
    loading,
    selectedModel,
    setSelectedModel,
    sessions,
    currentChatId,
    createNewChat,
    selectChat,
    puterReady,
    error,
    chatEndRef,
    inputRef,
    sendMessage,
    clearChat,
    handleKeyDown,
  };
}
