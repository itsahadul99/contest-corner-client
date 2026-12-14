// Small helpers shared by cards, details and dashboards. They never return
// "NaN" / "Invalid Date": bad input degrades to a sensible fallback.
const num = n => {
    const v = Number(n)
    return Number.isFinite(v) ? v : 0
}
const toDate = d => {
    if (!d) return null
    const v = new Date(d)
    return Number.isNaN(v.getTime()) ? null : v
}

export const money = n => `$${num(n).toLocaleString()}`

export const isFree = c => num(c?.entryFee) <= 0

export const isEnded = c => {
    if (c?.contestResult === 'Declared Winner') return true
    const d = toDate(c?.deadline)
    return d ? d < new Date() : false
}

export const formatDate = (d, opts = { year: 'numeric', month: 'short', day: 'numeric' }) => {
    const v = toDate(d)
    return v ? v.toLocaleDateString(undefined, opts) : ''
}

// "3d 4h", "5h 12m", "Ended"; empty string when there is no usable deadline.
export const timeLeft = deadline => {
    const d = toDate(deadline)
    if (!d) return ''
    const ms = d - Date.now()
    if (ms <= 0) return 'Ended'
    const m = Math.floor(ms / 60000), h = Math.floor(m / 60), days = Math.floor(h / 24)
    if (days > 0) return `${days}d ${h % 24}h`
    if (h > 0) return `${h}h ${m % 60}m`
    return `${m}m`
}
