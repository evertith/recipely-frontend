import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SessionBoard from "../components/SessionBoard";
import { useSocket } from "../context/SocketContext";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";
import { useToast } from "../context/ToastContext";

export default function MealSession() {
  const { socket, connected } = useSocket();
  const { user } = useAuth();
  const { apiFetch } = useApi();
  const toast = useToast();
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [joinCode, setJoinCode] = useState("");
  const [ingredientInput, setIngredientInput] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const [pantry, setPantry] = useState(null);
  const [showPantry, setShowPantry] = useState(false);

  useEffect(() => {
    if (!socket) return;

    socket.on("session:userJoined", ({ session: s }) => setSession(s));
    socket.on("session:ingredientAdded", ({ ingredient }) => {
      setSession((prev) => prev && { ...prev, ingredients: [...prev.ingredients, ingredient] });
    });
    socket.on("session:ingredientRemoved", ({ ingredientId }) => {
      setSession((prev) =>
        prev && {
          ...prev,
          ingredients: prev.ingredients.filter((i) => i._id !== ingredientId),
        }
      );
    });
    socket.on("session:generating", () => setGenerating(true));
    socket.on("session:complete", ({ meals, session: s }) => {
      setSession(s);
      setGenerating(false);
    });
    socket.on("session:error", ({ error: err }) => {
      setError(err);
      setGenerating(false);
    });

    return () => {
      socket.off("session:userJoined");
      socket.off("session:ingredientAdded");
      socket.off("session:ingredientRemoved");
      socket.off("session:generating");
      socket.off("session:complete");
      socket.off("session:error");
    };
  }, [socket]);

  function loadPantry() {
    apiFetch("/api/pantry")
      .then((data) => setPantry(data))
      .catch(() => {});
  }

  function createSession() {
    socket.emit("session:create", (res) => {
      if (res.success) {
        setSession(res.session);
        loadPantry();
      } else {
        setError(res.error);
      }
    });
  }

  function joinSession(e) {
    e.preventDefault();
    if (!joinCode.trim()) return;
    socket.emit("session:join", { code: joinCode.trim().toUpperCase() }, (res) => {
      if (res.success) {
        setSession(res.session);
        loadPantry();
      } else {
        setError(res.error);
      }
    });
  }

  function addFromPantry(item) {
    socket.emit("session:addIngredient", {
      name: item.name,
      amount: item.amount > 0 ? `${item.amount}${item.unit}` : "",
    });
  }

  function addAllPantry() {
    const currentNames = (session.ingredients || []).map((i) => i.name.toLowerCase());
    for (const item of pantry?.ingredients || []) {
      if (!currentNames.includes(item.name.toLowerCase())) {
        socket.emit("session:addIngredient", {
          name: item.name,
          amount: item.amount > 0 ? `${item.amount}${item.unit}` : "",
        });
      }
    }
  }

  function addIngredient(e) {
    e.preventDefault();
    if (!ingredientInput.trim()) return;
    socket.emit("session:addIngredient", { name: ingredientInput.trim() });
    setIngredientInput("");
  }

  function removeIngredient(ingredientId) {
    socket.emit("session:removeIngredient", { ingredientId });
  }

  function generateMeals() {
    socket.emit("session:generate");
  }

  async function saveMeal(index) {
    try {
      const recipe = await apiFetch(`/api/sessions/${session.code}/save`, {
        method: "POST",
        body: JSON.stringify({ mealIndex: index }),
      });
      toast.success("Recipe saved!");
      navigate(`/recipes/${recipe._id}`);
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (!connected) {
    return <div className="loading">Connecting to server...</div>;
  }

  // No active session — show create/join
  if (!session) {
    return (
      <div style={{ maxWidth: 500, margin: "2rem auto", textAlign: "center" }}>
        <h1>Collaborative Meal Building</h1>
        <p style={{ color: "var(--text-light)", margin: "1rem 0 2rem" }}>
          Create a session or join one with a code. Add ingredients together and let AI build you a meal!
        </p>

        {error && <p className="form-error">{error}</p>}

        <button className="btn btn-primary" onClick={createSession} style={{ width: "100%", marginBottom: "1.5rem" }}>
          Create New Session
        </button>

        <div style={{ color: "var(--text-light)", margin: "1rem 0" }}>or</div>

        <form onSubmit={joinSession} style={{ display: "flex", gap: "0.5rem" }}>
          <input
            placeholder="Enter session code"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            style={{
              flex: 1,
              padding: "0.5rem 0.75rem",
              border: "1.5px solid var(--border)",
              borderRadius: "var(--radius)",
              textAlign: "center",
              textTransform: "uppercase",
              letterSpacing: "0.15em",
              fontSize: "1.1rem",
            }}
            maxLength={6}
          />
          <button type="submit" className="btn btn-secondary">
            Join
          </button>
        </form>
      </div>
    );
  }

  // Active session
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h1>Meal Session</h1>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "0.85rem", color: "var(--text-light)" }}>Session Code</div>
          <div style={{ fontSize: "1.5rem", fontWeight: 700, letterSpacing: "0.15em", color: "var(--warm-orange)" }}>
            {session.code}
          </div>
        </div>
      </div>

      <p style={{ color: "var(--text-light)", fontSize: "0.85rem" }}>
        {session.participants?.length || 1} participant(s) &middot;{" "}
        {session.ingredients?.length || 0} ingredients
      </p>

      {error && <p className="form-error">{error}</p>}

      <SessionBoard
        ingredients={session.ingredients || []}
        currentUserId={user?.id}
        onRemove={removeIngredient}
      />

      {pantry && pantry.ingredients && pantry.ingredients.length > 0 && (
        <div style={{ marginBottom: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
            <button
              className="btn btn-sm btn-outline"
              onClick={() => setShowPantry(!showPantry)}
            >
              {showPantry ? "Hide Pantry" : "Add from Pantry"}
            </button>
            {showPantry && (
              <button className="btn btn-sm btn-secondary" onClick={addAllPantry}>
                Add All
              </button>
            )}
          </div>
          {showPantry && (
            <div
              style={{
                background: "var(--white)",
                border: "1px solid var(--border)",
                borderRadius: "var(--radius)",
                padding: "0.75rem",
                display: "flex",
                flexWrap: "wrap",
                gap: "0.35rem",
              }}
            >
              {pantry.ingredients.map((item) => {
                const alreadyAdded = (session.ingredients || []).some(
                  (i) => i.name.toLowerCase() === item.name.toLowerCase()
                );
                return (
                  <button
                    key={item._id}
                    className="btn btn-sm"
                    disabled={alreadyAdded}
                    onClick={() => addFromPantry(item)}
                    style={{
                      background: alreadyAdded ? "var(--cream-dark)" : "var(--cream)",
                      color: alreadyAdded ? "var(--text-light)" : "var(--text)",
                      border: `1px solid ${alreadyAdded ? "var(--border)" : "var(--deep-olive-light)"}`,
                      opacity: alreadyAdded ? 0.6 : 1,
                      cursor: alreadyAdded ? "default" : "pointer",
                    }}
                  >
                    {alreadyAdded ? "\u2713" : "+"} {item.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      <form onSubmit={addIngredient} style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <input
          placeholder="Add an ingredient..."
          value={ingredientInput}
          onChange={(e) => setIngredientInput(e.target.value)}
          style={{
            flex: 1,
            padding: "0.65rem 1rem",
            border: "1.5px solid var(--border)",
            borderRadius: "var(--radius)",
            fontSize: "0.95rem",
          }}
        />
        <button type="submit" className="btn btn-primary">
          Add
        </button>
      </form>

      <button
        className="btn btn-secondary"
        onClick={generateMeals}
        disabled={generating || (session.ingredients || []).length < 2}
        style={{ width: "100%", padding: "0.75rem" }}
      >
        {generating ? "AI is cooking..." : "Build Our Meal"}
      </button>

      {session.generatedMeals && session.generatedMeals.length > 0 && (
        <div style={{ marginTop: "2rem" }}>
          <h2>Generated Meals</h2>
          {session.generatedMeals.map((meal, i) => (
            <div key={i} className="card" style={{ marginTop: "1rem" }}>
              <div className="card-body">
                <h3>{meal.title}</h3>
                {meal.servings && (
                  <p style={{ color: "var(--text-light)", fontSize: "0.85rem" }}>
                    Serves {meal.servings}
                  </p>
                )}
                {meal.ingredients && (
                  <ul style={{ paddingLeft: "1.25rem", margin: "0.75rem 0" }}>
                    {meal.ingredients.map((ing, j) => (
                      <li key={j}>{typeof ing === "string" ? ing : ing.name}</li>
                    ))}
                  </ul>
                )}
                {meal.instructions && (
                  <ol style={{ paddingLeft: "1.25rem", margin: "0.75rem 0" }}>
                    {meal.instructions.map((step, j) => (
                      <li key={j} style={{ marginBottom: "0.35rem" }}>
                        {step}
                      </li>
                    ))}
                  </ol>
                )}
                <button className="btn btn-sm btn-primary" onClick={() => saveMeal(i)}>
                  Save as Recipe
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
