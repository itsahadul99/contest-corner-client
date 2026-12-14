import { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardHelmet from "../../components/DashboardHelmet";
import DashHeader from "../../components/shared/DashHeader";
import Spinner from "../../components/shared/Spinner";
import { NotificationRow } from "../../components/NotificationBell";
import useNotifications from "../../hooks/useNotifications";

const Notifications = () => {
    const navigate = useNavigate();
    const [tab, setTab] = useState("all");
    const { items, unread, isLoading, markRead, markAllRead, remove } = useNotifications({ limit: 100, scope: "all" });
    const visible = tab === "unread" ? items.filter(n => !n.read) : items;

    const open = n => {
        if (!n.read) markRead.mutate(n._id);
        if (n.link) navigate(n.link);
    };

    return (
        <div>
            <DashboardHelmet title="Notifications" />
            <DashHeader
                eyebrow="Account" title="Notifications"
                subtitle="Approvals, entries, results and reminders. Kept for 90 days."
                aside={unread ? `${unread} unread` : "All read"}
            />
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div role="group" aria-label="Filter notifications" className="flex gap-2">
                    {[["all", "All"], ["unread", "Unread"]].map(([k, label]) => (
                        <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} className={`label-mono border-[1.5px] border-base-content px-3 py-2 ${tab === k ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}>
                            {label} <span className={tab === k ? "text-primary" : "text-base-content/75"}>{k === "all" ? items.length : unread}</span>
                        </button>
                    ))}
                </div>
                <button onClick={() => markAllRead.mutate()} disabled={!unread} className="btn btn-outline btn-sm disabled:opacity-40">Mark all read</button>
            </div>

            {isLoading ? <Spinner fullScreen={false} /> : visible.length === 0 ? (
                <p className="border-[1.5px] border-dashed border-base-content p-10 text-base-content/80">{tab === "unread" ? "Nothing unread." : "No notifications yet. They show up here as things happen."}</p>
            ) : (
                <ul className="border-[1.5px] border-base-content border-b-0">
                    {visible.map(n => (
                        <li key={n._id} className="group relative">
                            <NotificationRow n={n} onOpen={open} />
                            <button onClick={() => remove.mutate(n._id)} aria-label="Dismiss notification" className="label-mono absolute bottom-2 right-3 text-base-content/60 opacity-0 hover:text-error focus:opacity-100 group-hover:opacity-100">Dismiss</button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default Notifications;
