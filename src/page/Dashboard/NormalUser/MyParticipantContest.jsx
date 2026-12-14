import { useQuery } from "@tanstack/react-query";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { queryKeys } from "../../../utils/queryKeys";
import { useState } from "react";
import TaskSubmitModal from "../../../components/TaskSubmitModal";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";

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
        if (!contest) return { label: "Contest removed", tone: "text-base-content/50" };
        if (contest.contestResult === "Declared Winner") {
            const won = contest.winnerEmail === user?.email;
            return won
                ? { label: "You Win 🏆", tone: "font-bold text-success" }
                : { label: "Loss", tone: "font-bold text-error" };
        }
        return { label: "Not declared yet", tone: "font-bold text-warning" };
    };

    const canSubmit = (entry) => {
        const contest = entry?.contest;
        return !!contest && contest.status === "Accepted" && contest.contestResult !== "Declared Winner";
    };

    return (
        <div className="py-6">
            <DashboardHelmet title="My Participant Contest" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Participated Contests</h1>
                    <p className="text-sm text-base-content/60">Every contest you&rsquo;ve joined — submit tasks and track your results.</p>
                </div>
                <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary">
                    Total: {isLoading ? "…" : data.length}
                </span>
            </div>

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : data.length === 0 ? (
                <p className="py-14 text-center font-medium text-base-content/60">
                    You have not joined any contest yet — head to <span className="text-primary">All Contests</span> to enter your first one!
                </p>
            ) : (
                <div className="overflow-hidden rounded-card bg-base-100 ring-1 ring-base-300 shadow-soft">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-base-200 text-left text-xs uppercase tracking-wide text-base-content/60">
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Title</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Transaction ID</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Prize</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Status</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Result</th>
                                    <th className="px-5 py-3.5 text-right font-semibold md:px-6">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((entry) => {
                                    const result = outcome(entry);
                                    return (
                                        <tr key={entry?._id} className="border-t border-base-300 transition-colors hover:bg-base-200/60">
                                            <td className="px-5 py-3 font-semibold md:px-6">{entry?.contestName || "Not found"}</td>
                                            <td className="px-5 py-3 font-mono text-xs text-base-content/60 md:px-6">{entry?.transactionId}</td>
                                            <td className="px-5 py-3 font-bold text-primary md:px-6">{entry?.prize}</td>
                                            <td className="px-5 py-3 text-base-content/70 md:px-6">{entry?.status}</td>
                                            <td className={`px-5 py-3 md:px-6 ${result.tone}`}>{result.label}</td>
                                            <td className="px-5 py-3 text-right md:px-6">
                                                <button
                                                    disabled={!canSubmit(entry)}
                                                    onClick={() => openModal(entry)}
                                                    className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:bg-base-300 disabled:text-base-content/40"
                                                    title={canSubmit(entry) ? "Submit your task" : "Submissions closed"}
                                                >
                                                    Submit Task
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
            {isOpen && <TaskSubmitModal isOpen={isOpen} setModalOpen={setIsOpen} contest={selectedContest} />}
        </div>
    );
};

export default MyParticipantContest;
