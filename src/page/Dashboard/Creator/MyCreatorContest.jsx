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

const STATUS_TONE = { Accepted: "solid", Pending: "warn", Rejected: "error" };
const TABS = ["All", "Pending", "Accepted", "Rejected"];

const MyCreatorContest = () => {
    const axiosSecure = useAxiosSecure();
    const { user } = useAuth();
    const [tab, setTab] = useState("All");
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

    const countOf = (t) => (t === "All" ? myContests.length : myContests.filter((c) => c?.status === t).length);
    const visible = myContests.filter((c) => tab === "All" || c?.status === tab);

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
                    <p className="mt-2 text-base-content/70">New contests go live once an admin approves them.</p>
                    <Link to="/dashboard/addContest" className="btn btn-primary mt-5">Add your first contest</Link>
                </div>
            ) : (
                <>
                    <div role="group" aria-label="Filter by status" className="mb-5 flex flex-wrap gap-2">
                        {TABS.map((t) => (
                            <button
                                key={t}
                                type="button"
                                aria-pressed={tab === t}
                                onClick={() => setTab(t)}
                                className={`label-mono border-[1.5px] border-base-content px-3 py-2 ${tab === t ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}
                            >
                                {t} <span className={tab === t ? "text-primary" : "text-base-content/60"}>{countOf(t)}</span>
                            </button>
                        ))}
                    </div>

                    {visible.length === 0 ? (
                        <p className="border-[1.5px] border-dashed border-base-content/50 p-10 font-medium text-base-content/70">
                            No {tab.toLowerCase()} contests.
                        </p>
                    ) : (
                        <div className="overflow-x-auto border-[1.5px] border-base-content">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>Title</th>
                                        <th>Status</th>
                                        <th>Submissions</th>
                                        <th className="text-right">Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visible.map((contest) => (
                                        <tr key={contest?._id} className="hover:bg-base-200/60">
                                            <td className="font-semibold">{contest?.contestName || "Not found"}</td>
                                            <td><StatusTag tone={STATUS_TONE[contest?.status] || "muted"}>{contest?.status}</StatusTag></td>
                                            <td>
                                                <Link to="/dashboard/contestSubmitted" className="label-mono text-primary underline underline-offset-4 hover:text-base-content">
                                                    View
                                                </Link>
                                            </td>
                                            <td>
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link
                                                        to={`/dashboard/editContest/${contest?._id}`}
                                                        aria-label={`Edit ${contest?.contestName || "contest"}`}
                                                        className="btn btn-outline btn-xs"
                                                    >
                                                        Edit
                                                    </Link>
                                                    <button
                                                        disabled={contest?.status === "Accepted"}
                                                        onClick={() => handleDelete(contest._id)}
                                                        title={contest?.status === "Accepted" ? "Live contests cannot be deleted" : "Delete contest"}
                                                        aria-label={`Delete ${contest?.contestName || "contest"}`}
                                                        className="btn btn-outline btn-xs border-error text-error hover:!border-error hover:!bg-error hover:!text-error-content disabled:cursor-not-allowed disabled:opacity-40"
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
        </div>
    );
};

export default MyCreatorContest;
