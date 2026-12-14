import { useQuery } from "@tanstack/react-query";
import PageHero from "../components/shared/PageHero";
import Spinner from "../components/shared/Spinner";
import ErrorState from "../components/shared/ErrorState";
import useAxiosSecure from "../hooks/useAxiosSecure";
import Container from "../components/shared/Container";
import useAuth from "../hooks/useAuth";
import HelmetTitle from "../components/HelmetTitle";
import { queryKeys } from "../utils/queryKeys";

// Top three are set larger; rank 1 gets the accent colour.
const RANK_SIZE = {
    1: "text-7xl md:text-8xl text-primary",
    2: "text-6xl md:text-7xl",
    3: "text-5xl md:text-6xl",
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
            <HelmetTitle title="Leaderboard" />
            <Container>
                <PageHero
                    eyebrow="Hall of fame"
                    title="Leaderboard"
                    subtitle="The creators who won the most contests across the platform. Climb the ranks with your next win."
                >
                    <p className="label-mono">
                        <span className="text-base-content/60">Your rank </span>
                        <span className="text-primary">{myRank ? `#${myRank}` : "Not ranked yet"}</span>
                    </p>
                </PageHero>

                {isLoading ? (
                    <Spinner fullScreen={false} />
                ) : isError ? (
                    <ErrorState />
                ) : leaderBoard.length === 0 ? (
                    <div className="border-[1.5px] border-dashed border-base-content px-6 py-14">
                        <p className="label-mono text-primary">Empty</p>
                        <h2 className="mt-3 text-4xl font-semibold">No winners yet.</h2>
                        <p className="mt-2 text-base-content/70">Enter a contest and win to appear here.</p>
                    </div>
                ) : (
                    <ol className="border-t-[1.5px] border-base-content">
                        <li className="label-mono hidden grid-cols-[6rem_1fr_6rem] gap-4 border-b border-base-content px-2 py-2 text-base-content/60 md:grid">
                            <span>Rank</span><span>Contestant</span><span className="text-right">Wins</span>
                        </li>
                        {leaderBoard.map((data, idx) => {
                            const isMe = data.email === user?.email;
                            const rank = idx + 1;
                            return (
                                <li
                                    key={`${data.email}-${idx}`}
                                    aria-current={isMe ? "true" : undefined}
                                    className={`grid grid-cols-[4rem_1fr_auto] items-center gap-3 border-b border-base-content/40 px-2 py-4 md:grid-cols-[6rem_1fr_6rem] md:gap-4 ${isMe ? "bg-base-200 outline outline-[1.5px] -outline-offset-1 outline-primary" : ""}`}
                                >
                                    <span className={`font-display font-semibold leading-none tabular-nums ${RANK_SIZE[rank] || "text-3xl text-base-content/60 md:text-4xl"}`}>
                                        {String(rank).padStart(2, "0")}
                                    </span>
                                    <div className="flex min-w-0 items-center gap-3">
                                        {data.photo || data.image || data.img ? (
                                            <img src={data.photo || data.image || data.img} alt="" className="h-11 w-11 shrink-0 border-[1.5px] border-base-content object-cover md:h-12 md:w-12" />
                                        ) : (
                                            <span className="grid h-11 w-11 shrink-0 place-items-center border-[1.5px] border-base-content font-display text-xl md:h-12 md:w-12" aria-hidden="true">{(data.name || "?")[0]}</span>
                                        )}
                                        <div className="min-w-0">
                                            <p className={`truncate font-display font-semibold leading-tight ${rank <= 3 ? "text-2xl md:text-3xl" : "text-xl"}`}>
                                                {data.name || "Unknown"}
                                                {isMe && <span className="label-mono ml-2 align-middle text-primary">You</span>}
                                            </p>
                                            <p className="label-mono truncate normal-case text-base-content/60">{data.email}</p>
                                        </div>
                                    </div>
                                    <p className="text-right">
                                        <span className={`font-display font-semibold tabular-nums ${rank <= 3 ? "text-4xl" : "text-3xl"}`}>{data.winCount}</span>
                                        <span className="label-mono ml-1.5 text-base-content/60">{data.winCount === 1 ? "win" : "wins"}</span>
                                    </p>
                                </li>
                            );
                        })}
                    </ol>
                )}
            </Container>
        </div>
    );
};

export default LeaderBoard;
