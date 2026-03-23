export default function PantryItem({ item, onRemove }) {
  return (
    <div className="ingredient-chip">
      <span>
        {item.amount > 0 && `${item.amount}${item.unit} `}
        {item.name}
      </span>
      <span className="remove" onClick={() => onRemove(item._id)}>
        &times;
      </span>
    </div>
  );
}
