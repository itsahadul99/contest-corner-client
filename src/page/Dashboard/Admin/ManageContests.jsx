import { useState } from "react";
import { Link } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useContests from "../../../hooks/useContests";
import { queryKeys } from "../../../utils/queryKeys";
import { PHASES, phaseOf, money, formatDate } from "../../../utils/contest";
import { cancelContest } from "../../../utils/cancelContest";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import DashHeader from "../../../components/shared/DashHeader";
import StatusTag from "../../../components/shared/StatusTag";

const TABS = [
    { key: "all", label: "All" },
    { key: "review", label: "To review" },
    { key: "live", label: "Live" },
    { key: "closed", label: "Closed" },
    { key: "completed", label: "Completed" },
    { key: "rejected", label: "Rejected" },
    { key: "cancelled", label: "Cancelled" },
];

const ManageContests = () => {
    const [all, isLoading, refetch, isError] = useContests();
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const [tab, setTab] = useState("review");
    const [search, setSearch] = useState("");

    // Drafts belong to their creator until they are submitted for review.
    const contests = all.filter((c) => phaseOf(c) !== "draft");

    const syncPublicLists = () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.contests.root });
        queryClient.invalidateQueries({ queryKey: queryKeys.popularContests() });
        queryClient.invalidateQueries({ queryKey: queryKeys.latestWinner() });
        queryClient.invalidateQueries({ queryKey: ["stats"] });
    };

    const update = async (id, body, okMessage) => {
        try {
            await axiosSecure.patch(`/contests/update/${id}`, body);
            refetch();
            syncPublicLists();
            toast.success(okMessage);
        } catch (err) {
            toast.error(err?.response?.data?.message || "Could not update the contest");
        }
    };

    const handleApprove = (c) => update(c._id, { status: "Accepted" }, "Contest approved and live");

    // Rejecting needs a reason the creator can act on.
    const handleReject = async (c) => {
        const { value, isConfirmed } = await Swal.fire({
            title: "Reject this contest?",
            text: `Tell ${c.creatorName || "the creator"} what to fix. They can edit and resubmit.`,
            input: "textarea",
            inputPlaceholder: "e.g. The task description is too vague to judge entries fairly.",
            inputAttributes: { maxlength: 500, "aria-label": "Reason for rejection" },
            showCancelButton: true,
            confirmButtonText: "Reject",
            confirmButtonColor: "var(--accent-red)",
            cancelButtonColor: "var(--ink)",
            inputValidator: (v) => (!v || v.trim().length < 10 ? "Please write at least 10 characters." : undefined),
        });
        if (isConfirmed) update(c._id, { status: "Rejected", rejectionReason: value.trim() }, "Contest rejected");
    };

    const handleDelete = (c) => {
        Swal.fire({
            title: "Delete this contest?",
            text: "This permanently removes the contest and cannot be undone.",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "var(--accent-red)",
            cancelButtonColor: "var(--ink)",
            confirmButtonText: "Yes, delete it",
        }).then(async (result) => {
            if (!result.isConfirmed) return;
            try {
                const { data } = await axiosSecure.delete(`/contests/delete/${c._id}`);
                if (data.deletedCount) {
                    refetch();
                    syncPublicLists();
                    toast.success("Contest deleted");
                }
            } catch (err) {
                toast.error(err?.response?.data?.message || "Could not delete the contest");
            }
        });
    };

    const countOf = (k) => (k === "all" ? contests.length : contests.filter((c) => phaseOf(c) === k).length);
    const q = search.trim().toLowerCase();
    const visible = contests.filter((c) =>
        (tab === "all" || phaseOf(c) === tab) &&
        (!q || `${c?.contestName || ""} ${c?.creatorEmail || ""}`.toLowerCase().includes(q))
    );
    const toReview = countOf("review");

    return (
        <div>
            <DashboardHelmet title="Manage Contests" />
            <DashHeader
                eyebrow="Admin"
                title="Manage contests"
                subtitle="Approve good contests, reject unclear ones with a reason, and keep an eye on what is live."
                aside={isLoading ? "…" : toReview > 0 ? `${toReview} to review` : "Queue clear"}
            />

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : contests.length === 0 ? (
                <p className="border-[1.5px] border-dashed border-base-content p-10 font-medium text-base-content/80">
                    No contests yet. Creators&rsquo; submissions will appear here for review.
                </p>
            ) : (
                <>
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                        <div role="group" aria-label="Filter by phase" className="flex flex-wrap gap-2">
                            {TABS.map((t) => (
                                <button
                                    key={t.key}
                                    type="button"
                                    aria-pressed={tab === t.key}
                                    onClick={() => setTab(t.key)}
                                    className={`label-mono border-[1.5px] border-base-content px-3 py-2 ${tab === t.key ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}
                                >
                                    {t.label} <span className={tab === t.key ? "text-primary" : "text-base-content/75"}>{countOf(t.key)}</span>
                                </button>
                            ))}
                        </div>
                        <div className="w-full sm:max-w-xs">
                            <label htmlFor="contest-search" className="label-mono mb-1.5 block text-base-content/80">Search</label>
                            <input
                                id="contest-search" type="search" value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Title or creator email" className="input w-full"
                            />
                        </div>
                    </div>

                    {visible.length === 0 ? (
                        <p className="border-[1.5px] border-dashed border-base-content p-10 font-medium text-base-content/80">
                            {tab === "review" && !q ? "Nothing waiting for review." : "Nothing matches."}{" "}
                            <button type="button" className="text-primary underline" onClick={() => { setTab("all"); setSearch(""); }}>Show all</button>
                        </p>
                    ) : (
                        <div className="overflow-x-auto border-[1.5px] border-base-content">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Contest</th>
                                        <th>Creator</th>
                                        <th>Phase</th>
                                        <th className="text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visible.map((c) => {
                                        const phase = phaseOf(c);
                                        const hasEntries = (c.participation || 0) > 0;
                                        return (
                                            <tr key={c._id} className="align-top hover:bg-base-200/60">
                                                <td className="max-w-xs">
                                                    <p className="font-semibold">{c.contestName || "Untitled"}</p>
                                                    <p className="label-mono mt-1 text-base-content/75">
                                                        {money(c.prize)} prize · {c.entryFee > 0 ? money(c.entryFee) : "free"} · {c.participation || 0} entries · ends {formatDate(c.deadline) || "—"}
                                                    </p>
                                                    {phase === "cancelled" && c.cancelReason && (
                                                        <p className="mt-1 text-sm text-base-content/80">Cancelled: {c.cancelReason}</p>
                                                    )}
                                                    {phase === "rejected" && c.rejectionReason && (
                                                        <p className="mt-1 text-sm text-error">Reason: {c.rejectionReason}</p>
                                                    )}
                                                </td>
                                                <td className="text-base-content/80">{c.creatorEmail}</td>
                                                <td><StatusTag tone={PHASES[phase]?.tone}>{PHASES[phase]?.label}</StatusTag></td>
                                                <td>
                                                    <div className="flex flex-wrap items-center justify-end gap-2">
                                                        {(phase === "review" || phase === "rejected") && (
                                                            <button onClick={() => handleApprove(c)} aria-label={`Approve ${c.contestName}`} className="btn btn-primary btn-xs">Approve</button>
                                                        )}
                                                        {(phase === "review" || (phase === "live" && !hasEntries)) && (
                                                            <button onClick={() => handleReject(c)} aria-label={`Reject ${c.contestName}`} className="btn btn-outline btn-xs">Reject</button>
                                                        )}
                                                        {(phase === "review" || phase === "rejected" || phase === "live") && (
                                                            <Link to={`/dashboard/editContest/${c._id}`} aria-label={`Edit ${c.contestName}`} className="btn btn-outline btn-xs">Edit</Link>
                                                        )}
                                                        {(phase === "live" || phase === "closed") && hasEntries && (
                                                            <button onClick={() => cancelContest(axiosSecure, c, () => { refetch(); syncPublicLists(); })} className="btn btn-outline btn-xs">Cancel & refund</button>
                                                        )}
                                                        <button
                                                            onClick={() => handleDelete(c)}
                                                            disabled={hasEntries}
                                                            title={hasEntries ? "Contests with entries cannot be deleted" : undefined}
                                                            aria-label={`Delete ${c.contestName}`}
                                                            className="btn btn-outline btn-xs border-error text-error hover:!border-error hover:!bg-error hover:!text-error-content disabled:opacity-40"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ManageContests;
