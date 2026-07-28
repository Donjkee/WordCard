import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";
import { LIKED_TOPIC_ID } from "../lib/constants";

export function useCards(topicId) {
  const { user } = useAuth();
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!topicId) {
      setCards([]);
      setLoading(false);
      return;
    }
    setLoading(true);

    let query = supabase.from("cards").select("*");
    if (topicId === LIKED_TOPIC_ID) {
      if (!user) {
        setCards([]);
        setLoading(false);
        return;
      }
      query = query.eq("owner_id", user.id).eq("liked", true);
    } else {
      query = query.eq("topic_id", topicId);
    }
    const { data, error } = await query.order("created_at", { ascending: true });

    if (error) {
      console.error("Failed to load cards:", error.message);
      setCards([]);
    } else {
      setCards(data);
    }
    setLoading(false);
  }, [topicId, user]);

  useEffect(() => {
    refresh();
  }, [refresh, user]);

  async function addCard(front, back) {
    if (topicId === LIKED_TOPIC_ID) {
      throw new Error("Не можна додати картку напряму в улюблені");
    }
    const { data, error } = await supabase
      .from("cards")
      .insert({ topic_id: topicId, front, back, owner_id: user.id })
      .select()
      .single();
    if (error) throw error;
    setCards((prev) => [...prev, data]);
    return data;
  }

  async function updateCard(cardId, front, back) {
    const { data, error } = await supabase
      .from("cards")
      .update({ front, back })
      .eq("id", cardId)
      .select()
      .single();
    if (error) throw error;
    setCards((prev) => prev.map((c) => (c.id === cardId ? data : c)));
    return data;
  }

  async function deleteCard(cardId) {
    const { error } = await supabase.from("cards").delete().eq("id", cardId);
    if (error) throw error;
    setCards((prev) => prev.filter((c) => c.id !== cardId));
  }

  async function toggleLike(cardId, liked) {
    const { data, error } = await supabase
      .from("cards")
      .update({ liked })
      .eq("id", cardId)
      .select()
      .single();
    if (error) throw error;
    setCards((prev) =>
      topicId === LIKED_TOPIC_ID && !liked
        ? prev.filter((c) => c.id !== cardId)
        : prev.map((c) => (c.id === cardId ? data : c))
    );
    return data;
  }

  return { cards, loading, addCard, updateCard, deleteCard, toggleLike, refresh };
}
