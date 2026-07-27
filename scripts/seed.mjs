// One-time migration of data/*.json into Supabase as system rows (owner_id = null).
// Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env (service role key,
// never the anon key — it's the only way to insert rows with owner_id = null under RLS).
//
// Run with: npm run seed

import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import "dotenv/config";
import { createClient } from "@supabase/supabase-js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, "..", "data");

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function seed() {
  const topicsRaw = await readFile(path.join(dataDir, "topics.json"), "utf-8");
  const topics = JSON.parse(topicsRaw);

  for (const topic of topics) {
    const { data: topicRow, error: topicError } = await supabase
      .from("topics")
      .insert({ name: topic.name, owner_id: null })
      .select()
      .single();

    if (topicError) {
      console.error(`Failed to insert topic "${topic.name}":`, topicError.message);
      continue;
    }

    const cardsRaw = await readFile(path.join(__dirname, "..", topic.file), "utf-8");
    const cards = JSON.parse(cardsRaw).map((card) => ({
      topic_id: topicRow.id,
      front: card.front,
      back: card.back,
      owner_id: null,
    }));

    const { error: cardsError } = await supabase.from("cards").insert(cards);
    if (cardsError) {
      console.error(`Failed to insert cards for "${topic.name}":`, cardsError.message);
      continue;
    }

    console.log(`Seeded "${topic.name}" (${cards.length} cards)`);
  }
}

seed().then(() => {
  console.log("Done.");
});
