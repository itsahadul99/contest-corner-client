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
            <Banner handleSearch={handleSearch} />

            {value && (
                <Container>
                    <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-10 pb-4">
                        <h2 className="text-xl md:text-2xl font-bold">
                            Search results for <span className="text-primary">“{value}”</span>
                        </h2>
                        <button
                            onClick={() => setValue('')}
                            className="btn btn-sm btn-outline border-primary text-primary hover:bg-primary hover:text-white"
                        >
                            Clear search
                        </button>
                    </div>
                    {searching ? (
                        <Spinner fullScreen={false} />
                    ) : searchError ? (
                        <ErrorState message="Could not search contests right now. Please try again." />
                    ) : searchData.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-8 items-center justify-items-center pb-10">
                            {searchData.map(contest => <ContestCard key={contest._id} contest={contest} />)}
                        </div>
                    ) : (
                        <p className="text-center py-10 font-medium text-gray-500">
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
