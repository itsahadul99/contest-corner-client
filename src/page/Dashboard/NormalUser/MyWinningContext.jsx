/* eslint-disable react/no-unescaped-entities */
import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAuth from "../../../hooks/useAuth";
import { Link } from "react-router-dom";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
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
        <div className="py-6">
            <DashboardHelmet title="My Winning Contest" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">My Wins</h1>
                    <p className="text-sm text-base-content/60">
                        {winningContests.length > 0 ? "Celebrate your victories — you earned these!" : "Your winning contests will show up here."}
                    </p>
                </div>
                <span className="rounded-full bg-secondary/10 px-4 py-1.5 text-sm font-bold text-secondary">
                    Wins: {isLoading ? "…" : winningContests.length}
                </span>
            </div>

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : winningContests.length === 0 ? (
                <div className="rounded-card bg-base-100 py-16 text-center ring-1 ring-base-300 shadow-soft">
                    <div aria-hidden="true" className="text-4xl">🎯</div>
                    <h2 className="mt-4 font-display text-xl font-bold">
                        Sorry, {user?.displayName?.split?.(" ")[0] || "champion"}
                    </h2>
                    <p className="mt-2 text-base-content/60">You haven't won any contest yet — keep competing, your win is coming!</p>
                    <Link to="/allContest" className="btn btn-primary mt-6 rounded-btn px-8">
                        Browse contests
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {winningContests.map((contest) => (
                        <article
                            key={contest._id}
                            className="relative overflow-hidden rounded-card bg-gradient-to-br from-primary to-secondary p-[1.5px] shadow-soft"
                        >
                            <div className="flex h-full flex-col rounded-card bg-base-100 p-6 text-center">
                                <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gradient-to-br from-primary to-secondary text-2xl shadow-soft" aria-hidden="true">
                                    🏆
                                </span>
                                <h2 className="mt-4 text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">Congratulations</h2>
                                <h3 className="mt-1 font-display text-xl font-extrabold">{user?.displayName}</h3>
                                <p className="mt-1 text-sm text-base-content/60">You won</p>
                                <div className="mt-4 rounded-xl bg-secondary/10 px-4 py-3">
                                    <p className="font-display text-base font-bold leading-snug text-secondary">{contest?.contestName}</p>
                                </div>
                                <p className="mt-3 text-sm text-base-content/60">
                                    Prize: <span className="font-extrabold text-primary">{contest?.prize}</span>
                                </p>
                                <p className="mt-auto pt-5 text-xs font-medium text-success">Prize delivery is handled by the contest creator.</p>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyWinningContext;
