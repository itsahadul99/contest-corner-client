import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { Link } from "react-router-dom";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import { queryKeys } from "../../../utils/queryKeys";

const ContestSubmitted = () => {
    const axiosSecure = useAxiosSecure();
    const { data = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.submittedTasks(),
        queryFn: async () => {
            const { data } = await axiosSecure.get("/submittedTask");
            return data;
        },
    });

    // One card per contest, not per submission — dedupe by the real contest id.
    const byContest = new Map();
    for (const submission of data) {
        const id = submission?.contestId || submission?.contestName;
        if (!byContest.has(id)) {
            byContest.set(id, { ...submission, _count: 0 });
        }
        byContest.get(id)._count += 1;
    }
    const contests = [...byContest.values()];

    return (
        <div className="py-6">
            <DashboardHelmet title="Contest Submissions" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Submissions</h1>
                    <p className="text-sm text-base-content/60">Every contest your participants have entered tasks for — open one to review and declare a winner.</p>
                </div>
                <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary">
                    Contests: {isLoading ? "…" : contests.length}
                </span>
            </div>

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : contests.length === 0 ? (
                <p className="py-14 text-center font-medium text-base-content/60">
                    No submissions yet. Winners will be declared from here once participants submit their tasks.
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                    {contests.map((contest) => (
                        <article key={contest._id} className="flex flex-col justify-between rounded-card bg-base-100 p-6 ring-1 ring-base-300 shadow-soft transition-shadow duration-300 hover:shadow-soft-lg">
                            <div>
                                <h2 className="font-display text-base font-bold leading-snug">
                                    <span className="mr-1 text-base-content/50">Contest:</span>
                                    {contest.contestName}
                                </h2>
                                <p className="mt-3 text-sm text-base-content/70">
                                    Prize: <span className="font-bold text-primary">{contest.prize}</span>
                                </p>
                            </div>
                            <div className="mt-5 flex items-center justify-between gap-3 border-t border-base-300 pt-4">
                                <span className="rounded-full bg-base-200 px-3 py-1 text-xs font-semibold text-base-content/60">
                                    {contest._count} submission{contest._count === 1 ? "" : "s"}
                                </span>
                                <Link
                                    to={`/dashboard/contestSubmitDetails/${contest?.contestId}`}
                                    className="btn btn-primary btn-sm"
                                >
                                    View Submission
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ContestSubmitted;
