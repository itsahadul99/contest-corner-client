import { useQuery } from "@tanstack/react-query";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { queryKeys } from "../../../utils/queryKeys";
import { useState } from "react";
import TaskSubmitModal from "../../../components/TaskSubmitModal";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import DashHeader from "../../../components/shared/DashHeader";
import StatusTag from "../../../components/shared/StatusTag";
import { Link } from "react-router-dom";
import { money } from "../../../utils/contest";

const MyParticipantContest = () => {
    const { user } = useAuth();
    const axiosSecure = useAxiosSecure();
    const [isOpen, setIsOpen] = useState(false);
    const [selectedContest, setSelectedContest] = useState(null);

    const { data = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.payments(user?.email),
        queryFn: async () => {
            const { data } = await axiosSecure.get(`/payments/${user?.email}`);
            return data;
        },
    });

    const openModal = (contest) => {
        setIsOpen(true);
        setSelectedContest(contest);
    };

    // Resolve the outcome from the contest's live state (the server enriches
    // each payment with its contest). Works even for entries from before the
    // winner-declaration flow changed.
    const outcome = (entry) => {
        const contest = entry?.contest;
        if (entry?.status === "Refunded") return { label: "Refunded", tone: "muted" };
        if (!contest) return { label: "Contest removed", tone: "muted" };
        if (contest.status === "Cancelled") return { label: "Cancelled", tone: "muted" };
        if (contest.contestResult === "Declared Winner") {
            return contest.winnerEmail === user?.email
                ? { label: "You won", tone: "solid" }
                : { label: "Not selected", tone: "error" };
        }
        if (entry?.submission?.shortlisted) return { label: "Shortlisted", tone: "solid" };
        if (entry?.submission) return { label: "Submitted", tone: "success" };
        return { label: "Awaiting result", tone: "warn" };
    };

    const canSubmit = (entry) => {
        const contest = entry?.contest;
        const open = !contest?.deadline || new Date(contest.deadline) > new Date();
        return !!contest && entry?.status !== "Refunded" && contest.status === "Accepted" && contest.contestResult !== "Declared Winner" && open;
    };

    return (
        <div>
            <DashboardHelmet title="My Participant Contest" />
            <DashHeader
                eyebrow="Contestant"
                title="Participated contests"
                subtitle="Every contest you've joined. Submit tasks and track your results."
                aside={`${isLoading ? "…" : data.length} entries`}
            />

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : data.length === 0 ? (
                <div className="border-[1.5px] border-dashed border-base-content/50 p-10">
                    <p className="font-display text-2xl font-semibold">You haven&rsquo;t joined a contest yet.</p>
                    <p className="mt-2 text-base-content/80">Find one that suits you and enter your first.</p>
                    <Link to="/allContest" className="btn btn-primary mt-5">Browse contests</Link>
                </div>
            ) : (
                <>
                    {/* Table on tablet and up */}
                    <div className="hidden overflow-x-auto border-[1.5px] border-base-content md:block">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Title</th>
                                    <th>Transaction</th>
                                    <th>Prize</th>
                                    <th>Result</th>
                                    <th className="text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((entry) => {
                                    const result = outcome(entry);
                                    return (
                                        <tr key={entry?._id} className="hover:bg-base-200/60">
                                            <td className="font-semibold">
                                                {entry?.contestName || "Not found"}
                                                {entry?.submission?.feedback && <span className="mt-1 block border-l-4 border-base-content pl-3 text-sm font-normal"><span className="label-mono block text-base-content/75">Creator feedback</span>{entry.submission.feedback}</span>}
                                            </td>
                                            <td className="label-mono text-base-content/75">{entry?.transactionId}</td>
                                            <td className="font-bold text-primary">{money(entry?.prize)}</td>
                                            <td><StatusTag tone={result.tone}>{result.label}</StatusTag></td>
                                            <td className="text-right">
                                                <button
                                                    disabled={!canSubmit(entry)}
                                                    onClick={() => openModal(entry)}
                                                    className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:opacity-40"
                                                    title={canSubmit(entry) ? (entry.submission ? "Edit your submission" : "Submit your task") : "Submissions closed"}
                                                >
                                                    {entry.submission ? "Edit submission" : "Submit task"}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Stacked rows on mobile */}
                    <ul className="border-t-[1.5px] border-base-content md:hidden">
                        {data.map((entry) => {
                            const result = outcome(entry);
                            return (
                                <li key={entry?._id} className="space-y-3 border-b border-base-content/40 py-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <h2 className="text-xl font-semibold">{entry?.contestName || "Not found"}</h2>
                                        <StatusTag tone={result.tone}>{result.label}</StatusTag>
                                    </div>
                                    {entry?.submission?.feedback && <p className="border-l-4 border-base-content pl-3 text-sm"><span className="label-mono block text-base-content/75">Creator feedback</span>{entry.submission.feedback}</p>}
                                    <p className="label-mono break-all text-base-content/75">
                                        Prize <span className="text-primary">{money(entry?.prize)}</span> / {entry?.transactionId}
                                    </p>
                                    <button
                                        disabled={!canSubmit(entry)}
                                        onClick={() => openModal(entry)}
                                        className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        {canSubmit(entry) ? (entry.submission ? "Edit submission" : "Submit task") : "Submissions closed"}
                                    </button>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
            {isOpen && <TaskSubmitModal isOpen={isOpen} setModalOpen={setIsOpen} contest={selectedContest} />}
        </div>
    );
};

export default MyParticipantContest;
