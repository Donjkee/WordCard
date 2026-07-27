import { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

// First time a user logs in, clone the shared template topics/cards
// (owner_id is null) into rows owned by them, so every user gets their
// own fully editable/deletable copy of the base content.
export function useBootstrap(user) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!user) {
      setReady(false);
      return;
    }

    if (user.user_metadata?.bootstrapped) {
      setReady(true);
      return;
    }

    let cancelled = false;
    setReady(false);

    async function cloneTemplates() {
      const { data: templateTopics, error: topicsError } = await supabase
        .from("topics")
        .select("id, name")
        .is("owner_id", null);

      if (topicsError) {
        console.error("Failed to load template topics:", topicsError.message);
      } else {
        for (const topic of templateTopics) {
          const { data: newTopic, error: topicInsertError } = await supabase
            .from("topics")
            .insert({ name: topic.name, owner_id: user.id })
            .select()
            .single();

          if (topicInsertError) {
            console.error(`Failed to clone topic "${topic.name}":`, topicInsertError.message);
            continue;
          }

          const { data: templateCards, error: cardsError } = await supabase
            .from("cards")
            .select("front, back")
            .eq("topic_id", topic.id);

          if (cardsError) {
            console.error(`Failed to load cards for "${topic.name}":`, cardsError.message);
            continue;
          }

          if (templateCards.length) {
            const rows = templateCards.map((card) => ({
              topic_id: newTopic.id,
              front: card.front,
              back: card.back,
              owner_id: user.id,
            }));
            const { error: cardsInsertError } = await supabase.from("cards").insert(rows);
            if (cardsInsertError) {
              console.error(`Failed to clone cards for "${topic.name}":`, cardsInsertError.message);
            }
          }
        }
      }

      const { error: updateError } = await supabase.auth.updateUser({
        data: { bootstrapped: true },
      });
      if (updateError) {
        console.error("Failed to mark user as bootstrapped:", updateError.message);
      }

      if (!cancelled) setReady(true);
    }

    cloneTemplates();

    return () => {
      cancelled = true;
    };
    // Re-run only when the logged-in account changes, not on every
    // token refresh (which produces a new `user` object with the same id).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  return ready;
}
