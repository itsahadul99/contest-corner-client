import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import ContestCard from "../components/ContestCard";
import HelmetTitle from "../components/HelmetTitle";
import Container from "../components/shared/Container";
import PageHero from "../components/shared/PageHero";
import Spinner from "../components/shared/Spinner";
import ErrorState from "../components/shared/ErrorState";
import useAxiosCommon from "../hooks/useAxiosCommon";
import { queryKeys } from "../utils/queryKeys";

// Hardcoded category list; "all" renders every Accepted contest.
const CATEGORIES = ["all", "gaming", "book", "movie", "marketing", "business"];

const AllContest = () => {
    const axiosCommon = useAxiosCommon();
    const [itemPerPage, setItemPerPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(0);
    const [tabValue, setTabValue] = useState("");
    const { data: contests = {}, isLoading, isError } = useQuery({
        queryKey: queryKeys.contests.list(currentPage, itemPerPage, tabValue),
        queryFn: async () => {
            const url = `/contests?value=${tabValue}&page=${currentPage}&size=${itemPerPage}`;
            const { data } = await axiosCommon.get(url);
            return data;
        },
        keepPreviousData: true,
    });
    const totalCount = contests.totalCount || 0;
    const numberOfPage = Math.ceil(totalCount / itemPerPage);
    const pageNumber = [...Array(numberOfPage).keys()];

    const handleItemPerPage = (e) => {
        setItemPerPage(parseInt(e.target.value));
        setCurrentPage(0);
    };

    const handleNext = () => {
        if (currentPage < pageNumber.length - 1) setCurrentPage(currentPage + 1);
    };

    const handlePrev = () => {
        if (currentPage > 0) setCurrentPage(currentPage - 1);
    };

    const handleTab = (value) => {
        setTabValue(value);
        setCurrentPage(0);
    };

    const visibleContests = contests?.data || [];
    const listEmpty = !isLoading && visibleContests.length === 0;

    const activeChip = (value) =>
        tabValue === value
            ? "bg-primary text-primary-content shadow-soft"
            : "bg-base-200 text-base-content/70 hover:bg-primary/10 hover:text-primary";

    const pageBtn = (active) =>
        active
            ? "h-9 w-9 rounded-full bg-primary text-primary-content shadow-soft"
            : "h-9 w-9 rounded-full bg-base-100 text-base-content/70 ring-1 ring-base-300 hover:bg-primary/10 hover:text-primary";

    return (
        <div className="min-h-[calc(100vh-380px)]">
            <HelmetTitle title="All Contests" description="Browse live contests across gaming, book, movie, marketing and business categories." />
            <Container>
                <PageHero
                    eyebrow="Browse"
                    title="All Contests"
                    subtitle="Pick a category and jump in — entry is open until each deadline, and every prize is real."
                />

                {/* Category chips */}
                <div role="tablist" aria-label="Contest categories" className="mb-8 flex flex-wrap items-center justify-center gap-2">
                    {CATEGORIES.map((tab) => (
                        <button
                            key={tab}
                            role="tab"
                            aria-selected={tabValue === (tab === "all" ? "" : tab)}
                            onClick={() => handleTab(tab === "all" ? "" : tab)}
                            className={`rounded-full px-5 py-2 text-sm font-semibold capitalize transition-colors duration-200 ${activeChip(tab === "all" ? "" : tab)}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {isLoading ? (
                    <Spinner fullScreen={false} />
                ) : isError && visibleContests.length === 0 ? (
                    <ErrorState />
                ) : (
                    <>
                        {listEmpty && (
                            <p className="py-12 text-center font-medium text-base-content/60">
                                No contests found{tabValue ? ` for "${tabValue}"` : ""} yet. Check back soon.
                            </p>
                        )}

                        {/* Contest cards */}
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
                            {visibleContests.map((contest) => (
                                <ContestCard key={contest._id} contest={contest} />
                            ))}
                        </div>

                        {/* Pagination */}
                        {!listEmpty && numberOfPage > 0 && (
                            <nav aria-label="Contest pages" className="mx-auto mt-10 flex w-fit flex-wrap items-center justify-center gap-2 rounded-full bg-base-200 px-4 py-3 ring-1 ring-base-300">
                                <button
                                    onClick={handlePrev}
                                    disabled={currentPage === 0}
                                    aria-label="Previous page"
                                    className={`${pageBtn(false)} disabled:cursor-not-allowed disabled:opacity-40`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                                    </svg>
                                </button>

                                {pageNumber.map((number) => (
                                    <button
                                        key={number}
                                        onClick={() => setCurrentPage(number)}
                                        aria-current={currentPage === number ? "page" : undefined}
                                        className={`${pageBtn(currentPage === number)} text-sm font-semibold transition-colors duration-200`}
                                    >
                                        {number + 1}
                                    </button>
                                ))}

                                <button
                                    onClick={handleNext}
                                    disabled={currentPage === pageNumber.length - 1}
                                    aria-label="Next page"
                                    className={`${pageBtn(false)} disabled:cursor-not-allowed disabled:opacity-40`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>

                                {/* Per-page size */}
                                <div className="ml-1 flex items-center gap-1.5 border-l border-base-300 pl-3">
                                    <label htmlFor="per-page" className="text-xs font-medium text-base-content/60">
                                        Per page
                                    </label>
                                    <select
                                        id="per-page"
                                        className="h-8 cursor-pointer rounded-full bg-base-100 px-2 text-sm font-medium ring-1 ring-base-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                        value={itemPerPage}
                                        onChange={handleItemPerPage}
                                    >
                                        <option value={5}>5</option>
                                        <option value={10}>10</option>
                                        <option value={20}>20</option>
                                    </select>
                                </div>
                            </nav>
                        )}
                    </>
                )}
            </Container>
        </div>
    );
};

export default AllContest;
