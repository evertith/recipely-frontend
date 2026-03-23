import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useApi } from "../hooks/useApi";
import { useToast } from "../context/ToastContext";

const API_BASE = import.meta.env.VITE_API_URL || "";

export default function RecipeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { apiFetch } = useApi();
  const toast = useToast();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: "",
    yield: 2,
    prepTime: 0,
    cookTime: 0,
    tags: "",
    imageUrl: "",
    instructions: [""],
    ingredients: [{ name: "", amount: "", unit: "g" }],
  });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) {
      fetch(`${API_BASE}/api/recipes/${id}`)
        .then((res) => res.json())
        .then((recipe) => {
          setForm({
            title: recipe.title,
            yield: recipe.yield,
            prepTime: recipe.prepTime || 0,
            cookTime: recipe.cookTime || 0,
            tags: (recipe.tags || []).join(", "),
            imageUrl: recipe.imageUrl || "",
            instructions: recipe.instructions.length > 0 ? recipe.instructions : [""],
            ingredients:
              recipe.ingredients.length > 0
                ? recipe.ingredients.map((i) => ({
                    name: i.name,
                    amount: String(i.amount),
                    unit: i.unit,
                  }))
                : [{ name: "", amount: "", unit: "g" }],
          });
        });
    }
  }, [id, isEditing]);

  function updateIngredient(index, field, value) {
    const updated = [...form.ingredients];
    updated[index] = { ...updated[index], [field]: value };
    setForm({ ...form, ingredients: updated });
  }

  function addIngredient() {
    setForm({ ...form, ingredients: [...form.ingredients, { name: "", amount: "", unit: "g" }] });
  }

  function removeIngredient(index) {
    setForm({ ...form, ingredients: form.ingredients.filter((_, i) => i !== index) });
  }

  function updateInstruction(index, value) {
    const updated = [...form.instructions];
    updated[index] = value;
    setForm({ ...form, instructions: updated });
  }

  function addInstruction() {
    setForm({ ...form, instructions: [...form.instructions, ""] });
  }

  function removeInstruction(index) {
    setForm({ ...form, instructions: form.instructions.filter((_, i) => i !== index) });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSaving(true);

    try {
      const payload = {
        title: form.title,
        yield: Number(form.yield),
        prepTime: Number(form.prepTime),
        cookTime: Number(form.cookTime),
        tags: form.tags
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
        imageUrl: form.imageUrl,
        instructions: form.instructions.filter((s) => s.trim()),
        ingredients: form.ingredients
          .filter((i) => i.name.trim())
          .map((i) => ({
            name: i.name.trim(),
            amount: Number(i.amount) || 0,
            unit: i.unit || "g",
            raw: `${i.amount}${i.unit} ${i.name}`,
          })),
      };

      if (isEditing) {
        await apiFetch(`/api/recipes/${id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success("Recipe updated");
        navigate(`/recipes/${id}`);
      } else {
        const recipe = await apiFetch("/api/recipes", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success("Recipe created");
        navigate(`/recipes/${recipe._id}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <h1>{isEditing ? "Edit Recipe" : "New Recipe"}</h1>

      {error && <p className="form-error" style={{ marginBottom: "1rem" }}>{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1rem" }}>
          <div className="form-group">
            <label>Servings</label>
            <input
              type="number"
              min="1"
              value={form.yield}
              onChange={(e) => setForm({ ...form, yield: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Prep Time (min)</label>
            <input
              type="number"
              min="0"
              value={form.prepTime}
              onChange={(e) => setForm({ ...form, prepTime: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Cook Time (min)</label>
            <input
              type="number"
              min="0"
              value={form.cookTime}
              onChange={(e) => setForm({ ...form, cookTime: e.target.value })}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Tags (comma-separated)</label>
          <input
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="e.g. quick, vegetarian, breakfast"
          />
        </div>

        <div className="form-group">
          <label>Image URL (optional)</label>
          <input
            value={form.imageUrl}
            onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
          />
        </div>

        <h2 style={{ margin: "1.5rem 0 0.75rem" }}>Ingredients</h2>
        {form.ingredients.map((ing, i) => (
          <div key={i} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", alignItems: "center" }}>
            <input
              style={{ width: 80 }}
              type="number"
              placeholder="Amt"
              value={ing.amount}
              onChange={(e) => updateIngredient(i, "amount", e.target.value)}
            />
            <select
              style={{ width: 70, padding: "0.5rem" }}
              value={ing.unit}
              onChange={(e) => updateIngredient(i, "unit", e.target.value)}
            >
              <option value="g">g</option>
              <option value="ml">ml</option>
              <option value="tsp">tsp</option>
              <option value="tbsp">tbsp</option>
              <option value="cup">cup</option>
              <option value="pcs">pcs</option>
            </select>
            <input
              style={{ flex: 1 }}
              placeholder="Ingredient name"
              value={ing.name}
              onChange={(e) => updateIngredient(i, "name", e.target.value)}
            />
            {form.ingredients.length > 1 && (
              <button type="button" className="btn btn-sm btn-danger" onClick={() => removeIngredient(i)}>
                &times;
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-sm btn-outline" onClick={addIngredient}>
          + Add Ingredient
        </button>

        <h2 style={{ margin: "1.5rem 0 0.75rem" }}>Instructions</h2>
        {form.instructions.map((step, i) => (
          <div key={i} style={{ display: "flex", gap: "0.5rem", marginBottom: "0.5rem", alignItems: "center" }}>
            <span style={{ color: "var(--text-light)", fontWeight: 600, minWidth: 24 }}>{i + 1}.</span>
            <input
              style={{ flex: 1 }}
              placeholder="Step description"
              value={step}
              onChange={(e) => updateInstruction(i, e.target.value)}
            />
            {form.instructions.length > 1 && (
              <button type="button" className="btn btn-sm btn-danger" onClick={() => removeInstruction(i)}>
                &times;
              </button>
            )}
          </div>
        ))}
        <button type="button" className="btn btn-sm btn-outline" onClick={addInstruction}>
          + Add Step
        </button>

        <div style={{ marginTop: "2rem" }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? "Saving..." : isEditing ? "Update Recipe" : "Create Recipe"}
          </button>
        </div>
      </form>
    </div>
  );
}
