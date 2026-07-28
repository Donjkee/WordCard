import { useEffect, useRef, useState } from "react";

const FLIP_DURATION_MS = 500;

export function useFlashcards(cards) {
  const [order, setOrder] = useState(cards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [backText, setBackText] = useState("");
  const backTextTimer = useRef(null);
  const prevIdsRef = useRef(null);

  useEffect(() => {
    const ids = cards
      .map((c) => c.id)
      .sort()
      .join(",");

    // Same set of cards as before (e.g. a like toggle just refreshed the
    // data) - keep the current shuffle order/position instead of resetting.
    if (ids === prevIdsRef.current) {
      setOrder((prevOrder) => prevOrder.map((c) => cards.find((nc) => nc.id === c.id) ?? c));
      return;
    }

    prevIdsRef.current = ids;
    setOrder(cards);
    setCurrentIndex(0);
    setFlipped(false);
  }, [cards]);

  useEffect(() => {
    clearTimeout(backTextTimer.current);
    setBackText("");
    if (!order.length) return undefined;

    backTextTimer.current = setTimeout(() => {
      setBackText(order[currentIndex]?.back ?? "");
    }, FLIP_DURATION_MS);

    return () => clearTimeout(backTextTimer.current);
  }, [order, currentIndex]);

  function nextCard() {
    if (!order.length) return;
    setFlipped(false);
    setCurrentIndex((i) => (i + 1) % order.length);
  }

  function prevCard() {
    if (!order.length) return;
    setFlipped(false);
    setCurrentIndex((i) => (i - 1 + order.length) % order.length);
  }

  function shuffle() {
    if (!order.length) return;
    const next = [...order];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    setOrder(next);
    setFlipped(false);
    setCurrentIndex(0);
  }

  function flipOrNext() {
    if (flipped) {
      nextCard();
    } else {
      setFlipped(true);
    }
  }

  const current = order[currentIndex];

  return {
    order,
    current,
    currentIndex,
    flipped,
    backText,
    frontText: current?.front ?? "",
    nextCard,
    prevCard,
    shuffle,
    flipOrNext,
  };
}
