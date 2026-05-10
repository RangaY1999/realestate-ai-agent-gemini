import { useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink, MapPin, Phone, Mail, User } from 'lucide-react'
import { getListingOpenHref } from '../utils/listingUtils.js'
import './ListingCard.css'

function Tag({ children, variant = 'default' }) {
  return <span className={`tag tag-${variant}`}>{children}</span>
}

function DetailCell({ label, value }) {
  if (!value || value === 'N/A') return null
  return (
    <div className="detail-cell">
      <div className="detail-label">{label}</div>
      <div className="detail-value">{value}</div>
    </div>
  )
}

function stopNavBubble(e) {
  e.stopPropagation()
}

export default function ListingCard({ listing: l, index, cardNumber }) {
  const [expanded, setExpanded] = useState(index === 0)
  const { href: openHref, mode: linkMode } = getListingOpenHref(l)
  const rank = cardNumber ?? index + 1
  const mapQuery =
    l.location && l.location !== 'N/A'
      ? l.location
      : [l.title, l.source_name].filter(Boolean).join(' ')
  const mapUrl =
    mapQuery && mapQuery.trim()
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery)}`
      : null

  const details = [
    { label: 'Area', value: l.area_sqft ? l.area_sqft + ' sq ft' : null },
    { label: '₹/sq ft', value: l.price_per_sqft },
    { label: 'Bathrooms', value: l.bathrooms },
    { label: 'Floor', value: l.floor },
    { label: 'Age', value: l.age_years },
    { label: 'Facing', value: l.facing },
    { label: 'Parking', value: l.parking },
    { label: 'Furnishing', value: l.furnishing },
  ].filter(d => d.value && d.value !== 'N/A')

  return (
    <div className="listing-card" style={{ animationDelay: `${index * 0.06}s` }}>
      <div className="card-top" onClick={() => setExpanded(e => !e)} role="button" tabIndex={0}
        onKeyDown={e => e.key === 'Enter' && setExpanded(x => !x)}>
        <div className="card-top-left">
          <div className="card-index">#{rank}</div>
          <div>
            <div className="card-title">{l.title || `Property ${rank}`}</div>
            <div className="card-location">{l.location}</div>
          </div>
        </div>
        <div className="card-top-right">
          <div className="card-price">{l.price || '—'}</div>
          {expanded ? <ChevronUp size={16} className="chevron" /> : <ChevronDown size={16} className="chevron" />}
        </div>
      </div>

      <div className="card-tags">
        {l.type && <Tag variant="default">{l.type}</Tag>}
        {l.bedrooms && l.bedrooms !== 'N/A' && <Tag variant="gold">{l.bedrooms}</Tag>}
        {l.furnishing && l.furnishing !== 'N/A' && <Tag variant="default">{l.furnishing}</Tag>}
        {l.source_name && l.source_name !== 'N/A' && (
          openHref ? (
            <a
              className="tag-link"
              href={openHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={stopNavBubble}
              aria-label={
                linkMode === 'direct'
                  ? `Open listing on ${l.source_name}`
                  : `Search for this listing (${l.source_name})`
              }
            >
              <Tag variant="sage">{l.source_name}</Tag>
            </a>
          ) : (
            <Tag variant="sage">{l.source_name}</Tag>
          )
        )}
        {mapUrl && (
          <a
            className="map-icon-link"
            href={mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={stopNavBubble}
            aria-label="Open property location in Google Maps"
          >
            <MapPin size={13} />
          </a>
        )}
      </div>

      {expanded && (
        <div className="card-body">
          {details.length > 0 && (
            <div className="details-grid">
              {details.map(d => <DetailCell key={d.label} label={d.label} value={d.value} />)}
            </div>
          )}

          {l.description && (
            <p className="card-desc">{l.description}</p>
          )}

          {l.amenities?.length > 0 && (
            <div className="card-section">
              <div className="card-section-label">Amenities</div>
              <div className="tags-row">
                {l.amenities.map((a, i) => <Tag key={i}>{a}</Tag>)}
              </div>
            </div>
          )}

          {l.nearby?.length > 0 && (
            <div className="card-section">
              <div className="card-section-label">Nearby</div>
              <div className="tags-row">
                {l.nearby.map((n, i) => <Tag key={i} variant="ink">{n}</Tag>)}
              </div>
            </div>
          )}

          {(l.pros?.length > 0 || l.cons?.length > 0) && (
            <div className="pros-cons-grid">
              {l.pros?.length > 0 && (
                <div className="pros-col">
                  <div className="card-section-label">Pros</div>
                  <ul className="pc-list">
                    {l.pros.map((p, i) => <li key={i} className="pro-item">{p}</li>)}
                  </ul>
                </div>
              )}
              {l.cons?.length > 0 && (
                <div className="cons-col">
                  <div className="card-section-label">Cons</div>
                  <ul className="pc-list">
                    {l.cons.map((c, i) => <li key={i} className="con-item">{c}</li>)}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="contact-bar">
            {l.contact_name && l.contact_name !== 'N/A' && (
              <div className="contact-item">
                <User size={13} />
                <span>{l.contact_name}</span>
              </div>
            )}
            {l.contact_phone && l.contact_phone !== 'N/A' && (
              <a className="contact-item contact-link" href={`tel:${l.contact_phone}`} onClick={stopNavBubble}>
                <Phone size={13} />
                <span>{l.contact_phone}</span>
              </a>
            )}
            {l.contact_email && l.contact_email !== 'N/A' && (
              <a className="contact-item contact-link" href={`mailto:${l.contact_email}`} onClick={stopNavBubble}>
                <Mail size={13} />
                <span>{l.contact_email}</span>
              </a>
            )}
            {openHref && (
              <a
                className="contact-item contact-link view-link"
                href={openHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={stopNavBubble}
              >
                <ExternalLink size={13} />
                <span>{linkMode === 'direct' ? 'View listing' : 'Open in browser'}</span>
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
