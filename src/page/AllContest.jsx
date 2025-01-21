import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import ContestCard from "../components/ContestCard";
import HelmetTitle from "../components/HelmetTitle";
import Container from "../components/shared/Container";
import Spinner from "../components/shared/Spinner";
import useAxiosCommon from "../hooks/useAxiosCommon";

const AllContest = () => {
    const axiosCommon = useAxiosCommon();
    const [itemPerPage, setItemPerPage] = useState(9);
    const [currentPage, setCurrentPage] = useState(0);
    const [tabValue, setTabValue] = useState("");
    const { data: contests = [], isLoading } = useQuery({
        queryKey: ["contests", currentPage, itemPerPage, tabValue],
        queryFn: async () => {
            const url = `/contests?value=${tabValue}&page=${currentPage}&size=${itemPerPage}`;
            const { data } = await axiosCommon.get(url);
            return data;
        },
        keepPreviousData: true
    });
    const totalCount = contests.totalCount || 0;
    // Calculate the number of pages based on totalCount and itemPerPage
    const numberOfPage = Math.ceil(totalCount / itemPerPage);
    const pageNumber = [...Array(numberOfPage).keys()];

    // Handle the change in number of items per page
    const handleItemPerPage = (e) => {
        const value = parseInt(e.target.value);
        setItemPerPage(value);
        setCurrentPage(0);
    };

    // Handle going to the next page
    const handleNext = () => {
        if (currentPage < pageNumber.length - 1) {
            setCurrentPage(currentPage + 1);
        }
    };

    // Handle going to the previous page
    const handlePrev = () => {
        if (currentPage > 0) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleTab = (value) => {
        setTabValue(value);
        setCurrentPage(0);
    };

    if (isLoading) return <Spinner />;

    return (
        <div className="min-h-[calc(100vh-380px)]">
            <HelmetTitle title="All Contest" />
            <Container>
                {/* Tab Buttons */}
                <div className="flex justify-start px-5 lg:px-10 pb-8">
                    <div className="flex items-center -mx-4 space-x-2 overflow-x-auto overflow-y-hidden sm:justify-center flex-nowrap">
                        {["gaming", "book", "movie", "marketing", "business"].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => handleTab(tab)}
                                className={`flex items-center flex-shrink-0 px-5 py-2 border-b-4 ${tabValue === tab ? "border-primary" : ""}`}
                            >
                                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {
                    isLoading ? <Spinner /> : <>
                        {/* Contest Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-10 items-center">
                            {contests?.data?.map(
                                (contest) =>
                                    contest?.status === "Accepted" && (
                                        <ContestCard key={contest._id} contest={contest} />
                                    )
                            )}
                        </div>

                        {/* Pagination */}
                        <div className="my-5 lg:my-8 px-2 py-1 md:px-5 md:py-2 bg-gray-100 w-fit mx-auto rounded-full flex items-center space-x-3">
                            <button
                                onClick={handlePrev}
                                className="btn bg-primary text-white rounded-full p-2 hover:bg-primary-dark transition duration-300 ease-in-out transform hover:scale-105"
                                disabled={currentPage === 0}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
                                </svg>
                            </button>

                            {pageNumber.map((number, idx) => (
                                <button
                                    onClick={() => setCurrentPage(number)}
                                    key={idx}
                                    className={`btn ${currentPage === number ? "bg-primary text-white scale-105" : "bg-gray-200 text-gray-700"} 
            rounded-full p-3 hover:bg-primary hover:text-white hover:scale-105 transition duration-300 ease-in-out`}
                                >
                                    {number + 1}
                                </button>
                            ))}

                            <button
                                onClick={handleNext}
                                className="btn bg-primary text-white rounded-full p-2 hover:bg-primary-dark transition duration-300 ease-in-out transform hover:scale-105"
                                disabled={currentPage === pageNumber.length - 1}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
                                </svg>
                            </button>

                            <select
                                className="h-[40px] bg-gray-200 w-[70px] rounded-lg focus:outline-none hover:bg-gray-300 transition duration-300 ease-in-out"
                                value={itemPerPage}
                                onChange={handleItemPerPage}
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                            </select>
                        </div>
                    </>
                }
            </Container>
        </div>
    );
};

export default AllContest;
