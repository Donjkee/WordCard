import { useRef } from "react";

const SWIPE_THRESHOLD = 50;

export default function Flashcard({
  frontText,
  backText,
  flipped,
  liked,
  onClick,
  onToggleLike,
  onSwipeLeft,
  onSwipeRight,
}) {
  const touchStart = useRef(null);

  function handleTouchStart(e) {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  }

  function handleTouchEnd(e) {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;

    if (Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) onSwipeLeft?.();
      else onSwipeRight?.();
    }
  }

  return (
    <div
      className={`card${flipped ? " flipped" : ""}`}
      onClick={onClick}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <button
        type="button"
        className={`like-btn${liked ? " liked" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleLike?.();
        }}
        aria-label={liked ? "Прибрати з улюблених" : "Додати в улюблені"}
      >
        {liked ? "❤️" : "🤍"}
      </button>
      <div className="card-inner">
        <div className="card-face card-front">
          <span>{frontText || "..."}</span>
        </div>
        <div className="card-face card-back">
          <span>{backText}</span>
        </div>
      </div>
    </div>
  );
}
