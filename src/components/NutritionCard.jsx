export default function NutritionCard({ macros }) {
  if (!macros || !macros.calories) return null;

  const rows = [
    { label: "Calories", value: `${Math.round(macros.calories)} kcal` },
    { label: "Protein", value: `${Math.round(macros.protein)}g` },
    { label: "Carbs", value: `${Math.round(macros.carbs)}g` },
    { label: "Fat", value: `${Math.round(macros.fat)}g` },
    { label: "Fiber", value: `${Math.round(macros.fiber)}g` },
  ];

  return (
    <div className="nutrition-card">
      <h3>Nutrition {macros.perServing ? "(per serving)" : "(total)"}</h3>
      {rows.map(({ label, value }) => (
        <div key={label} className="nutrition-row">
          <span className="nutrition-label">{label}</span>
          <span className="nutrition-value">{value}</span>
        </div>
      ))}
    </div>
  );
}
