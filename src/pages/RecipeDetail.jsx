import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import IngredientList from "../components/IngredientList";
import NutritionCard from "../components/NutritionCard";
import { useAuth } from "../context/AuthContext";
import { useApi } from "../hooks/useApi";
import { useToast } from "../context/ToastContext";

const API_BASE = import.meta.env.VITE_API_URL || "";

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { apiFetch } = useApi();
  const toast = useToast();
  const [recipe, setRecipe] = useState(null);
  const [servings, setServings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASE}/api/recipes/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setRecipe(data);
        setServings(data.yield);
      })
      .finally(() => setLoading(false));
  }, [id]);

  async function handleDelete() {
    if (!confirm("Delete this recipe?")) return;
    try {
      await apiFetch(`/api/recipes/${id}`, { method: "DELETE" });
      toast.success("Recipe deleted");
      navigate("/");
    } catch (err) {
      toast.error(err.message);
    }
  }

  if (loading) return <div className="loading">Loading...</div>;
  if (!recipe) return <div className="loading">Recipe not found.</div>;

  const scale = servings / recipe.yield;
  const isOwner = user && recipe.createdBy && recipe.createdBy === user.id;

  return (
    <div>
      <Link to="/">&larr; Back to recipes</Link>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginTop: "1rem" }}>
        <div>
          <h1>{recipe.title}</h1>
          <div style={{ color: "var(--text-light)", margin: "0.5rem 0" }}>
            {recipe.prepTime + recipe.cookTime > 0 &&
              `${recipe.prepTime + recipe.cookTime} min total`}
            {recipe.prepTime > 0 && ` (${recipe.prepTime} prep)`}
            {recipe.isGenerated && " \u00b7 AI Generated"}
          </div>
          {recipe.tags && (
            <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap" }}>
              {recipe.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
        {isOwner && (
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <Link to={`/recipes/${id}/edit`}>
              <button className="btn btn-sm btn-outline">Edit</button>
            </Link>
            <button className="btn btn-sm btn-danger" onClick={handleDelete}>
              Delete
            </button>
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: "2rem", marginTop: "1.5rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
            <h2>Ingredients</h2>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <button
                className="btn btn-sm btn-outline"
                onClick={() => setServings(Math.max(1, servings - 1))}
              >
                -
              </button>
              <span style={{ fontWeight: 600 }}>{servings} servings</span>
              <button
                className="btn btn-sm btn-outline"
                onClick={() => setServings(servings + 1)}
              >
                +
              </button>
            </div>
          </div>
          <IngredientList ingredients={recipe.ingredients} scale={scale} />

          {recipe.instructions && recipe.instructions.length > 0 && (
            <>
              <h2 style={{ marginTop: "2rem", marginBottom: "1rem" }}>Instructions</h2>
              <ol style={{ paddingLeft: "1.25rem" }}>
                {recipe.instructions.map((step, i) => (
                  <li key={i} style={{ marginBottom: "0.75rem", lineHeight: 1.6 }}>
                    {step}
                  </li>
                ))}
              </ol>
            </>
          )}
        </div>

        <div>
          <NutritionCard macros={recipe.macros} />
        </div>
      </div>
    </div>
  );
}
