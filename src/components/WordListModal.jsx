import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export default function WordListModal({ open, topicName, cards, onClose, onAddCard, onDeleteCard }) {
  const { user } = useAuth();
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [error, setError] = useState("");

  if (!open) return null;

  async function handleAdd(e) {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    setError("");
    try {
      await onAddCard(front.trim(), back.trim());
      setFront("");
      setBack("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div
      className="modal-overlay open"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2>{topicName || "Усі слова"}</h2>
          <button className="modal-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <ul className="word-list">
          {cards.map((card) => (
            <li key={card.id}>
              <span className="w-front">{card.front}</span>
              <span className="w-back">{card.back}</span>
              {user && card.owner_id === user.id && (
                <button className="w-delete" onClick={() => onDeleteCard(card.id)}>
                  ✕
                </button>
              )}
            </li>
          ))}
        </ul>

        {user && (
          <form className="add-card-form" onSubmit={handleAdd}>
            <input
              value={front}
              onChange={(e) => setFront(e.target.value)}
              placeholder="Слово"
            />
            <input
              value={back}
              onChange={(e) => setBack(e.target.value)}
              placeholder="Переклад"
            />
            {error && <p className="auth-error">{error}</p>}
            <button type="submit">Додати картку</button>
          </form>
        )}
      </div>
    </div>
  );
}
