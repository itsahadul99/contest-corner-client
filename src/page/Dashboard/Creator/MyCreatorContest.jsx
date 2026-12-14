import { useQuery } from "@tanstack/react-query";
import useAuth from "../../../hooks/useAuth";
import { Link } from "react-router-dom";
import { useState } from "react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import DashHeader from "../../../components/shared/DashHeader";
import StatusTag from "../../../components/shared/StatusTag";
import { queryKeys } from "../../../utils/queryKeys";
import { PHASES, phaseOf, formatDate, money } from "../../../utils/contest";
import { cancelContest } from "../../../utils/cancelContest";

const TABS = [
    { key: "all", label: "All" },
    { key: "draft", label: "Drafts" },
    { key: "review", label: "In review" },
    { key: "live", label: "Live" },
    { key: "closed", label: "Closed" },
    { key: "completed", label: "Completed" },
    { key: "rejected", label: "Rejected" },
    { key: "cancelled", label: "Cancelled" },
];

const MyCreatorContest = () => {
    const axiosSecure = useAxiosSecure();
    const { user } = useAuth();
    const [tab, setTab] = useState("all");
    const { data: myContests = [], isLoading, isError, refetch } = useQuery({
        queryKey: queryKeys.myCreated(user?.email),
        enabled: !!user?.email,
        queryFn: async () => {
            const { data } = await axiosSecure.get(`/myContest/${user?.email}`);
            return data;
        },
    });

    const handleDelete = (id) => {
        Swal.fire({
            title: "Are you sure?",
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "var(--accent-red)",
            cancelButtonColor: "var(--ink)",
            confirmButtonText: "Yes, delete it!",
        }).then(async (result) => {
            if (!result.isConfirmed) return;
            try {
                const { data } = await axiosSecure.delete(`/contests/delete/${id}`);
                if (data.deletedCount) {
                    refetch();
                    Swal.fire({ title: "Deleted!", text: "Your contest has been deleted.", icon: "success" });
                }
            } catch (err) {
                toast.error(err?.response?.data?.message || "Could not delete the contest");
            }
        });
    };

    const submitForReview = async (c) => {
        try {
            await axiosSecure.patch(`/contests/update/${c._id}`, { submitForReview: true });
            toast.success("Sent for review");
            refetch();
        } catch (err) {
            toast.error(err?.response?.data?.message || "Could not submit the contest");
        }
    };

    const countOf = (k) => (k === "all" ? myContests.length : myContests.filter((c) => phaseOf(c) === k).length);
    const visible = myContests.filter((c) => tab === "all" || phaseOf(c) === tab);

    return (
        <div>
            <DashboardHelmet title="My Contests" />
            <DashHeader
                eyebrow="Creator"
                title="My contests"
                subtitle="Manage the contests you've created and check their submissions."
                aside={`${isLoading ? "…" : myContests.length} total`}
            />

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : myContests.length === 0 ? (
                <div className="border-[1.5px] border-dashed border-base-content/50 p-10">
                    <p className="font-display text-2xl font-semibold">You have not created a contest yet.</p>
                    <p className="mt-2 text-base-content/80">Save a draft while you work, then send it for review. It goes live once an admin approves it.</p>
                    <Link to="/dashboard/addContest" className="btn btn-primary mt-5">Add your first contest</Link>
                </div>
            ) : (
                <>
                    <div role="group" aria-label="Filter by status" className="mb-5 flex flex-wrap gap-2">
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

                    {visible.length === 0 ? (
                        <p className="border-[1.5px] border-dashed border-base-content/50 p-10 font-medium text-base-content/80">
                            Nothing here yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto border-[1.5px] border-base-content">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Contest</th>
                                        <th>Phase</th>
                                        <th>Entries</th>
                                        <th className="text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visible.map((contest) => {
                                        const phase = phaseOf(contest);
                                        const hasEntries = (contest?.participation || 0) > 0;
                                        return (
                                            <tr key={contest?._id} className="align-top hover:bg-base-200/60">
                                                <td className="max-w-xs">
                                                    <p className="font-semibold">{contest?.contestName || "Untitled"}</p>
                                                    <p className="label-mono mt-1 text-base-content/75">
                                                        {money(contest?.prize)} prize · ends {formatDate(contest?.deadline) || "not set"}
                                                    </p>
                                                    <p className="mt-1 text-sm text-base-content/80">{PHASES[phase]?.hint}</p>
                                                    {phase === "cancelled" && contest?.cancelReason && (
                                                        <p className="mt-1 text-sm text-base-content/80">Reason: {contest.cancelReason}</p>
                                                    )}
                                                    {phase === "rejected" && contest?.rejectionReason && (
                                                        <p className="mt-1 border-l-4 border-error pl-3 text-sm">
                                                            <span className="label-mono text-error">Admin feedback</span><br />{contest.rejectionReason}
                                                        </p>
                                                    )}
                                                </td>
                                                <td><StatusTag tone={PHASES[phase]?.tone}>{PHASES[phase]?.label}</StatusTag></td>
                                                <td>
                                                    {hasEntries ? (
                                                        <Link to="/dashboard/contestSubmitted" className="label-mono text-primary underline underline-offset-4 hover:text-base-content">
                                                            {contest.participation} · View
                                                        </Link>
                                                    ) : <span className="label-mono text-base-content/70">0</span>}
                                                </td>
                                                <td>
                                                    <div className="flex flex-wrap items-center justify-end gap-2">
                                                        {phase === "draft" && (
                                                            <button onClick={() => submitForReview(contest)} className="btn btn-primary btn-xs">Submit for review</button>
                                                        )}
                                                        {phase === "closed" && (
                                                            <Link to="/dashboard/contestSubmitted" className="btn btn-primary btn-xs">Pick winner</Link>
                                                        )}
                                                        {phase !== "closed" && phase !== "completed" && (
                                                            <Link
                                                                to={`/dashboard/editContest/${contest?._id}`}
                                                                aria-label={`Edit ${contest?.contestName || "contest"}`}
                                                                className={`btn btn-xs ${phase === "rejected" ? "btn-primary" : "btn-outline"}`}
                                                            >
                                                                {phase === "rejected" ? "Edit & resubmit" : "Edit"}
                                                            </Link>
                                                        )}
                                                        {(phase === "live" || phase === "closed") && hasEntries && (
                                                            <button onClick={() => cancelContest(axiosSecure, contest, refetch)} className="btn btn-outline btn-xs">Cancel & refund</button>
                                                        )}
                                                        <button
                                                            disabled={hasEntries}
                                                            onClick={() => handleDelete(contest._id)}
                                                            title={hasEntries ? "Contests with entries cannot be deleted" : "Delete contest"}
                                                            aria-label={`Delete ${contest?.contestName || "contest"}`}
                                                            className="btn btn-outline btn-xs border-error text-error hover:!border-error hover:!bg-error hover:!text-error-content disabled:cursor-not-allowed disabled:opacity-40"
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

export default MyCreatorContest;
