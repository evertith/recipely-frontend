export default function SessionBoard({ ingredients, currentUserId, onRemove }) {
  const myIngredients = ingredients.filter(
    (i) => i.addedBy === currentUserId || i.addedBy?._id === currentUserId
  );
  const theirIngredients = ingredients.filter(
    (i) => i.addedBy !== currentUserId && i.addedBy?._id !== currentUserId
  );

  return (
    <div className="session-board">
      <div className="session-column">
        <h3>Your Ingredients</h3>
        {myIngredients.length === 0 && (
          <p style={{ color: "var(--text-light)", fontSize: "0.85rem" }}>
            Add ingredients below...
          </p>
        )}
        {myIngredients.map((ing) => (
          <div key={ing._id} className="ingredient-chip">
            <span>
              {ing.amount && `${ing.amount} `}
              {ing.name}
            </span>
            <span className="remove" onClick={() => onRemove(ing._id)}>
              &times;
            </span>
          </div>
        ))}
      </div>
      <div className="session-column">
        <h3>Partner's Ingredients</h3>
        {theirIngredients.length === 0 && (
          <p style={{ color: "var(--text-light)", fontSize: "0.85rem" }}>
            Waiting for partner...
          </p>
        )}
        {theirIngredients.map((ing) => (
          <div key={ing._id} className="ingredient-chip">
            <span>
              {ing.amount && `${ing.amount} `}
              {ing.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
