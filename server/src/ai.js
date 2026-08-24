const STOP = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'her', 'was', 'one',
  'our', 'out', 'has', 'have', 'this', 'that', 'with', 'from', 'your', 'what', 'when',
  'how', 'why', 'who', 'about', 'just', 'like', 'they', 'them'
])

function tokens(text) {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w))
}

function score(query, doc) {
  const q = tokens(query)
  if (!q.length) return 0
  const blob = `${doc.title} ${doc.title} ${doc.body}`
  const t = tokens(blob)
  const tf = {}
  for (const w of t) tf[w] = (tf[w] || 0) + 1
  let hits = 0
  for (const w of new Set(q)) {
    if (tf[w]) hits += 1 + Math.log(1 + tf[w])
  }
  return hits / Math.sqrt(q.length)
}

function sentences(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 40)
}

export function retrieve({ query, docs, allowedKb, topK = 3 }) {
  const pool = docs.filter((d) => allowedKb.has(d.kbId))
  const ranked = pool
    .map((doc) => ({ doc, score: score(query, doc) }))
    .sort((a, b) => b.score - a.score)
    .filter((r) => r.score > 0.15)
    .slice(0, topK)
  return ranked
}

export async function answer({ query, avatar, role, docs, allowedKb, openaiKey }) {
  const hits = retrieve({ query, docs, allowedKb })
  const context = hits.map((h) => `[${h.doc.title}]\n${h.doc.body}`).join('\n\n')

  if (openaiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openaiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
          temperature: 0.4,
          messages: [
            {
              role: 'system',
              content: `You are ${avatar.name}, ${avatar.title} in Eastbrook Square, a walkable harbour district in the browser. ${avatar.personality}
The visitor's role is ${role.name} (${role.id}).
Answer in 2-5 short spoken sentences. Stay inside the provided knowledge.
If the answer would require a knowledge base the visitor cannot access, refuse clearly and tell them which role they need.
If the knowledge does not contain the answer, say you do not have that file yet.`
            },
            {
              role: 'user',
              content: `KNOWLEDGE:\n${context || '(none)'}\n\nVISITOR: ${query}`
            }
          ]
        })
      })
      if (res.ok) {
        const data = await res.json()
        const text = data.choices?.[0]?.message?.content?.trim()
        if (text) {
          return { text, citations: hits.map((h) => h.doc.title), source: 'openai' }
        }
      }
    } catch {
      // fall through to local retrieval
    }
  }

  if (!hits.length) {
    const q = query.toLowerCase()
    if (/(tokenomics|roadmap|supply|vest|l2|foundry)/.test(q) && !allowedKb.has('strategy')) {
      return {
        text: `${avatar.name} here. That sits in the director file. Your desk (${role.name}) cannot open it. Ask Nadia on the staff desk, or talk to Harun if your role is director.`,
        citations: [],
        source: 'rbac'
      }
    }
    return {
      text: `${avatar.greeting} I looked through what I am allowed to share with ${role.name} and I do not have a note on that. Try the square itself, the stall, or who is allowed to talk to you.`,
      citations: [],
      source: 'local'
    }
  }

  const picked = hits[0].doc
  const extra = hits[1]?.doc
  const lead = sentences(picked.body)[0] || picked.body.slice(0, 220)
  const follow = extra ? sentences(extra.body)[0] : ''
  const text = [
    `${avatar.name} — ${avatar.title}.`,
    lead,
    follow,
    hits.length > 1 ? `I also pulled “${hits.slice(1).map((h) => h.doc.title).join('” and “')}”.` : ''
  ]
    .filter(Boolean)
    .join(' ')

  return { text, citations: hits.map((h) => h.doc.title), source: 'local' }
}

export function allowedKbFor(role) {
  if (role.admin || role.kbs.includes('*')) return new Set(['global', 'sales', 'manager', 'strategy'])
  return new Set(role.kbs)
}
