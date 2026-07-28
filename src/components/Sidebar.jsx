import { useState } from "react";
import AuthPanel from "./AuthPanel";
import { LIKED_TOPIC_ID } from "../lib/constants";

export default function Sidebar({ topics, selectedTopicId, onSelectTopic, onAddTopic, onDeleteTopic }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  async function handleAdd(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setError("");
    try {
      const topic = await onAddTopic(name.trim());
      setName("");
      setAdding(false);
      onSelectTopic(topic.id);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(topic) {
    if (!window.confirm(`Видалити тему "${topic.name}" разом з усіма картками?`)) return;
    try {
      await onDeleteTopic(topic.id);
    } catch (err) {
      alert(err.message);
    }
  }

  return (
    <aside className="sidebar">
      <AuthPanel />

      <button
        className={`topic-btn liked-btn${selectedTopicId === LIKED_TOPIC_ID ? " active" : ""}`}
        onClick={() => onSelectTopic(LIKED_TOPIC_ID)}
      >
        ❤️ Улюблені
      </button>

      <h2>Теми</h2>
      <ul className="topic-list">
        {topics.map((topic) => (
          <li key={topic.id}>
            <button
              className={`topic-btn${topic.id === selectedTopicId ? " active" : ""}`}
              onClick={() => onSelectTopic(topic.id)}
            >
              {topic.name}
            </button>
            <button
              type="button"
              className="topic-delete"
              onClick={() => handleDelete(topic)}
              aria-label={`Видалити тему ${topic.name}`}
            >
              ✕
            </button>
          </li>
        ))}
      </ul>

      <div className="add-topic">
        {!adding ? (
          <button className="add-topic-btn" onClick={() => setAdding(true)}>
            + Додати тему
          </button>
        ) : (
          <form onSubmit={handleAdd} className="add-topic-form">
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Назва теми"
            />
            {error && <p className="auth-error">{error}</p>}
            <div className="add-topic-actions">
              <button type="submit">Створити</button>
              <button type="button" onClick={() => setAdding(false)}>
                Скасувати
              </button>
            </div>
          </form>
        )}
      </div>
    </aside>
  );
}
