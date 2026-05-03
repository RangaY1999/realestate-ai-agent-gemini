import { useState } from 'react'
import { Search, MapPin, IndianRupee, Home, SlidersHorizontal } from 'lucide-react'
import './SearchForm.css'

const PROPERTY_TYPES = [
  'Residential (buy)',
  'Residential (rent)',
  'Commercial',
  'Plot / Land',
]

export default function SearchForm({ onSearch, loading }) {
  const [location, setLocation] = useState('')
  const [budget, setBudget] = useState('')
  const [extras, setExtras] = useState('')
  const [selectedTypes, setSelectedTypes] = useState(['Residential (buy)'])

  function toggleType(t) {
    setSelectedTypes(prev =>
      prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t]
    )
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!location.trim()) return
    onSearch({
      location: location.trim(),
      budget: budget.trim(),
      types: selectedTypes.length ? selectedTypes.join(', ') : 'any',
      extras: extras.trim(),
    })
  }

  return (
    <form className="search-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h2 className="form-title">Find your property</h2>
        <p className="form-subtitle">Our AI agent searches live listings across top platforms and compiles a detailed report for you.</p>
      </div>

      <div className="form-grid">
        <div className="form-field">
          <label className="field-label">
            <MapPin size={13} />
            Location
          </label>
          <input
            type="text"
            value={location}
            onChange={e => setLocation(e.target.value)}
            placeholder="e.g. Banjara Hills, Hyderabad"
            required
          />
        </div>
        <div className="form-field">
          <label className="field-label">
            <IndianRupee size={13} />
            Budget / Price range
          </label>
          <input
            type="text"
            value={budget}
            onChange={e => setBudget(e.target.value)}
            placeholder="e.g. ₹80L – ₹1.5Cr"
          />
        </div>
      </div>

      <div className="form-field">
        <label className="field-label">
          <Home size={13} />
          Property type
        </label>
        <div className="type-grid">
          {PROPERTY_TYPES.map(t => (
            <button
              key={t}
              type="button"
              className={`type-btn ${selectedTypes.includes(t) ? 'active' : ''}`}
              onClick={() => toggleType(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="form-field">
        <label className="field-label">
          <SlidersHorizontal size={13} />
          Additional requirements
        </label>
        <textarea
          value={extras}
          onChange={e => setExtras(e.target.value)}
          placeholder="e.g. 3 BHK, gated community, near metro, semi-furnished, 2 parking, pet-friendly, East facing…"
        />
      </div>

      <button type="submit" className="submit-btn" disabled={loading || !location.trim()}>
        {loading ? (
          <>
            <span className="btn-spinner" />
            Agent is working…
          </>
        ) : (
          <>
            <Search size={16} />
            Search with AI Agent
          </>
        )}
      </button>
    </form>
  )
}
