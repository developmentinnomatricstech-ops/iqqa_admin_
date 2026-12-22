import { changeData } from '../../services/localData'

function updateCoverage(sellerId, update) {
  changeData((data) => {
    const coverage = data.coverage.find((record) => record.sellerId === sellerId)
    if (!coverage) throw new Error('Coverage settings are unavailable for this shop.')
    update(coverage)
  })
}

function validCoordinate({ latitude, longitude }) {
  return Number.isFinite(latitude) && Math.abs(latitude) <= 85 &&
    Number.isFinite(longitude) && Math.abs(longitude) <= 180
}

export function saveCoverageSettings(sellerId, { center, radiusKm }) {
  if (!validCoordinate(center)) throw new Error('Enter valid map coordinates.')
  if (!Number.isFinite(radiusKm) || radiusKm <= 0 || radiusKm > 10) throw new Error('Enter a radius greater than zero and up to 10 km.')
  updateCoverage(sellerId, (coverage) => {
    coverage.center = center
    coverage.radiusKm = radiusKm
  })
}

function orientation(a, b, c) {
  const cross = (b.longitude - a.longitude) * (c.latitude - a.latitude) -
    (b.latitude - a.latitude) * (c.longitude - a.longitude)
  return Math.abs(cross) < 1e-12 ? 0 : Math.sign(cross)
}

function isOnSegment(a, b, point) {
  return point.latitude >= Math.min(a.latitude, b.latitude) && point.latitude <= Math.max(a.latitude, b.latitude) &&
    point.longitude >= Math.min(a.longitude, b.longitude) && point.longitude <= Math.max(a.longitude, b.longitude)
}

function segmentsIntersect(a, b, c, d) {
  const abc = orientation(a, b, c)
  const abd = orientation(a, b, d)
  const cda = orientation(c, d, a)
  const cdb = orientation(c, d, b)
  return (abc * abd < 0 && cda * cdb < 0) ||
    (abc === 0 && isOnSegment(a, b, c)) || (abd === 0 && isOnSegment(a, b, d)) ||
    (cda === 0 && isOnSegment(c, d, a)) || (cdb === 0 && isOnSegment(c, d, b))
}

function validatePolygon(points) {
  const unique = new Set(points.map(({ latitude, longitude }) => `${latitude},${longitude}`))
  if (points.length < 3 || unique.size !== points.length || !points.every(validCoordinate)) {
    throw new Error('Draw a polygon with at least three distinct points.')
  }
  if (points.every((point) => orientation(points[0], points[1], point) === 0)) {
    throw new Error('Move the points so the polygon encloses an area.')
  }
  for (let first = 0; first < points.length; first += 1) {
    const next = (first + 1) % points.length
    for (let second = first + 2; second < points.length; second += 1) {
      const following = (second + 1) % points.length
      if (first === following) continue
      if (segmentsIntersect(points[first], points[next], points[second], points[following])) {
        throw new Error('Polygon edges cross. Move or remove a point before saving.')
      }
    }
  }
}

export function saveExclusion(sellerId, { id, name, points }) {
  const label = name.trim()
  if (!label) throw new Error('Enter a name for the excluded area.')
  validatePolygon(points)
  updateCoverage(sellerId, (coverage) => {
    const index = coverage.exclusions.findIndex((item) => item.id === id)
    if (id && index === -1) throw new Error('This excluded area has already been removed.')
    const record = { id: id || crypto.randomUUID(), name: label, points }
    if (index === -1) coverage.exclusions.push(record)
    else coverage.exclusions[index] = record
  })
}

export function deleteExclusion(sellerId, id) {
  updateCoverage(sellerId, (coverage) => {
    coverage.exclusions = coverage.exclusions.filter((item) => item.id !== id)
  })
}
