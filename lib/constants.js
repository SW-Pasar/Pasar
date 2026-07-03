export const CATEGORIES = [
  { key: 'electronics', label: 'Electronics',       emoji: '📱', grad: ['#1E5F74', '#2E86AB'] },
  { key: 'furniture',   label: 'Furniture',         emoji: '🛋️', grad: ['#8A5A2B', '#B07D3F'] },
  { key: 'fashion',     label: 'Fashion',           emoji: '🧥', grad: ['#A63A50', '#C75B70'] },
  { key: 'home',        label: 'Home & Living',     emoji: '🏡', grad: ['#2E7D5B', '#41A578'] },
  { key: 'vehicles',    label: 'Vehicles',          emoji: '🚲', grad: ['#3D4E7A', '#5A6EA8'] },
  { key: 'sports',      label: 'Sports & Outdoors', emoji: '🏸', grad: ['#B5651D', '#DA8A3A'] },
  { key: 'books',       label: 'Books & Hobbies',   emoji: '📚', grad: ['#5B4B8A', '#7B69B0'] },
  { key: 'others',      label: 'Others',            emoji: '📦', grad: ['#4A5D57', '#6B7F78'] },
]

export const CONDITIONS = [
  { key: 'brand_new', label: 'Brand new' },
  { key: 'like_new',  label: 'Like new' },
  { key: 'good',      label: 'Good' },
  { key: 'well_used', label: 'Well used' },
]

export function catOf(key) {
  return CATEGORIES.find((c) => c.key === key) || CATEGORIES[CATEGORIES.length - 1]
}

export function conditionLabel(key) {
  return (CONDITIONS.find((c) => c.key === key) || {}).label || key
}

// Money is stored as integer cents. Display as SGD.
export function money(cents) {
  return 'S$' + (Number(cents) / 100).toLocaleString('en-SG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })
}

export function publicImageUrl(path) {
  if (!path) return null
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/listing-photos/${path}`
}
