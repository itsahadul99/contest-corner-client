import { MdDeleteForever } from "react-icons/md";
import { IoMdCheckmark } from "react-icons/io";
import { CiEdit } from "react-icons/ci";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useContests from "../../../hooks/useContests";
import CommentModal from "../../../components/CommentModal";
import { queryKeys } from "../../../utils/queryKeys";
import { useState } from "react";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";

const STATUS_BADGE = {
    Accepted: "bg-success/10 text-success",
    Pending: "bg-warning/10 text-warning",
    Rejected: "bg-error/10 text-error",
};

const ManageContests = () => {
    const [contests, isLoading, refetch, isError] = useContests();
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const [isOpen, setIsOpen] = useState(false);
    const [commentId, setCommentId] = useState();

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
            text: "You won't be able to revert this!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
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

    return (
        <div className="py-6">
            <DashboardHelmet title="Manage Contests" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Manage Contests</h1>
                    <p className="text-sm text-base-content/60">Review submissions — approve the good ones, add notes, or remove spam.</p>
                </div>
                <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary">
                    Total contests: {isLoading ? "…" : contests.length}
                </span>
            </div>

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : contests.length === 0 ? (
                <p className="py-14 text-center font-medium text-base-content/60">
                    No contests yet. Creators&rsquo; submissions will appear here for review.
                </p>
            ) : (
                <div className="overflow-hidden rounded-card bg-base-100 ring-1 ring-base-300 shadow-soft">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-base-200 text-left text-xs uppercase tracking-wide text-base-content/60">
                                    <th className="px-5 py-3.5 font-semibold md:px-6">#</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Title</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Creator Email</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Status</th>
                                    <th className="px-5 py-3.5 text-right font-semibold md:px-6">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {contests.map((contest, idx) => (
                                    <tr key={contest?._id} className="border-t border-base-300 transition-colors hover:bg-base-200/60">
                                        <td className="px-5 py-3 text-base-content/50 md:px-6">{idx + 1}</td>
                                        <td className="px-5 py-3 font-semibold md:px-6">{contest?.contestName || "Not found"}</td>
                                        <td className="px-5 py-3 text-base-content/70 md:px-6">{contest?.creatorEmail}</td>
                                        <td className="px-5 py-3 md:px-6">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[contest?.status] || "bg-base-300 text-base-content/70"}`}>
                                                {contest?.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 md:px-6">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    disabled={contest?.status === "Accepted"}
                                                    onClick={() => handleConfirm(contest._id)}
                                                    title="Approve contest"
                                                    aria-label={`Approve ${contest?.contestName || "contest"}`}
                                                    className="btn btn-success btn-xs disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <IoMdCheckmark size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(contest._id)}
                                                    title="Delete contest"
                                                    aria-label={`Delete ${contest?.contestName || "contest"}`}
                                                    className="btn btn-error btn-xs"
                                                >
                                                    <MdDeleteForever size={18} />
                                                </button>
                                                <button
                                                    disabled={contest?.comment}
                                                    onClick={() => {
                                                        setCommentId(contest?._id);
                                                        setIsOpen(true);
                                                    }}
                                                    title="Add comment"
                                                    aria-label={`Add comment to ${contest?.contestName || "contest"}`}
                                                    className="btn btn-secondary btn-xs disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <CiEdit size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            <CommentModal setModalOpen={setIsOpen} isOpen={isOpen} id={commentId} />
        </div>
    );
};

export default ManageContests;
