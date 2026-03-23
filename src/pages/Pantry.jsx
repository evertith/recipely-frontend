import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import PantryItem from "../components/PantryItem";
import RecipeCard from "../components/RecipeCard";
import { useApi } from "../hooks/useApi";
import { useToast } from "../context/ToastContext";

const CATEGORIES = ["produce", "protein", "dairy", "grains", "spices", "oils", "other"];

export default function Pantry() {
  const { apiFetch } = useApi();
  const toast = useToast();
  const [pantry, setPantry] = useState(null);
  const [matches, setMatches] = useState([]);
  const [showMatches, setShowMatches] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newItem, setNewItem] = useState({ name: "", amount: "", unit: "g", category: "other" });

  useEffect(() => {
    loadPantry();
  }, []);

  async function loadPantry() {
    try {
      const data = await apiFetch("/api/pantry");
      setPantry(data);
    } finally {
      setLoading(false);
    }
  }

  async function addItem(e) {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    const data = await apiFetch("/api/pantry", {
      method: "POST",
      body: JSON.stringify({
        name: newItem.name.trim(),
        amount: Number(newItem.amount) || 0,
        unit: newItem.unit,
        category: newItem.category,
      }),
    });
    setPantry(data);
    toast.success(`Added ${newItem.name.trim()}`);
    setNewItem({ name: "", amount: "", unit: "g", category: "other" });
  }

  async function removeItem(itemId) {
    const data = await apiFetch(`/api/pantry/${itemId}`, { method: "DELETE" });
    toast.success("Item removed");
    setPantry(data);
  }

  async function findMatches() {
    const data = await apiFetch("/api/pantry/matches");
    setMatches(data.matches || []);
    setShowMatches(true);
  }

  if (loading) return <div className="loading">Loading pantry...</div>;

  const grouped = {};
  for (const cat of CATEGORIES) grouped[cat] = [];
  for (const item of pantry?.ingredients || []) {
    const cat = grouped[item.category] ? item.category : "other";
    grouped[cat].push(item);
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
        <h1>My Pantry</h1>
        <button className="btn btn-primary" onClick={findMatches}>
          What Can I Make?
        </button>
      </div>

      <form onSubmit={addItem} style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
        <input
          placeholder="Ingredient name"
          value={newItem.name}
          onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
          style={{ flex: 1, minWidth: 150, padding: "0.5rem 0.75rem", border: "1.5px solid var(--border)", borderRadius: "var(--radius)" }}
        />
        <input
          type="number"
          placeholder="Amt"
          value={newItem.amount}
          onChange={(e) => setNewItem({ ...newItem, amount: e.target.value })}
          style={{ width: 80, padding: "0.5rem 0.75rem", border: "1.5px solid var(--border)", borderRadius: "var(--radius)" }}
        />
        <select
          value={newItem.unit}
          onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
          style={{ padding: "0.5rem", border: "1.5px solid var(--border)", borderRadius: "var(--radius)" }}
        >
          <option value="g">g</option>
          <option value="ml">ml</option>
          <option value="pcs">pcs</option>
          <option value="cup">cup</option>
        </select>
        <select
          value={newItem.category}
          onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
          style={{ padding: "0.5rem", border: "1.5px solid var(--border)", borderRadius: "var(--radius)" }}
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button type="submit" className="btn btn-primary">
          Add
        </button>
      </form>

      <div className="pantry-categories">
        {CATEGORIES.map(
          (cat) =>
            grouped[cat].length > 0 && (
              <div key={cat} className="pantry-category">
                <h3>{cat}</h3>
                {grouped[cat].map((item) => (
                  <PantryItem key={item._id} item={item} onRemove={removeItem} />
                ))}
              </div>
            )
        )}
      </div>

      {pantry?.ingredients?.length === 0 && (
        <p style={{ textAlign: "center", color: "var(--text-light)", marginTop: "2rem" }}>
          Your pantry is empty. Add some ingredients above!
        </p>
      )}

      {showMatches && (
        <div style={{ marginTop: "2rem" }}>
          <h2>Recipes You Can Make</h2>
          {matches.length === 0 ? (
            <p style={{ color: "var(--text-light)" }}>No matching recipes found.</p>
          ) : (
            <div className="recipe-grid" style={{ marginTop: "1rem" }}>
              {matches.map(({ recipe, matchPercentage }) => (
                <div key={recipe._id} style={{ position: "relative" }}>
                  <span className="match-badge" style={{ position: "absolute", top: 8, right: 8, zIndex: 1 }}>
                    {matchPercentage}% match
                  </span>
                  <RecipeCard recipe={recipe} />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
