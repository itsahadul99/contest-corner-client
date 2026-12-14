import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ContestCard from "../components/ContestCard";
import HelmetTitle from "../components/HelmetTitle";
import Container from "../components/shared/Container";
import PageHero from "../components/shared/PageHero";
import ErrorState from "../components/shared/ErrorState";
import useAxiosCommon from "../hooks/useAxiosCommon";
import { queryKeys } from "../utils/queryKeys";

const TAGS = ["gaming", "book", "movie", "marketing", "business"];
const SORTS = [
    { value: "newest", label: "Newest" },
    { value: "popular", label: "Most popular" },
    { value: "prize", label: "Biggest prize" },
    { value: "deadline", label: "Ending soon" },
];
const SIZE = 9;

const SkeletonCard = () => (
    <div className="border-[1.5px] border-base-content" aria-hidden="true">
        <div className="aspect-[4/3] animate-pulse border-b-[1.5px] border-base-content bg-base-200" />
        <div className="space-y-3 p-5">
            <div className="h-10 w-1/2 animate-pulse bg-base-200" />
            <div className="h-6 w-4/5 animate-pulse bg-base-200" />
            <div className="h-4 w-full animate-pulse bg-base-200" />
        </div>
    </div>
);

// Compact page list: 1 … 4 5 6 … 12
const pageList = (current, total) => {
    const set = new Set([0, total - 1, current - 1, current, current + 1]);
    const nums = [...set].filter(n => n >= 0 && n < total).sort((a, b) => a - b);
    const out = [];
    nums.forEach((n, i) => {
        if (i > 0 && n - nums[i - 1] > 1) out.push("gap" + n);
        out.push(n);
    });
    return out;
};

const AllContest = () => {
    const axiosCommon = useAxiosCommon();
    const [params, setParams] = useSearchParams();
    const tag = params.get("tag") || "";
    const fee = params.get("fee") || "";
    const open = params.get("open") === "true";
    const sort = params.get("sort") || "newest";
    const q = params.get("q") || "";
    const page = Math.max(0, parseInt(params.get("page") || "0", 10) || 0);

    // Search box is local so typing is instant; the URL/server update is debounced.
    const [search, setSearch] = useState(q);
    const topRef = useRef(null);

    const update = (changes, keepPage = false) => {
        const next = new URLSearchParams(params);
        Object.entries(changes).forEach(([k, v]) => {
            if (v === "" || v === false || v == null || (k === "sort" && v === "newest") || (k === "page" && v === 0)) next.delete(k);
            else next.set(k, String(v));
        });
        if (!keepPage && !("page" in changes)) next.delete("page");
        setParams(next, { replace: true });
    };

    useEffect(() => {
        const trimmed = search.trim();
        if (trimmed === q) return;
        const t = setTimeout(() => update({ q: trimmed }), 350);
        return () => clearTimeout(t);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    // Keep the box in sync when filters are cleared or the URL changes externally.
    useEffect(() => { setSearch(q); }, [q]);

    const query = { value: tag, q, fee, open: open ? "true" : "", sort, page, size: SIZE };
    const { data: contests = {}, isLoading, isError, isFetching } = useQuery({
        queryKey: queryKeys.contests.browse(query),
        queryFn: async () => {
            const sp = new URLSearchParams();
            Object.entries(query).forEach(([k, v]) => { if (v !== "" && v != null) sp.set(k, v); });
            const { data } = await axiosCommon.get(`/contests?${sp.toString()}`);
            return data;
        },
        keepPreviousData: true,
    });

    const list = contests?.data || [];
    const totalCount = contests?.totalCount || 0;
    const totalPages = Math.ceil(totalCount / SIZE);
    const hasFilters = !!(tag || fee || open || q);

    const goPage = n => {
        update({ page: n }, true);
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    const clearAll = () => { setSearch(""); setParams({}, { replace: true }); };

    const label = "label-mono mb-1.5 block text-base-content/70";

    return (
        <div className="min-h-[calc(100vh-380px)] pb-16">
            <HelmetTitle title="All Contests" description="Browse live contests across gaming, book, movie, marketing and business categories." />
            <Container>
                <PageHero
                    eyebrow="Browse the archive"
                    title="All Contests"
                    subtitle="Search, filter and sort every contest on the platform. Entry stays open until each deadline, and every prize is real."
                />

                <div ref={topRef} className="scroll-mt-20" />
                <form
                    role="search"
                    aria-label="Filter contests"
                    onSubmit={e => { e.preventDefault(); update({ q: search.trim() }); }}
                    className="sticky top-16 z-20 mb-6 grid grid-cols-2 gap-4 border-[1.5px] border-base-content bg-base-100 p-4 lg:grid-cols-12"
                >
                    <div className="col-span-2 lg:col-span-4">
                        <label htmlFor="f-search" className={label}>Search</label>
                        <input id="f-search" type="search" value={search} onChange={e => setSearch(e.target.value)} placeholder="Contest name" className="input w-full" />
                    </div>
                    <div className="lg:col-span-2">
                        <label htmlFor="f-tag" className={label}>Category</label>
                        <select id="f-tag" value={tag} onChange={e => update({ tag: e.target.value })} className="select w-full capitalize">
                            <option value="">All</option>
                            {TAGS.map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                    </div>
                    <div className="lg:col-span-2">
                        <label htmlFor="f-fee" className={label}>Entry fee</label>
                        <select id="f-fee" value={fee} onChange={e => update({ fee: e.target.value })} className="select w-full">
                            <option value="">Any</option>
                            <option value="free">Free</option>
                            <option value="paid">Paid</option>
                        </select>
                    </div>
                    <div className="lg:col-span-2">
                        <label htmlFor="f-sort" className={label}>Sort by</label>
                        <select id="f-sort" value={sort} onChange={e => update({ sort: e.target.value })} className="select w-full">
                            {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                        </select>
                    </div>
                    <div className="col-span-2 flex items-end lg:col-span-2">
                        <label htmlFor="f-open" className="flex h-12 w-full cursor-pointer items-center gap-3 border-[1.5px] border-base-content px-3">
                            <input id="f-open" type="checkbox" checked={open} onChange={e => update({ open: e.target.checked })} className="checkbox checkbox-sm rounded-none border-base-content" />
                            <span className="label-mono">Open only</span>
                        </label>
                    </div>
                </form>

                <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3" aria-live="polite">
                    <p className="label-mono text-base-content/70">
                        {isLoading ? "Loading contests" : `${totalCount} ${totalCount === 1 ? "contest" : "contests"}`}
                        {!isLoading && totalPages > 1 && ` · page ${page + 1} of ${totalPages}`}
                        {isFetching && !isLoading && " · updating"}
                    </p>
                    {hasFilters && (
                        <button type="button" onClick={clearAll} className="label-mono text-primary underline underline-offset-4 hover:text-base-content">
                            Clear filters
                        </button>
                    )}
                </div>

                {isLoading ? (
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 md:gap-8 lg:grid-cols-3" role="status" aria-label="Loading contests">
                        {Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)}
                    </div>
                ) : isError && list.length === 0 ? (
                    <ErrorState message="We couldn't load contests. Check your connection and try again." />
                ) : list.length === 0 ? (
                    <div className="border-[1.5px] border-dashed border-base-content px-6 py-16">
                        <p className="label-mono text-primary">No results</p>
                        <h2 className="mt-3 text-4xl font-semibold md:text-5xl">Nothing matches that.</h2>
                        <p className="mt-3 max-w-md text-base-content/70">
                            {hasFilters ? "Try loosening a filter or searching a different word." : "No contests are live right now. Check back soon."}
                        </p>
                        {hasFilters && <button type="button" onClick={clearAll} className="btn btn-primary mt-6">Clear filters</button>}
                    </div>
                ) : (
                    <div className={`grid grid-cols-1 gap-6 transition-opacity md:grid-cols-2 md:gap-8 lg:grid-cols-3 ${isFetching ? "opacity-60" : ""}`}>
                        {list.map(contest => <ContestCard key={contest._id} contest={contest} />)}
                    </div>
                )}

                {totalPages > 1 && (
                    <nav aria-label="Contest pages" className="mt-12 flex flex-wrap items-center gap-2 border-t-[1.5px] border-base-content pt-6">
                        <button type="button" onClick={() => goPage(page - 1)} disabled={page === 0} className="btn btn-outline btn-sm">Prev</button>
                        {pageList(page, totalPages).map(n =>
                            typeof n === "string" ? (
                                <span key={n} className="label-mono px-1" aria-hidden="true">…</span>
                            ) : (
                                <button
                                    key={n}
                                    type="button"
                                    onClick={() => goPage(n)}
                                    aria-current={n === page ? "page" : undefined}
                                    aria-label={`Page ${n + 1}`}
                                    className={`h-8 min-w-8 border-[1.5px] border-base-content px-2 font-mono text-sm ${n === page ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}
                                >
                                    {n + 1}
                                </button>
                            )
                        )}
                        <button type="button" onClick={() => goPage(page + 1)} disabled={page >= totalPages - 1} className="btn btn-outline btn-sm">Next</button>
                    </nav>
                )}
            </Container>
        </div>
    );
};

export default AllContest;
