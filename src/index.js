import { Hono } from "hono";
import { serve } from "@hono/node-server";
import { cors } from "hono/cors";
import quran from "./data.json" with { type: "json" };

const app = new Hono();
app.use("/*", cors());

// ১. সকল সূরার লিস্ট (Surah Sidebar-এর জন্য)
app.get("/api/surahs", (c) => {
  const surahList = quran.map((surah) => ({
    id: surah.id,
    name: surah.name,
    transliteration: surah.transliteration,
    translation: surah.translation,
    total_verses: surah.total_verses,
    revelation_place: surah.revelation_place,
    type: surah.type,
  }));
  return c.json(surahList);
});

// ২. নির্দিষ্ট সূরার ডিটেইলস এবং আয়াত (Ayah Page-এর জন্য)
app.get("/api/surah/:id", (c) => {
  const id = parseInt(c.req.param("id"));
  const surah = quran.find((s) => s.id === id);

  if (!surah) {
    return c.json({ error: "Surah not found" }, 404);
  }

  return c.json(surah);
});

// ৩. সার্চ ফাংশনালিটি (আগের লজিকটি একটু ইমপ্রুভ করা হয়েছে)
app.get("/api/search", async (c) => {
  const query = c.req.query("q")?.toLowerCase().trim();
  if (!query || query.length < 2) return c.json({ results: [] });

  const results = [];

  for (const surah of quran) {
    for (const verse of surah.verses) {
      const verseText = verse.text || "";
      const verseTranslation = verse.translation || "";

      if (
        verseText.includes(query) ||
        verseTranslation.toLowerCase().includes(query)
      ) {
        results.push({
          surahName: surah.transliteration,
          surahId: surah.id,
          verseId: verse.id,
          text: verseText,
          translation: verseTranslation,
        });
      }
      if (results.length >= 20) break; // সার্চ রেজাল্ট একটু বাড়িয়ে ২০ করা হলো
    }
    if (results.length >= 20) break;
  }

  return c.json({ results });
});

// ৪. সিম্পল সূরা সার্চ এপিআই
app.get("/api/search/surah", (c) => {
  const query = c.req.query("q")?.toLowerCase().trim();

  if (!query) return c.json([]);

  const results = quran
    .filter(
      (surah) =>
        surah.transliteration.toLowerCase().includes(query) ||
        surah.name.includes(query) ||
        surah.id.toString() === query,
    )
    .map((s) => ({
      id: s.id,
      name: s.name,
      transliteration: s.transliteration,
      translation: s.translation,
      total_verses: s.total_verses,
    }));

  return c.json(results);
});

// ৬. স্ট্যাটিক প্যারামস এর জন্য আইডির লিস্ট (Next.js SSG-এর জন্য)
app.get("/api/ids", (c) => {
  const ids = quran.map((s) => s.id.toString());
  return c.json(ids);
});

serve({ fetch: app.fetch, port: 3001 });
console.log("🚀 Server is running on http://localhost:3001");
