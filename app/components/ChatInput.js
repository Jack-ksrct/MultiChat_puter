"use client";

export default function ChatInput({
  input,
  setInput,
  loading,
  sendMessage,
  handleKeyDown,
  inputRef,
  selectedModel,
}) {
  return (
    <div className="chat-composer">
      <form onSubmit={sendMessage} className="composer-form">
        <div className="composer-field">
          <textarea
            ref={inputRef}
            className="message-input"
            placeholder={`Message ${selectedModel.label}...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            style={{
              minHeight: "48px",
              maxHeight: "200px",
            }}
            disabled={loading}
          />
        </div>

        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="send-button"
        >
          {loading ? (
            <svg
              className="spinner"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                opacity="0.25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                opacity="0.75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <svg
              className="send-icon"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          )}
        </button>
      </form>

      <p className="composer-help">
        Press Enter to send • Shift+Enter for new line •{" "}
        {selectedModel.icon} {selectedModel.label} selected
      </p>
    </div>
  );
}
