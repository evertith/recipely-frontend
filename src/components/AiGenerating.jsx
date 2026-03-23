export default function AiGenerating() {
  return (
    <div className="chat-bubble assistant">
      <div style={{ color: "var(--text-light)" }}>
        Chef is thinking<span className="loading-dots"></span>
      </div>
    </div>
  );
}
