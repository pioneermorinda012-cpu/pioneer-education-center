export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const { topic } = req.body
  if (!topic) return res.status(400).json({ error: 'Topic required' })

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1500,
        messages: [{
          role: 'user',
          content: `Generate exactly 8 advanced English vocabulary words on the topic: "${topic}".

Return ONLY a valid JSON array, no other text, no markdown, no backticks.

Format:
[
  {
    "word": "WordHere",
    "meaning": "Simple English definition in one sentence",
    "example": "A natural example sentence using the word in context",
    "punjabi": "ਪੰਜਾਬੀ ਵਿੱਚ ਅਰਥ"
  }
]

Requirements:
- Words should be IELTS/advanced level (band 6.5–8 vocabulary)
- Meanings should be clear for Indian English learners
- Examples should be natural, real-world sentences
- Punjabi translations should be accurate`
        }]
      })
    })

    const data = await response.json()
    const text = data.content?.[0]?.text || ''
    const clean = text.replace(/```json|```/g, '').trim()
    const words = JSON.parse(clean)
    return res.status(200).json({ words })
  } catch (e) {
    console.error(e)
    return res.status(500).json({ error: 'Generation failed' })
  }
}
