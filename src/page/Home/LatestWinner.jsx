/* eslint-disable react/no-unescaped-entities */
import { useQuery } from "@tanstack/react-query";
import Container from "../../components/shared/Container";
import SectionTitle from "../../components/shared/SectionTitle";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAxiosCommon from "../../hooks/useAxiosCommon";
import { Link } from "react-router-dom";
import { queryKeys } from "../../utils/queryKeys";

const LatestWinner = () => {
    const axiosCommon = useAxiosCommon();
    const { data: winners = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.latestWinner(),
        queryFn: async () => {
            const { data } = await axiosCommon.get("/latestWinner");
            return data;
        },
    });
    const winner = winners[0];

    return (
        <section className="bg-base-200 py-16 md:py-20">
            <SectionTitle title="Latest Contest Winner" subTitle="Hall of fame" />
            <Container>
                {isLoading ? (
                    <Spinner fullScreen={false} />
                ) : isError ? (
                    <ErrorState />
                ) : !winner ? (
                    <p className="py-16 text-center font-medium text-base-content/60">
                        No winner declared yet — participate in a contest and become the first!
                    </p>
                ) : (
                    <div className="grid items-center gap-8 overflow-hidden rounded-card bg-base-100 p-6 shadow-soft ring-1 ring-base-300 md:grid-cols-2 md:p-10 lg:gap-12">
                        {/* Winner photo */}
                        <div className="order-2 mx-auto w-full max-w-sm md:order-1">
                            <div className="relative">
                                <div aria-hidden="true" className="absolute -inset-3 -z-0 rounded-[2rem] bg-gradient-to-br from-primary/20 to-secondary/20 blur-xl" />
                                <img
                                    src={winner.winnerImg}
                                    alt={`${winner.winnerName || "Contest winner"} photo`}
                                    className="relative aspect-[4/3] w-full rounded-card object-cover shadow-soft"
                                />
                                <span className="absolute -bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-primary to-secondary px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-soft">
                                    🏆 Winner
                                </span>
                            </div>
                        </div>

                        {/* Copy */}
                        <div className="order-1 md:order-2">
                            <h1 className="font-display text-3xl font-extrabold leading-tight md:text-4xl">
                                Congratulations{" "}
                                <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                                    {winner.winnerName}!
                                </span>
                            </h1>
                            <p className="mt-4 text-base-content/75 md:text-lg">
                                {winner.winnerName} has won the{" "}
                                <span className="font-bold text-base-content">"{winner.contestName}"</span> with their
                                outstanding skills and creativity
                                {winner.description
                                    ? `. This contest was all about ${winner.description.toLowerCase()}.`
                                    : "."}
                            </p>
                            <p className="mt-3 text-base-content/75 md:text-lg">
                                Are you ready to showcase your talent and compete for amazing prizes? Participate in our
                                contests and become our next winner!
                            </p>
                            <div className="mt-6 flex flex-wrap gap-3">
                                <Link to="/allContest" className="btn btn-primary rounded-btn px-6">
                                    Participate Now
                                </Link>
                                <Link to="/allContest" className="btn btn-ghost rounded-btn px-6 text-primary">
                                    Learn More
                                </Link>
                            </div>
                        </div>
                    </div>
                )}
            </Container>
        </section>
    );
};

export default LatestWinner;
