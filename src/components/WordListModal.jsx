import { useState } from "react";

export default function WordListModal({
  open,
  topicName,
  cards,
  isLikedView,
  onClose,
  onAddCard,
  onUpdateCard,
  onDeleteCard,
  onToggleLike,
}) {
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editFront, setEditFront] = useState("");
  const [editBack, setEditBack] = useState("");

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

  function startEdit(card) {
    setEditingId(card.id);
    setEditFront(card.front);
    setEditBack(card.back);
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editFront.trim() || !editBack.trim()) return;
    try {
      await onUpdateCard(editingId, editFront.trim(), editBack.trim());
      setEditingId(null);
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
          {cards.map((card) =>
            editingId === card.id ? (
              <li key={card.id}>
                <form className="w-edit-form" onSubmit={handleSaveEdit}>
                  <input value={editFront} onChange={(e) => setEditFront(e.target.value)} autoFocus />
                  <input value={editBack} onChange={(e) => setEditBack(e.target.value)} />
                  <button type="submit">✓</button>
                  <button type="button" onClick={() => setEditingId(null)}>
                    ✕
                  </button>
                </form>
              </li>
            ) : (
              <li key={card.id}>
                <button
                  className={`w-like${card.liked ? " liked" : ""}`}
                  onClick={() => onToggleLike(card.id, !card.liked)}
                  aria-label={card.liked ? "Прибрати з улюблених" : "Додати в улюблені"}
                >
                  {card.liked ? "❤️" : "🤍"}
                </button>
                <span className="w-front">{card.front}</span>
                <span className="w-back">{card.back}</span>
                <button className="w-edit" onClick={() => startEdit(card)}>
                  ✎
                </button>
                <button className="w-delete" onClick={() => onDeleteCard(card.id)}>
                  ✕
                </button>
              </li>
            )
          )}
        </ul>

        {!isLikedView && (
          <form className="add-card-form" onSubmit={handleAdd}>
            <input value={front} onChange={(e) => setFront(e.target.value)} placeholder="Слово" />
            <input value={back} onChange={(e) => setBack(e.target.value)} placeholder="Переклад" />
            {error && <p className="auth-error">{error}</p>}
            <button type="submit">Додати картку</button>
          </form>
        )}
      </div>
    </div>
  );
}
