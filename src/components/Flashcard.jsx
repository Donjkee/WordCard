export default function Flashcard({ frontText, backText, flipped, onClick }) {
  return (
    <div className={`card${flipped ? " flipped" : ""}`} onClick={onClick}>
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
