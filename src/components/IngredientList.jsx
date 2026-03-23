export default function IngredientList({ ingredients, scale = 1 }) {
  return (
    <ul style={{ listStyle: "disc", paddingLeft: "1.25rem" }}>
      {ingredients.map((ing, i) => {
        const scaled = scale !== 1 ? Math.round(ing.amount * scale * 10) / 10 : ing.amount;
        return (
          <li key={i} style={{ marginBottom: "0.35rem" }}>
            <strong>
              {scaled}
              {ing.unit}
            </strong>{" "}
            {ing.name}
          </li>
        );
      })}
    </ul>
  );
}
