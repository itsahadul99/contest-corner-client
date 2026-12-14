import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useContests from "../../../hooks/useContests";
import CommentModal from "../../../components/CommentModal";
import { queryKeys } from "../../../utils/queryKeys";
import { useState } from "react";
import { Link } from "react-router-dom";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import DashHeader from "../../../components/shared/DashHeader";
import StatusTag from "../../../components/shared/StatusTag";

const STATUS_TONE = { Accepted: "solid", Pending: "warn", Rejected: "error" };
const TABS = ["All", "Pending", "Accepted", "Rejected"];

const ManageContests = () => {
    const [contests, isLoading, refetch, isError] = useContests();
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [commentId, setCommentId] = useState();
    const [tab, setTab] = useState("All");
    const [search, setSearch] = useState("");

    // Approving/deleting a contest changes what the public accepted grids show
    // and what the "top contests" picks are, so refresh those caches too.
    const syncPublicLists = () => {
        queryClient.invalidateQueries({ queryKey: queryKeys.contests.root });
        queryClient.invalidateQueries({ queryKey: queryKeys.popularContests() });
        queryClient.invalidateQueries({ queryKey: queryKeys.latestWinner() });
    };

    const handleConfirm = async (id) => {
        try {
            const { data } = await axiosSecure.patch(`/contests/update/${id}`, { status: "Accepted" });
            if (data.modifiedCount > 0) {
                refetch();
                syncPublicLists();
                toast.success("Approved this contest successfully");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Could not approve the contest");
        }
    };

    const handleDelete = (id) => {
        Swal.fire({
            title: "Are you sure?",
            text: "This permanently removes the contest and cannot be undone.",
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
                    syncPublicLists();
                    Swal.fire({ title: "Deleted!", text: "The contest has been deleted.", icon: "success" });
                }
            } catch (err) {
                toast.error(err?.response?.data?.message || "Could not delete the contest");
            }
        });
    };

    const countOf = (t) => (t === "All" ? contests.length : contests.filter((c) => c?.status === t).length);
    const q = search.trim().toLowerCase();
    const visible = contests.filter((c) =>
        (tab === "All" || c?.status === tab) &&
        (!q || `${c?.contestName || ""} ${c?.creatorEmail || ""}`.toLowerCase().includes(q))
    );

    return (
        <div>
            <DashboardHelmet title="Manage Contests" />
            <DashHeader
                eyebrow="Admin"
                title="Manage contests"
                subtitle="Review submissions: approve the good ones, add notes, or remove spam."
                aside={`${isLoading ? "…" : contests.length} contests`}
            />

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : contests.length === 0 ? (
                <p className="border-[1.5px] border-dashed border-base-content/50 p-10 font-medium text-base-content/80">
                    No contests yet. Creators&rsquo; submissions will appear here for review.
                </p>
            ) : (
                <>
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
                            {TABS.map((t) => (
                                <button
                                    key={t}
                                    type="button"
                                    aria-pressed={tab === t}
                                    onClick={() => setTab(t)}
                                    className={`label-mono border-[1.5px] border-base-content px-3 py-2 ${tab === t ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}
                                >
                                    {t} <span className={tab === t ? "text-primary" : "text-base-content/75"}>{countOf(t)}</span>
                                </button>
                            ))}
                        </div>
                        <div className="w-full sm:max-w-xs">
                            <label htmlFor="contest-search" className="label-mono mb-1.5 block text-base-content/80">Search</label>
                            <input
                                id="contest-search"
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Title or creator email"
                                className="input w-full"
                            />
                        </div>
                    </div>

                    {visible.length === 0 ? (
                        <p className="border-[1.5px] border-dashed border-base-content/50 p-10 font-medium text-base-content/80">
                            Nothing matches.{" "}
                            <button type="button" className="text-primary underline" onClick={() => { setTab("All"); setSearch(""); }}>
                                Clear filters
                            </button>
                        </p>
                    ) : (
                        <div className="overflow-x-auto border-[1.5px] border-base-content">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Title</th>
                                        <th>Creator</th>
                                        <th>Status</th>
                                        <th className="text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visible.map((contest, idx) => (
                                        <tr key={contest?._id} className="hover:bg-base-200/60">
                                            <td className="label-mono text-base-content/75">{idx + 1}</td>
                                            <td className="font-semibold">{contest?.contestName || "Not found"}</td>
                                            <td className="text-base-content/80">{contest?.creatorEmail}</td>
                                            <td><StatusTag tone={STATUS_TONE[contest?.status] || "muted"}>{contest?.status}</StatusTag></td>
                                            <td>
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        disabled={contest?.status === "Accepted"}
                                                        onClick={() => handleConfirm(contest._id)}
                                                        aria-label={`Approve ${contest?.contestName || "contest"}`}
                                                        className="btn btn-primary btn-xs disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        disabled={!!contest?.comment}
                                                        onClick={() => {
                                                            setCommentId(contest?._id);
                                                            setIsOpen(true);
                                                        }}
                                                        title={contest?.comment ? "A note was already added" : "Add a note"}
                                                        aria-label={`Add note to ${contest?.contestName || "contest"}`}
                                                        className="btn btn-outline btn-xs disabled:cursor-not-allowed disabled:opacity-40"
                                                    >
                                                        Note
                                                    </button>
                                                    <Link
                                                        to={`/dashboard/editContest/${contest._id}`}
                                                        aria-label={`Edit ${contest?.contestName || "contest"}`}
                                                        className="btn btn-outline btn-xs"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(contest._id)}
                                                        aria-label={`Delete ${contest?.contestName || "contest"}`}
                                                        className="btn btn-outline btn-xs border-error text-error hover:!border-error hover:!bg-error hover:!text-error-content"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
            <CommentModal setModalOpen={setIsOpen} isOpen={isOpen} id={commentId} />
        </div>
    );
};

export default ManageContests;
