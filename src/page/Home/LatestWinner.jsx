import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Container from "../../components/shared/Container";
import SectionTitle from "../../components/shared/SectionTitle";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAxiosCommon from "../../hooks/useAxiosCommon";
import { queryKeys } from "../../utils/queryKeys";
import { money } from "../../utils/contest";

const LatestWinner = () => {
    const axiosCommon = useAxiosCommon();
    const { data: winners = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.latestWinner(),
        queryFn: async () => (await axiosCommon.get("/latestWinner")).data,
    });
    const winner = winners[0];

    return (
        <section className="mt-6 bg-secondary text-secondary-content">
            <Container>
                <SectionTitle index={2} subTitle="Latest winner" title="Someone just took the prize." />
                {isLoading ? (
                    <Spinner fullScreen={false} />
                ) : isError ? (
                    <ErrorState />
                ) : !winner ? (
                    <p className="pb-10 text-secondary-content/85">No winner has been declared yet. Enter a contest and be the first.</p>
                ) : (
                    <div className="grid items-end gap-8 pb-6 md:grid-cols-12 md:gap-12">
                        <div className="md:col-span-5">
                            <div className="border-[1.5px] border-secondary-content bg-secondary-content/10 aspect-[4/5] overflow-hidden">
                                {winner.winnerImg
                                    ? <img src={winner.winnerImg} alt={`${winner.winnerName || 'Winner'}`} className="h-full w-full object-cover" />
                                    : <div className="grid h-full place-items-center font-display text-9xl">{winner.winnerName?.[0]}</div>}
                            </div>
                        </div>
                        <div className="md:col-span-7">
                            <p className="label-mono text-secondary-content/80">Winner of “{winner.contestName}”</p>
                            <p className="mt-3 font-display text-6xl font-semibold leading-[0.95] md:text-8xl">{winner.winnerName}</p>
                            {winner.prize ? (
                                <p className="mt-6 flex items-baseline gap-3">
                                    <span className="font-display text-5xl font-semibold text-primary">{money(winner.prize)}</span>
                                    <span className="label-mono text-secondary-content/80">prize paid out</span>
                                </p>
                            ) : null}
                            {winner.description && <p className="mt-6 max-w-xl text-secondary-content/90 line-clamp-3">{winner.description}</p>}
                            <div className="mt-8 flex flex-wrap gap-3">
                                <Link to="/allContest" className="btn btn-primary">Enter a contest</Link>
                                <Link to="/leaderBoard" className="btn btn-outline border-secondary-content text-secondary-content hover:bg-secondary-content hover:text-secondary">See the leaderboard</Link>
                            </div>
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
};

export default LatestWinner;
