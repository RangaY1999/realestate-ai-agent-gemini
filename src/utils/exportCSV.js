export function exportToCSV(listings, locationName) {
  const headers = [
    'Title', 'Price', 'Price per sqft', 'Location', 'Type',
    'Bedrooms', 'Bathrooms', 'Area (sqft)', 'Floor', 'Age',
    'Furnishing', 'Facing', 'Parking', 'Amenities', 'Nearby',
    'Description', 'Pros', 'Cons',
    'Contact Name', 'Contact Phone', 'Contact Email',
    'Source URL', 'Source Platform', 'Link',
  ]

  const rows = listings.map(l => [
    l.title, l.price, l.price_per_sqft, l.location, l.type,
    l.bedrooms, l.bathrooms, l.area_sqft, l.floor, l.age_years,
    l.furnishing, l.facing, l.parking,
    (l.amenities || []).join('; '),
    (l.nearby || []).join('; '),
    l.description,
    (l.pros || []).join('; '),
    (l.cons || []).join('; '),
    l.contact_name, l.contact_phone, l.contact_email,
    l.source_url, l.source_name,
    l.source_url,
  ].map(v => '"' + String(v || '').replace(/"/g, '""') + '"'))

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `properties_${locationName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.csv`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
