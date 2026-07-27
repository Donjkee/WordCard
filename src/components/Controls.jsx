export default function Controls({ onPrev, onShuffle, onNext }) {
  return (
    <div className="controls">
      <button onClick={onPrev}>← Назад</button>
      <button onClick={onShuffle}>🔀 Перемішати</button>
      <button onClick={onNext}>Далі →</button>
    </div>
  );
}
