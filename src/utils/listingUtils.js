/** Normalize AI-returned URLs so anchors navigate correctly (add protocol, reject junk). */
export function normalizeListingUrl(raw) {
  if (raw == null || typeof raw !== 'string') return null
  const t = raw.trim()
  if (!t || /^n\/a$/i.test(t) || t === '#' || /^none$/i.test(t)) return null

  let candidate = t
  if (!/^https?:\/\//i.test(candidate)) {
    if (/^www\./i.test(candidate)) candidate = `https://${candidate}`
    else if (/^[a-z0-9][a-z0-9-]*\.[a-z]{2,}(\/|$)/i.test(candidate)) candidate = `https://${candidate}`
    else return null
  }

  try {
    const u = new URL(candidate)
    if (!u.hostname || u.hostname.length < 4) return null
    return u.href
  } catch {
    return null
  }
}

/** Prefer real listing URL; otherwise open a web search scoped to title, platform, and locality. */
export function getListingOpenHref(listing) {
  const direct = normalizeListingUrl(listing.source_url)
  if (direct) return { href: direct, mode: 'direct' }

  const q = [listing.title, listing.source_name, listing.location]
    .filter(Boolean)
    .map(String)
    .join(' ')
    .trim()
  if (!q) return { href: null, mode: null }

  const url = `https://www.google.com/search?q=${encodeURIComponent(`${q} property listing`)}`
  return { href: url, mode: 'search' }
}

export function parseAreaSqft(listing) {
  const raw = listing.area_sqft
  if (raw == null || raw === '' || String(raw).toLowerCase() === 'n/a') return null
  const s = String(raw).replace(/,/g, '')
  const m = s.match(/(\d+(?:\.\d+)?)/)
  if (!m) return null
  const n = Number(m[1])
  return Number.isFinite(n) ? Math.round(n) : null
}

/** '2' | '3' | 'other' | null */
export function parseBhkKey(listing) {
  const b = String(listing.bedrooms || '').toLowerCase().replace(/\s+/g, ' ')
  if (!b || b === 'n/a') return null
  if (/\b2\s*-?\s*bhk\b|^2bhk\b/.test(b)) return '2'
  if (/\b3\s*-?\s*bhk\b|^3bhk\b/.test(b)) return '3'
  if (/bhk|\d/.test(b)) return 'other'
  return null
}

/** 'new' | '0-5' | '5-10' | '10+' | 'unknown' | null */
export function parseAgeCategory(listing) {
  const a = String(listing.age_years || '').trim()
  if (!a || /^n\/a$/i.test(a)) return null
  const low = a.toLowerCase()
  if (/^new\b|under construction|ready\s*to\s*move|fresh|brand\s*new/i.test(low)) return 'new'
  const m = low.match(/(\d+(?:\.\d+)?)/)
  if (!m) return 'unknown'
  const n = Number(m[1])
  if (!Number.isFinite(n)) return 'unknown'
  if (n <= 5) return '0-5'
  if (n <= 10) return '5-10'
  return '10+'
}

export function normalizeFacingLabel(listing) {
  const f = String(listing.facing || '').trim()
  if (!f || /^n\/a$/i.test(f)) return null
  const u = f.toLowerCase()
  if (u.includes('east')) return 'East'
  if (u.includes('west')) return 'West'
  if (u.includes('north')) return 'North'
  if (u.includes('south')) return 'South'
  return f
}

export function uniqueSorted(values) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => String(a).localeCompare(String(b)))
}

/**
 * @param {object[]} listings
 * @param {{ type: string, areaMin: string, areaMax: string, bhk: string, age: string, facing: string }} f
 */
export function filterListings(listings, f) {
  const areaMin = f.areaMin === '' ? null : Number(f.areaMin)
  const areaMax = f.areaMax === '' ? null : Number(f.areaMax)
  const minOk = areaMin == null || Number.isFinite(areaMin)
  const maxOk = areaMax == null || Number.isFinite(areaMax)

  return listings.filter(l => {
    if (f.type && String(l.type || '').trim() !== f.type) return false

    const sqft = parseAreaSqft(l)
    if (minOk && areaMin != null && sqft != null && sqft < areaMin) return false
    if (maxOk && areaMax != null && sqft != null && sqft > areaMax) return false
    if (minOk && areaMin != null && sqft == null) return false
    if (maxOk && areaMax != null && sqft == null) return false

    if (f.bhk !== 'all') {
      const key = parseBhkKey(l)
      if (f.bhk === 'other') {
        if (key !== 'other') return false
      } else if (key !== f.bhk) return false
    }

    if (f.age !== 'all') {
      const cat = parseAgeCategory(l)
      if (f.age === 'unknown') {
        const unclear = cat == null || cat === 'unknown'
        if (!unclear) return false
      } else if (cat !== f.age) return false
    }

    if (f.facing !== 'all') {
      const face = normalizeFacingLabel(l)
      if (!face || face !== f.facing) return false
    }

    return true
  })
}
