import { useState, useRef, useEffect } from "react";
import ChatBubble from "../components/ChatBubble";
import AiGenerating from "../components/AiGenerating";
import { useApi } from "../hooks/useApi";

export default function AiChat() {
  const { apiFetch } = useApi();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, generating]);

  async function handleSend(e) {
    e.preventDefault();
    if (!input.trim() || generating) return;

    const userMsg = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setGenerating(true);

    try {
      const data = await apiFetch("/api/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: userMsg.content }),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.response,
          queryType: data.queryType,
          addedItems: data.addedItems,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: `Error: ${err.message}` },
      ]);
    } finally {
      setGenerating(false);
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }

  return (
    <div className="chat-container">
      <h1 style={{ marginBottom: "0.5rem" }}>AI Chef Assistant</h1>
      <p style={{ color: "var(--text-light)", fontSize: "0.85rem", marginBottom: "1rem" }}>
        Ask about recipes, nutrition, cooking techniques, or get creative meal ideas.
      </p>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--text-light)", padding: "3rem 0" }}>
            <p>Try asking:</p>
            <p style={{ fontStyle: "italic" }}>"How much protein is in chicken breast?"</p>
            <p style={{ fontStyle: "italic" }}>"What can I substitute for eggs in baking?"</p>
            <p style={{ fontStyle: "italic" }}>"Suggest a quick weeknight dinner"</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <ChatBubble key={i} message={msg} />
        ))}
        {generating && <AiGenerating />}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="chat-input-area">
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the AI chef..."
          disabled={generating}
        />
        <button type="submit" className="btn btn-primary" disabled={generating || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
