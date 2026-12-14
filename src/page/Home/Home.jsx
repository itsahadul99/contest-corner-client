import Banner from "./Banner";
import PopularContest from "./PopularContest";
import HelmetTitle from "../../components/HelmetTitle";
import Container from "../../components/shared/Container";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAxiosCommon from "../../hooks/useAxiosCommon";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import toast from "react-hot-toast";
import ContestCard from "../../components/ContestCard";
import { queryKeys } from "../../utils/queryKeys";
import BestContestCreator from "./BestContestCreator";
import LatestWinner from "./LatestWinner";
import HowItWorks from "./HowItWork";
import NewsLetter from "./NewsLetter";
import Faq from "./Faq";

const Home = () => {
    const axiosCommon = useAxiosCommon()
    const [value, setValue] = useState('')
    const { data: searchData = [], isLoading: searching, isError: searchError } = useQuery({
        queryKey: queryKeys.homeSearch(value),
        // Only search once the user actually submitted a tag.
        enabled: value.trim().length > 0,
        queryFn: async () => {
            const { data } = await axiosCommon.get(`/contests/search?value=${encodeURIComponent(value)}`)
            return data
        }
    })
    const handleSearch = e => {
        e.preventDefault()
        const searchValue = e.target.value.value.trim();
        if (searchValue === '') return toast.error('Please enter a tag name first')
        setValue(searchValue)
        e.target.reset()
    }
    return (
        <>
            <HelmetTitle title="Home" />
            <Banner handleSearch={handleSearch} onTag={setValue} />

            {value && (
                <Container>
                    <div className="mt-6 flex flex-wrap items-end justify-between gap-3 border-b-[1.5px] border-base-content pb-4">
                        <div>
                            <p className="label-mono text-primary">Search results</p>
                            <h2 className="mt-1 text-4xl font-semibold md:text-5xl">“{value}”</h2>
                        </div>
                        <button onClick={() => setValue('')} className="btn btn-outline btn-sm">Clear search</button>
                    </div>
                    {searching ? (
                        <Spinner fullScreen={false} />
                    ) : searchError ? (
                        <ErrorState message="Could not search contests right now. Please try again." />
                    ) : searchData.length > 0 ? (
                        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                            {searchData.map(contest => <ContestCard key={contest._id} contest={contest} />)}
                        </div>
                    ) : (
                        <p className="py-12 text-base-content/70">
                            No contests match “{value}”. Try gaming, book, movie, marketing or business.
                        </p>
                    )}
                </Container>
            )}

            <PopularContest />
            <LatestWinner />
            <BestContestCreator />
            <HowItWorks />
            <Faq />
            <NewsLetter />
        </>
    );
};

export default Home;
