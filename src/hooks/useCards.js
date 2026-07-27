import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";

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
    const { data, error } = await supabase
      .from("cards")
      .select("*")
      .eq("topic_id", topicId)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Failed to load cards:", error.message);
      setCards([]);
    } else {
      setCards(data);
    }
    setLoading(false);
  }, [topicId]);

  useEffect(() => {
    refresh();
  }, [refresh, user]);

  async function addCard(front, back) {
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

  return { cards, loading, addCard, updateCard, deleteCard, refresh };
}
