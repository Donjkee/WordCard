import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { useAuth } from "../contexts/AuthContext";

export function useTopics() {
  const { user } = useAuth();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!user) {
      setTopics([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from("topics")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: true });

    if (error) {
      console.error("Failed to load topics:", error.message);
      setTopics([]);
    } else {
      setTopics(data);
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    refresh();
  }, [refresh, user]);

  async function addTopic(name) {
    const { data, error } = await supabase
      .from("topics")
      .insert({ name, owner_id: user.id })
      .select()
      .single();
    if (error) throw error;
    setTopics((prev) => [...prev, data]);
    return data;
  }

  async function deleteTopic(topicId) {
    const { error } = await supabase.from("topics").delete().eq("id", topicId);
    if (error) throw error;
    setTopics((prev) => prev.filter((t) => t.id !== topicId));
  }

  return { topics, loading, addTopic, deleteTopic, refresh };
}
