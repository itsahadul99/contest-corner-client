import { useQuery } from "@tanstack/react-query";
import useAuth from "../../../hooks/useAuth";
import { Link } from "react-router-dom";
import { MdDeleteForever } from "react-icons/md";
import { CiEdit } from "react-icons/ci";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import { queryKeys } from "../../../utils/queryKeys";

const STATUS_BADGE = {
    Accepted: "bg-success/10 text-success",
    Pending: "bg-warning/10 text-warning",
    Rejected: "bg-error/10 text-error",
};

const MyCreatorContest = () => {
    const axiosSecure = useAxiosSecure();
    const { user } = useAuth();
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
            confirmButtonColor: "#3085d6",
            cancelButtonColor: "#d33",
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

    return (
        <div className="py-6">
            <DashboardHelmet title="My Contests" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">My Contests</h1>
                    <p className="text-sm text-base-content/60">Manage the contests you&rsquo;ve created and check their submissions.</p>
                </div>
                <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary">
                    Total: {isLoading ? "…" : myContests.length}
                </span>
            </div>

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : myContests.length === 0 ? (
                <p className="py-14 text-center font-medium text-base-content/60">
                    You have not created any contest yet.
                </p>
            ) : (
                <div className="overflow-hidden rounded-card bg-base-100 ring-1 ring-base-300 shadow-soft">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-base-200 text-left text-xs uppercase tracking-wide text-base-content/60">
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Title</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Status</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Submissions</th>
                                    <th className="px-5 py-3.5 text-right font-semibold md:px-6">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myContests.map((contest) => (
                                    <tr key={contest?._id} className="border-t border-base-300 transition-colors hover:bg-base-200/60">
                                        <td className="px-5 py-3 font-semibold md:px-6">{contest?.contestName || "Not found"}</td>
                                        <td className="px-5 py-3 md:px-6">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${STATUS_BADGE[contest?.status] || "bg-base-300 text-base-content/70"}`}>
                                                {contest?.status}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 md:px-6">
                                            <Link
                                                to="/dashboard/contestSubmitted"
                                                className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary transition-colors hover:bg-secondary/10 hover:text-secondary"
                                            >
                                                View
                                            </Link>
                                        </td>
                                        <td className="px-5 py-3 md:px-6">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    disabled={contest?.status === "Accepted"}
                                                    onClick={() => handleDelete(contest._id)}
                                                    title="Delete contest"
                                                    aria-label={`Delete ${contest?.contestName || "contest"}`}
                                                    className="btn btn-error btn-xs disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    <MdDeleteForever size={18} />
                                                </button>
                                                <Link
                                                    to={`/dashboard/editContest/${contest?._id}`}
                                                    title="Edit contest"
                                                    aria-label={`Edit ${contest?.contestName || "contest"}`}
                                                    className="btn btn-secondary btn-xs"
                                                >
                                                    <CiEdit size={18} />
                                                </Link>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MyCreatorContest;
