import { Link } from "react-router-dom";

export default function RecipeCard({ recipe }) {
  const { macros } = recipe;

  return (
    <Link to={`/recipes/${recipe._id}`} style={{ textDecoration: "none", color: "inherit" }}>
      <div className="card">
        {recipe.imageUrl && (
          <img
            src={recipe.imageUrl}
            alt={recipe.title}
            style={{ width: "100%", height: 180, objectFit: "cover" }}
          />
        )}
        <div className="card-body">
          <h3 style={{ marginBottom: "0.5rem" }}>{recipe.title}</h3>
          <div style={{ color: "var(--text-light)", fontSize: "0.85rem", marginBottom: "0.5rem" }}>
            Serves {recipe.yield} &middot; {recipe.prepTime + recipe.cookTime} min
          </div>
          {recipe.tags && recipe.tags.length > 0 && (
            <div style={{ display: "flex", gap: "0.35rem", flexWrap: "wrap", marginBottom: "0.5rem" }}>
              {recipe.tags.map((tag) => (
                <span key={tag} className="tag">
                  {tag}
                </span>
              ))}
            </div>
          )}
          {macros && macros.calories > 0 && (
            <div className="macro-badges">
              <span className="macro-badge calories">{Math.round(macros.calories)} cal</span>
              <span className="macro-badge protein">{Math.round(macros.protein)}g protein</span>
              <span className="macro-badge carbs">{Math.round(macros.carbs)}g carbs</span>
              <span className="macro-badge fat">{Math.round(macros.fat)}g fat</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
