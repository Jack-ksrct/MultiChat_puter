"use client";

export default function Sidebar({
  sessions,
  currentChatId,
  createNewChat,
  selectChat,
  loading,
}) {
  return (
    <aside className="sidebar">
      <div className="sidebar-top">
        <div>
          <p className="sidebar-kicker">Workspace</p>
          <h2 className="sidebar-title">Chats</h2>
        </div>

        <button
          type="button"
          className="new-chat-button"
          onClick={createNewChat}
          disabled={loading}
        >
          New
        </button>
      </div>

      <div className="history-list">
        {sessions.map((session) => (
          <button
            type="button"
            key={session.id}
            className={`history-item ${
              session.id === currentChatId ? "active" : ""
            }`}
            onClick={() => selectChat(session.id)}
            disabled={loading && session.id !== currentChatId}
            title={session.title}
          >
            <span className="history-title">{session.title}</span>
            <span className="history-meta">
              {session.messages.length} messages
            </span>
          </button>
        ))}
      </div>
    </aside>
  );
}
