import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { Link } from "react-router-dom";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import DashHeader from "../../../components/shared/DashHeader";
import { money } from "../../../utils/contest";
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
        <div>
            <DashboardHelmet title="Contest Submissions" />
            <DashHeader
                eyebrow="Creator"
                title="Submissions"
                subtitle="Every contest your participants have entered tasks for. Open one to review and declare a winner."
                aside={`${isLoading ? "…" : contests.length} contests`}
            />

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : contests.length === 0 ? (
                <div className="border-[1.5px] border-dashed border-base-content/50 p-10">
                    <p className="font-display text-2xl font-semibold">No submissions yet.</p>
                    <p className="mt-2 text-base-content/70">Winners are declared from here once participants submit their tasks.</p>
                    <Link to="/dashboard/myCreated" className="btn btn-outline mt-5">Go to my contests</Link>
                </div>
            ) : (
                <ul className="border-t-[1.5px] border-base-content">
                    {contests.map((contest) => (
                        <li key={contest._id} className="flex flex-wrap items-center justify-between gap-4 border-b border-base-content/40 py-5">
                            <div className="min-w-0">
                                <h2 className="text-2xl font-semibold">{contest.contestName}</h2>
                                <p className="label-mono mt-2 text-base-content/70">
                                    Prize <span className="text-primary">{money(contest.prize)}</span>
                                    <span className="mx-2">/</span>
                                    {contest._count} submission{contest._count === 1 ? "" : "s"}
                                </p>
                            </div>
                            <Link to={`/dashboard/contestSubmitDetails/${contest?.contestId}`} className="btn btn-primary btn-sm">
                                View submissions
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default ContestSubmitted;
