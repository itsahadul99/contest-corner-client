// Small helpers shared by cards, details and dashboards.
export const money = n => `$${Number(n || 0).toLocaleString()}`

export const isFree = c => !c?.entryFee || Number(c.entryFee) <= 0

export const isEnded = c =>
    c?.contestResult === 'Declared Winner' || (c?.deadline ? new Date(c.deadline) < new Date() : false)

export const formatDate = (d, opts = { year: 'numeric', month: 'short', day: 'numeric' }) =>
    d ? new Date(d).toLocaleDateString(undefined, opts) : ''

// "3d 4h", "5h 12m", "Ended"
export const timeLeft = deadline => {
    if (!deadline) return ''
    const ms = new Date(deadline) - Date.now()
    if (ms <= 0) return 'Ended'
    const m = Math.floor(ms / 60000), h = Math.floor(m / 60), d = Math.floor(h / 24)
    if (d > 0) return `${d}d ${h % 24}h`
    if (h > 0) return `${h}h ${m % 60}m`
    return `${m}m`
}
