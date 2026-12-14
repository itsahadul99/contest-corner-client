import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import ContestCard from "../../components/ContestCard";
import Container from "../../components/shared/Container";
import SectionTitle from "../../components/shared/SectionTitle";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAxiosCommon from "../../hooks/useAxiosCommon";
import { queryKeys } from "../../utils/queryKeys";

const PopularContest = () => {
    const axiosCommon = useAxiosCommon();
    const { data: contests = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.popularContests(),
        queryFn: async () => (await axiosCommon.get("/popularContests")).data,
    });

    return (
        <Container>
            <SectionTitle
                index={1}
                subTitle="Trending now"
                title="Where the crowd is competing."
                action={<Link to="/allContest" className="label-mono underline underline-offset-4 hover:text-primary">All contests →</Link>}
            />
            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : contests.length === 0 ? (
                <p className="border-[1.5px] border-base-content p-10 text-center text-base-content/75">No contests are live yet. Check back soon.</p>
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                    {contests.slice(0, 6).map(c => <ContestCard key={c._id} contest={c} />)}
                </div>
            )}
        </Container>
    );
};

export default PopularContest;
