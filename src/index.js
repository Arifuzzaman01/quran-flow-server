import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { cors } from 'hono/cors'
import quran from './data.json' with { type: 'json' }

const app = new Hono()
app.use('/*', cors())

app.get('/api/search', async (c) => {
  const query = c.req.query('q')?.toLowerCase().trim()
  if (!query || query.length < 2) return c.json({ results: [] })

  const results = []
  
  for (const surah of quran) {
    for (const verse of surah.verses) {
      if (
        verse.text.includes(query) || 
        verse.translation.toLowerCase().includes(query)
      ) {
        results.push({
          surahName: surah.transliteration,
          surahId: surah.id,
          verseId: verse.id,
          text: verse.text,
          translation: verse.translation
        })
      }
      if (results.length >= 10) break
    }
    if (results.length >= 10) break
  }

  return c.json({ results })
})

serve({ fetch: app.fetch, port: 3001 })
console.log("🚀 Server is running on http://localhost:3001")