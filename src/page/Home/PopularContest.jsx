import { useQuery } from "@tanstack/react-query";
import ContestCard from "../../components/ContestCard";
import Container from "../../components/shared/Container";
import SectionTitle from "../../components/shared/SectionTitle";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAxiosCommon from "../../hooks/useAxiosCommon";
import { Link } from "react-router-dom";
import { queryKeys } from "../../utils/queryKeys";

const PopularContest = () => {
    const axiosCommon = useAxiosCommon();
    const { data: popularContests = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.popularContests(),
        queryFn: async () => {
            const { data } = await axiosCommon.get("/popularContests");
            return data;
        },
    });

    return (
        <section className="bg-base-100 py-16 md:py-20">
            <Container>
                <SectionTitle title="Top Popular Contests" subTitle="Trending now" />
                {isLoading ? (
                    <Spinner fullScreen={false} />
                ) : isError ? (
                    <ErrorState />
                ) : popularContests.length === 0 ? (
                    <p className="py-16 text-center font-medium text-base-content/60">No popular contests yet — check back soon.</p>
                ) : (
                    <>
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
                            {popularContests.slice(0, 6).map((contest) => (
                                <ContestCard key={contest._id} contest={contest} />
                            ))}
                        </div>
                        <div className="mt-10 text-center">
                            <Link to="/allContest" className="btn btn-outline btn-primary rounded-btn px-8">
                                View all contests
                            </Link>
                        </div>
                    </>
                )}
            </Container>
        </section>
    );
};

export default PopularContest;
