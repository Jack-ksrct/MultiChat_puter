"use client";

import Message from "./Message";

export default function ChatArea({ messages, loading, chatEndRef }) {
  return (
    <section className="chat-area">
      <div className="message-list">
        {messages.map((message) => (
          <Message key={message.id} message={message} />
        ))}

        {loading && (
          <div className="message-row">
            <div className="avatar assistant">
              AI
            </div>
            <div className="message-bubble assistant typing-bubble">
              <div className="typing">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>
    </section>
  );
}
