import Markdown from "react-markdown";

export default function ChatBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`chat-bubble ${isUser ? "user" : "assistant"}`}>
      {!isUser && message.queryType && (
        <div className="pipeline-badge">{message.queryType}</div>
      )}
      {isUser ? (
        <div style={{ whiteSpace: "pre-wrap" }}>{message.content}</div>
      ) : (
        <div className="markdown-content">
          <Markdown>{message.content}</Markdown>
        </div>
      )}
      {!isUser && message.addedItems && message.addedItems.length > 0 && (
        <div style={{ marginTop: "0.5rem", display: "flex", flexWrap: "wrap", gap: "0.35rem" }}>
          {message.addedItems.map((item) => (
            <span
              key={item}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "0.25rem",
                padding: "0.2rem 0.6rem",
                borderRadius: "20px",
                fontSize: "0.8rem",
                fontWeight: 600,
                background: "#d1fae5",
                color: "#065f46",
              }}
            >
              + {item}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
