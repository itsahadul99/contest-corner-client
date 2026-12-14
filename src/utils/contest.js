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

// ---------------------------------------------------------------------------
// Lifecycle. Mirrors the server's phaseOf(): draft -> review -> live ->
// closed -> completed (rejected contests go back to review when edited).
// ---------------------------------------------------------------------------
export const PHASES = {
    draft: { label: 'Draft', tone: 'muted', hint: 'Only you can see this. Submit it when it is ready.' },
    review: { label: 'In review', tone: 'warn', hint: 'Waiting for an admin to approve it.' },
    rejected: { label: 'Rejected', tone: 'error', hint: 'Edit the contest to resubmit it for review.' },
    live: { label: 'Live', tone: 'solid', hint: 'Open for entries.' },
    closed: { label: 'Closed', tone: 'outline', hint: 'Deadline passed. Pick a winner.' },
    completed: { label: 'Completed', tone: 'success', hint: 'Winner declared.' },
    cancelled: { label: 'Cancelled', tone: 'muted', hint: 'Cancelled. Every entry fee was refunded.' },
}

export const phaseOf = c => {
    if (!c) return 'live'
    if (c.phase && PHASES[c.phase]) return c.phase
    if (c.status === 'Draft') return 'draft'
    if (c.status === 'Pending') return 'review'
    if (c.status === 'Rejected') return 'rejected'
    if (c.status === 'Cancelled') return 'cancelled'
    if (c.contestResult === 'Declared Winner') return 'completed'
    const d = toDate(c.deadline)
    return d && d < new Date() ? 'closed' : 'live'
}

// "just now", "5m ago", "3h ago", "2d ago", else a short date.
export const timeAgo = d => {
    const v = toDate(d)
    if (!v) return ''
    const s = Math.floor((Date.now() - v.getTime()) / 1000)
    if (s < 45) return 'just now'
    if (s < 3600) return `${Math.floor(s / 60)}m ago`
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`
    if (s < 7 * 86400) return `${Math.floor(s / 86400)}d ago`
    return v.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
