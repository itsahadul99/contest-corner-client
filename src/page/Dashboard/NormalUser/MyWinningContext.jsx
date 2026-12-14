import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAuth from "../../../hooks/useAuth";
import { Link } from "react-router-dom";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import DashHeader from "../../../components/shared/DashHeader";
import { money, formatDate } from "../../../utils/contest";
import StatusTag from "../../../components/shared/StatusTag";
import { queryKeys } from "../../../utils/queryKeys";

const MyWinningContext = () => {
    const axiosSecure = useAxiosSecure();
    const { user } = useAuth();
    const { data: winningContests = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.winningContests(user?.email),
        enabled: !!user?.email,
        queryFn: async () => {
            const { data } = await axiosSecure.get(`/winningContest?email=${encodeURIComponent(user?.email)}`);
            return data;
        },
    });

    return (
        <div>
            <DashboardHelmet title="My Winning Contest" />
            <DashHeader
                eyebrow="Contestant"
                title="My wins"
                subtitle={winningContests.length > 0 ? "Contests you won." : "Your winning contests will show up here."}
                aside={`${isLoading ? "…" : winningContests.length} wins`}
            />

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : winningContests.length === 0 ? (
                <div className="border-[1.5px] border-dashed border-base-content/50 p-10">
                    <p className="font-display text-2xl font-semibold">
                        No wins yet, {user?.displayName?.split?.(" ")[0] || "champion"}.
                    </p>
                    <p className="mt-2 max-w-xl text-base-content/80">Keep competing. Your first win will be listed here.</p>
                    <Link to="/allContest" className="btn btn-primary mt-5">Browse contests</Link>
                </div>
            ) : (
                <>
                    <ol className="border-t-[1.5px] border-base-content">
                        {winningContests.map((contest, i) => (
                            <li key={contest._id} className="flex flex-wrap items-baseline gap-x-6 gap-y-1 border-b border-base-content/40 py-5">
                                <span className="label-mono text-primary">{String(i + 1).padStart(2, "0")}</span>
                                <h2 className="min-w-0 flex-1 text-2xl font-semibold">{contest?.contestName}</h2>
                                <p className="label-mono text-base-content/80">
                                    Prize <span className="text-primary">{money(contest?.prize)}</span>
                                </p>
                                {contest?.payout?.status === "paid" ? (
                                    <p className="flex items-center gap-2">
                                        <StatusTag tone="success">Paid</StatusTag>
                                        <span className="label-mono text-base-content/75">{formatDate(contest.payout.paidAt)} · ref {contest.payout.reference}</span>
                                    </p>
                                ) : (
                                    <StatusTag tone="warn">Payout pending</StatusTag>
                                )}
                            </li>
                        ))}
                    </ol>
                    <p className="label-mono mt-4 text-base-content/75">Prizes are paid out by the platform admin. You will see the payment reference here once it is sent.</p>
                </>
            )}
        </div>
    );
};

export default MyWinningContext;
