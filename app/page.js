"use client";

import ChatArea from "./components/ChatArea";
import ChatInput from "./components/ChatInput";
import Header from "./components/Header";
import Sidebar from "./components/Sidebar";
import { useChat } from "./hooks/useChat";

export default function Home() {
  const {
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
    chatEndRef,
    inputRef,
    sendMessage,
    clearChat,
    handleKeyDown,
  } = useChat();

  return (
    <main className="app-shell">
      <div className="app-layout">
        <Sidebar
          sessions={sessions}
          currentChatId={currentChatId}
          createNewChat={createNewChat}
          selectChat={selectChat}
          loading={loading}
        />

        <div className="chat-layout">
          <Header
            selectedModel={selectedModel}
            setSelectedModel={setSelectedModel}
            puterReady={puterReady}
            clearChat={clearChat}
          />

          <ChatArea
            messages={messages}
            loading={loading}
            chatEndRef={chatEndRef}
          />

          <ChatInput
            input={input}
            setInput={setInput}
            loading={loading}
            sendMessage={sendMessage}
            handleKeyDown={handleKeyDown}
            inputRef={inputRef}
            selectedModel={selectedModel}
          />

          <footer className="app-footer">
            Puter.js powered model routing
          </footer>
        </div>
      </div>
    </main>
  );
}
