import { useQuery } from "@tanstack/react-query";
import PageHero from "../components/shared/PageHero";
import Spinner from "../components/shared/Spinner";
import ErrorState from "../components/shared/ErrorState";
import useAxiosSecure from "../hooks/useAxiosSecure";
import Container from "../components/shared/Container";
import useAuth from "../hooks/useAuth";
import { queryKeys } from "../utils/queryKeys";

// Medal tint for the top three — intentionally brand-accent, not theme-critical.
const RANK_BADGE = {
    1: "bg-[#f5b301] text-black shadow-soft",
    2: "bg-slate-300 text-slate-800 shadow-soft",
    3: "bg-[#e8873a] text-white shadow-soft",
};

const LeaderBoard = () => {
    const axiosSecure = useAxiosSecure();
    const { user } = useAuth();
    const { data: leaderBoard = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.leaderBoard(),
        queryFn: async () => {
            const { data } = await axiosSecure.get("/leaderBoard");
            return data;
        },
    });

    const myIndex = leaderBoard.findIndex((data) => data.email === user?.email);
    const myRank = myIndex === -1 ? null : myIndex + 1;

    return (
        <div className="min-h-[calc(100vh-380px)] pb-16">
            <Container>
                <PageHero
                    eyebrow="Hall of fame"
                    title="Leaderboard"
                    subtitle="The creators who won the most contests across the platform. Climb the ranks with your next win."
                />

                {isLoading ? (
                    <Spinner fullScreen={false} />
                ) : isError ? (
                    <ErrorState />
                ) : leaderBoard.length === 0 ? (
                    <p className="py-14 text-center font-medium text-base-content/60">
                        The leaderboard is empty — enter a contest and win to appear here!
                    </p>
                ) : (
                    <div className="overflow-hidden rounded-card bg-base-100 ring-1 ring-base-300 shadow-soft">
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm md:text-base">
                                <thead>
                                    <tr className="bg-base-200 text-left text-xs uppercase tracking-wide text-base-content/60">
                                        <th className="px-5 py-3.5 font-semibold md:px-7">Rank</th>
                                        <th className="px-5 py-3.5 font-semibold md:px-7">Name</th>
                                        <th className="hidden px-5 py-3.5 font-semibold md:table-cell md:px-7">Email</th>
                                        <th className="px-5 py-3.5 text-right font-semibold md:px-7">Wins</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {leaderBoard.map((data, idx) => {
                                        const isMe = data.email === user?.email;
                                        const rank = idx + 1;
                                        return (
                                            <tr
                                                key={`${data.email}-${idx}`}
                                                className={`border-t border-base-300 transition-colors hover:bg-base-200/60 ${
                                                    isMe ? "bg-primary/5 ring-1 ring-inset ring-primary/40" : ""
                                                }`}
                                            >
                                                <td className="px-5 py-3.5 md:px-7">
                                                    <span
                                                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full text-sm font-extrabold ${
                                                            rank <= 3 ? RANK_BADGE[rank] : "bg-base-200 text-base-content/70"
                                                        }`}
                                                    >
                                                        {rank}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 font-semibold md:px-7">
                                                    {data.name ? data.name : "Unknown"}
                                                    {isMe && (
                                                        <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-content">
                                                            You
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="hidden px-5 py-3.5 text-base-content/60 md:table-cell md:px-7">{data.email}</td>
                                                <td className="px-5 py-3.5 text-right font-extrabold text-primary md:px-7">{data.winCount}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        <div className="flex items-center justify-between gap-3 border-t border-base-300 bg-base-100 px-5 py-4 md:px-7">
                            <p className="text-sm font-medium text-base-content/60">Your rank</p>
                            <p className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-extrabold text-primary">
                                {myRank ?? "Not Available"}
                            </p>
                        </div>
                    </div>
                )}
            </Container>
        </div>
    );
};

export default LeaderBoard;
