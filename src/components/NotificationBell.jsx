/* eslint-disable react/prop-types */
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useNotifications from "../hooks/useNotifications";
import { timeAgo } from "../utils/contest";

// Types that need the person to DO something get the accent colour.
const ACTION = new Set(['review_needed', 'creator_application', 'winner_due', 'closing_soon', 'contest_rejected'])
const TYPE_LABEL = {
    won: 'Win', payout_paid: 'Payout', refund: 'Refund', feedback: 'Feedback', shortlisted: 'Shortlist',
    closing_soon: 'Deadline', winner_due: 'Action', review_needed: 'Review', creator_application: 'Admin',
    contest_rejected: 'Rejected', contest_approved: 'Live', new_entry: 'Entry', new_submission: 'Submission',
    winner_declared: 'Result', creator_approved: 'Role', creator_declined: 'Role', contest_cancelled: 'Cancelled',
}

export const NotificationRow = ({ n, onOpen }) => (
    <button
        type="button" onClick={() => onOpen(n)}
        className={`flex w-full gap-3 border-b border-base-content/30 px-4 py-3 text-left hover:bg-base-200 ${n.read ? '' : 'bg-base-200/60'}`}
    >
        <span aria-hidden="true" className={`mt-1.5 h-2 w-2 shrink-0 ${n.read ? 'bg-transparent' : ACTION.has(n.type) ? 'bg-primary' : 'bg-base-content'}`} />
        <span className="min-w-0 flex-1">
            <span className="flex items-baseline justify-between gap-2">
                <span className={`label-mono ${ACTION.has(n.type) ? 'text-primary' : 'text-base-content/75'}`}>{TYPE_LABEL[n.type] || 'Update'}</span>
                <span className="label-mono text-base-content/60">{timeAgo(n.createdAt)}</span>
            </span>
            <span className={`mt-0.5 block text-sm ${n.read ? 'font-medium' : 'font-bold'}`}>{n.title}</span>
            {n.body && <span className="block text-sm text-base-content/75 line-clamp-2">{n.body}</span>}
        </span>
    </button>
)

const NotificationBell = ({ align = 'right' }) => {
    const [open, setOpen] = useState(false)
    const navigate = useNavigate()
    const { items, unread, isLoading, markRead, markAllRead } = useNotifications({ limit: 8 })

    const openItem = n => {
        if (!n.read) markRead.mutate(n._id)
        setOpen(false)
        if (n.link) navigate(n.link)
    }

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)} aria-expanded={open}
                aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
                className="relative grid h-9 w-9 place-items-center border-[1.5px] border-base-content hover:bg-base-200"
            >
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8" /><path d="M10 20a2 2 0 0 0 4 0" /></svg>
                {unread > 0 && (
                    <span className="label-mono absolute -right-2 -top-2 min-w-5 border-[1.5px] border-base-content bg-primary px-1 text-center text-[0.65rem] leading-4 text-primary-content">
                        {unread > 9 ? '9+' : unread}
                    </span>
                )}
            </button>
            {open && (
                <>
                    <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} aria-hidden="true" />
                    <div className={`absolute z-20 mt-2 w-[min(22rem,calc(100vw-2rem))] border-[1.5px] border-base-content bg-base-100 shadow-hard ${align === 'right' ? 'right-0' : 'left-0'}`}>
                        <div className="flex items-center justify-between border-b-[1.5px] border-base-content px-4 py-2.5">
                            <p className="label-mono">Notifications</p>
                            <button onClick={() => markAllRead.mutate()} disabled={!unread} className="label-mono underline underline-offset-4 disabled:no-underline disabled:opacity-40">Mark all read</button>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                            {isLoading ? <p className="p-4 text-sm text-base-content/75">Loading…</p>
                                : items.length === 0 ? <p className="p-6 text-sm text-base-content/80">You&rsquo;re all caught up.</p>
                                : items.map(n => <NotificationRow key={n._id} n={n} onOpen={openItem} />)}
                        </div>
                        <Link to="/dashboard/notifications" onClick={() => setOpen(false)} className="label-mono block px-4 py-2.5 text-center hover:bg-base-content hover:text-base-100">View all</Link>
                    </div>
                </>
            )}
        </div>
    )
}

export default NotificationBell
