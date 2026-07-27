import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import AuthPanel from "./AuthPanel";

export default function Sidebar({ topics, selectedTopicId, onSelectTopic, onAddTopic }) {
  const { user } = useAuth();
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

  return (
    <aside className="sidebar">
      <AuthPanel />
      <h2>Теми</h2>
      <ul className="topic-list">
        {topics.map((topic) => (
          <li key={topic.id}>
            <button
              className={`topic-btn${topic.id === selectedTopicId ? " active" : ""}`}
              onClick={() => onSelectTopic(topic.id)}
            >
              {topic.name}
              {topic.owner_id && " •"}
            </button>
          </li>
        ))}
      </ul>

      {user && (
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
      )}
    </aside>
  );
}
