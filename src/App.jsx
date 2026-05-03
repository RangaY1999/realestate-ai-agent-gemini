import { useState } from 'react'
import SearchForm from './components/SearchForm.jsx'
import ResultsPanel from './components/ResultsPanel.jsx'
import Header from './components/Header.jsx'
import './App.css'

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY

// Models to try in order — fallback on quota, availability, or unsupported methods
// gemini-1.5-* IDs were retired from the Gemini API; use current stable IDs (see ai.google.dev/models).
const MODELS = [
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
  'gemini-2.5-pro',
]

async function callGemini(prompt, modelIndex = 0) {
  if (modelIndex >= MODELS.length) {
    throw new Error('All Gemini models quota exceeded. Please wait a few minutes and try again, or add billing at aistudio.google.com.')
  }

  const model = MODELS[modelIndex]
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`

  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: 8192,
    },
  }

  // Ground with Google Search on the primary fast model (google_search_retrieval is deprecated)
  if (model === 'gemini-2.5-flash') {
    body.tools = [{ google_search: {} }]
  }

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  const data = await res.json()

  // If quota exceeded, try next model
  if (data.error) {
    const msg = data.error.message || ''
    const code = data.error.code ?? data.error.status
    const tryNext =
      modelIndex + 1 < MODELS.length &&
      (msg.includes('quota') ||
        msg.includes('RESOURCE_EXHAUSTED') ||
        res.status === 429 ||
        msg.toLowerCase().includes('not found') ||
        msg.toLowerCase().includes('not supported') ||
        code === 404 ||
        code === 'NOT_FOUND')
    if (tryNext) {
      console.warn(`Model ${model} unavailable (${msg}). Trying next model…`)
      return callGemini(prompt, modelIndex + 1)
    }
    throw new Error(msg)
  }

  return data
}

export default function App() {
  const [results, setResults] = useState(null)
  const [loading, setLoading] = useState(false)
  const [phase, setPhase] = useState(null)
  const [error, setError] = useState(null)
  const [lastQuery, setLastQuery] = useState(null)
  const [modelUsed, setModelUsed] = useState(null)

  async function handleSearch(query) {
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
      setError('Please add your free Gemini API key to the .env file. Get one at https://aistudio.google.com/app/apikey')
      return
    }

    setLoading(true)
    setError(null)
    setResults(null)
    setLastQuery(query)
    setModelUsed(null)
    setPhase('searching')

    const { location, budget, types, extras } = query

    const prompt = `You are an expert real estate research agent. Based on your knowledge and any search results, find properties matching:
- Location: ${location}
- Budget: ${budget || 'flexible'}
- Property type: ${types}
- Requirements: ${extras || 'none'}

Research real estate listings for "${location}" from platforms like MagicBricks, 99acres, Housing.com, NoBroker, CommonFloor.

Respond ONLY with a valid JSON object — absolutely no markdown, no backticks, no text before or after the JSON:
{
  "summary": "3-paragraph market summary. Paragraph 1: current market conditions and price trends for this location. Paragraph 2: availability and what to expect in this budget range. Paragraph 3: investment outlook and key advice for the buyer.",
  "listings": [
    {
      "title": "Specific property name or project",
      "price": "Exact price or rent with currency symbol",
      "price_per_sqft": "Price per sq ft or N/A",
      "location": "Specific street/area/locality",
      "type": "Apartment / Villa / Plot / Office etc.",
      "bedrooms": "e.g. 3 BHK or N/A",
      "bathrooms": "Number or N/A",
      "area_sqft": "Total area in sq ft",
      "floor": "Floor number or N/A",
      "age_years": "Age in years or New",
      "furnishing": "Furnished / Semi-furnished / Unfurnished / N/A",
      "facing": "East / West / North / South / N/A",
      "parking": "Yes / No / N/A",
      "amenities": ["up to 8 amenities like gym, pool, security, lift, clubhouse"],
      "nearby": ["up to 4 nearby landmarks, schools, metro, hospitals"],
      "description": "3-4 sentence detailed property description covering highlights, condition, surroundings, and suitability.",
      "pros": ["up to 3 key advantages"],
      "cons": ["up to 2 potential drawbacks"],
      "contact_name": "Agent or developer name",
      "contact_phone": "Phone number or N/A",
      "contact_email": "Email or N/A",
      "source_url": "Direct listing URL or N/A",
      "source_name": "Platform name e.g. MagicBricks"
    }
  ]
}
Return 4 to 6 listings MAXIMUM. Each listing must be as detailed as possible. Generate realistic representative listings based on your knowledge of that real estate market if live data is unavailable.`

    try {
      const data = await callGemini(prompt)

      setPhase('summarizing')

      const usedModel = data.modelVersion || MODELS[0]
      setModelUsed(usedModel)

      const rawText = data.candidates?.[0]?.content?.parts
        ?.map(p => p.text || '')
        .join('') || ''

      // Strip markdown fences if present
      const cleaned = rawText.replace(/```json|```/g, '').trim()
      const match = cleaned.match(/\{[\s\S]*\}/)
      if (!match) throw new Error('Could not parse the agent response. Please try again.')

      const parsed = JSON.parse(match[0])
      setPhase('listing')

      setTimeout(() => {
        setResults(parsed)
        setPhase('done')
        setLoading(false)
      }, 400)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setPhase(null)
      setLoading(false)
    }
  }

  return (
    <div className="app-layout">
      <Header />
      <main className="app-main">
        <div className="app-container">
          <SearchForm onSearch={handleSearch} loading={loading} />
          {(loading || results || error) && (
            <ResultsPanel
              phase={phase}
              results={results}
              error={error}
              query={lastQuery}
              modelUsed={modelUsed}
            />
          )}
        </div>
      </main>
      <footer className="app-footer">
        <span>Real Estate AI Agent · Powered by Google Gemini · Free to use</span>
      </footer>
    </div>
  )
}
