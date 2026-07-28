import { useEffect, useState } from "react";
import { useAuth } from "./contexts/AuthContext";
import { useBootstrap } from "./hooks/useBootstrap";
import { useTopics } from "./hooks/useTopics";
import { useCards } from "./hooks/useCards";
import { useFlashcards } from "./hooks/useFlashcards";
import Sidebar from "./components/Sidebar";
import Flashcard from "./components/Flashcard";
import Controls from "./components/Controls";
import WordListModal from "./components/WordListModal";
import LoginPage from "./components/LoginPage";
import { LIKED_TOPIC_ID } from "./lib/constants";

export default function App() {
  const { user, loading: authLoading } = useAuth();
  const bootstrapped = useBootstrap(user);
  const { topics, addTopic, deleteTopic } = useTopics();
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (selectedTopicId === LIKED_TOPIC_ID) return;
    const stillExists = topics.some((t) => t.id === selectedTopicId);
    if (!stillExists) {
      setSelectedTopicId(topics.length ? topics[0].id : null);
    }
  }, [topics, selectedTopicId]);

  const isLikedView = selectedTopicId === LIKED_TOPIC_ID;
  const selectedTopic = isLikedView
    ? { id: LIKED_TOPIC_ID, name: "❤️ Улюблені" }
    : topics.find((t) => t.id === selectedTopicId);
  const { cards, addCard, updateCard, deleteCard, toggleLike } = useCards(selectedTopicId);
  const { order, current, currentIndex, flipped, backText, frontText, nextCard, prevCard, shuffle, flipOrNext } =
    useFlashcards(cards);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.code === "Escape") {
        setModalOpen(false);
        return;
      }
      if (modalOpen) return;

      if (e.code === "Space") {
        e.preventDefault();
        flipOrNext();
      } else if (e.code === "ArrowRight") {
        nextCard();
      } else if (e.code === "ArrowLeft") {
        prevCard();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [modalOpen, flipOrNext, nextCard, prevCard]);

  if (authLoading) {
    return <div className="auth-loading">Завантаження...</div>;
  }

  if (!user) {
    return <LoginPage />;
  }

  if (!bootstrapped) {
    return <div className="auth-loading">Готуємо твої картки...</div>;
  }

  return (
    <div className="layout">
      <Sidebar
        topics={topics}
        selectedTopicId={selectedTopicId}
        onSelectTopic={(id) => setSelectedTopicId(id)}
        onAddTopic={addTopic}
        onDeleteTopic={deleteTopic}
      />

      <main className="app">
        <h1>{selectedTopic?.name ?? "WordCard"}</h1>
        <p className="counter">
          <span>{order.length ? currentIndex + 1 : 0}</span> / <span>{order.length}</span>
        </p>

        <Flashcard
          frontText={frontText}
          backText={backText}
          flipped={flipped}
          liked={current?.liked ?? false}
          onClick={flipOrNext}
          onToggleLike={() => current && toggleLike(current.id, !current.liked)}
          onSwipeLeft={nextCard}
          onSwipeRight={prevCard}
        />

        <p className="hint">Клікни на картку, щоб перевернути</p>

        <Controls onPrev={prevCard} onShuffle={shuffle} onNext={nextCard} />

        <button className="show-all-btn" onClick={() => setModalOpen(true)}>
          📋 Усі слова теми
        </button>
      </main>

      <WordListModal
        open={modalOpen}
        topicName={selectedTopic?.name}
        cards={cards}
        isLikedView={isLikedView}
        onClose={() => setModalOpen(false)}
        onAddCard={addCard}
        onUpdateCard={updateCard}
        onDeleteCard={deleteCard}
        onToggleLike={toggleLike}
      />
    </div>
  );
}
