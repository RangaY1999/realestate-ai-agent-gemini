import { CheckCircle, Loader, AlertCircle, Cpu } from 'lucide-react'
import ListingCard from './ListingCard.jsx'
import { exportToCSV } from '../utils/exportCSV.js'
import './ResultsPanel.css'

const PHASES = [
  { id: 'searching',   label: 'Searching the web' },
  { id: 'summarizing', label: 'Generating market summary' },
  { id: 'listing',     label: 'Compiling detailed listings' },
  { id: 'done',        label: 'Complete' },
]

function PhaseTracker({ phase }) {
  const order = PHASES.map(p => p.id)
  const current = order.indexOf(phase)
  return (
    <div className="phase-tracker">
      {PHASES.filter(p => p.id !== 'done').map((p, i) => {
        const idx = order.indexOf(p.id)
        const done = idx < current
        const active = idx === current
        return (
          <div key={p.id} className={`phase-item ${active ? 'active' : ''} ${done ? 'done' : ''}`}>
            <div className="phase-icon">
              {done
                ? <CheckCircle size={14} />
                : active
                  ? <Loader size={14} className="spin-icon" />
                  : <span className="phase-num">{i + 1}</span>
              }
            </div>
            <span className="phase-label-text">{p.label}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function ResultsPanel({ phase, results, error, query, modelUsed }) {
  const listings = results?.listings || []
  const summary = results?.summary || ''
  const summaryParas = summary.split('\n').filter(Boolean)

  return (
    <div className="results-panel">
      {phase && phase !== 'done' && <PhaseTracker phase={phase} />}

      {error && (
        <div className="error-box">
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          <div>
            <strong>Error:</strong> {error}
            {error.includes('quota') && (
              <div style={{ marginTop: 6, fontSize: 13 }}>
                Try these fixes:
                <ul style={{ marginTop: 4, paddingLeft: 16 }}>
                  <li>Wait 1–2 minutes and try again</li>
                  <li>Add billing at <a href="https://aistudio.google.com" target="_blank" rel="noreferrer">aistudio.google.com</a> (pay-per-use, very cheap)</li>
                  <li>Create a new Google account and get a fresh API key</li>
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {results && (
        <>
          {modelUsed && (
            <div className="model-badge">
              <Cpu size={12} />
              Powered by {modelUsed}
            </div>
          )}

          {summaryParas.length > 0 && (
            <section className="summary-section" style={{ animationDelay: '0.05s' }}>
              <div className="section-header">
                <h3 className="section-title">Market summary</h3>
                <div className="gold-rule" />
              </div>
              <div className="summary-body">
                {summaryParas.map((p, i) => (
                  <p key={i} className="summary-para">{p}</p>
                ))}
              </div>
            </section>
          )}

          {listings.length > 0 && (
            <section className="listings-section" style={{ animationDelay: '0.1s' }}>
              <div className="section-header listings-header">
                <div>
                  <h3 className="section-title">Detailed listings</h3>
                  <p className="section-sub">{listings.length} properties found</p>
                </div>
                <button
                  className="csv-btn"
                  onClick={() => exportToCSV(listings, query?.location || 'search')}
                >
                  Download CSV
                </button>
              </div>
              <div className="listings-stack">
                {listings.map((l, i) => (
                  <ListingCard key={i} listing={l} index={i} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
