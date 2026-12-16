/* eslint-disable react/prop-types */
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import useAxiosCommon from "../../hooks/useAxiosCommon";
import { queryKeys } from "../../utils/queryKeys";
import { isEnded, money, timeLeft } from "../../utils/contest";

const TAGS = ['article', 'marketing', 'advertisement', 'gaming', 'book', 'movie', 'business'];

// Hero: headline + search on the left, a collage of real live contests on the
// right (cover art, prize figure, time left), then a ticker of what is on offer.
const Banner = ({ handleSearch, onTag }) => {
    const axiosCommon = useAxiosCommon();
    const { data: popular = [] } = useQuery({
        queryKey: queryKeys.popularContests(),
        queryFn: async () => (await axiosCommon.get("/popularContests")).data,
    });
    const open = popular.filter(c => !isEnded(c));
    const pool = open.length ? open : popular;
    const lead = pool[0];
    const second = pool[1];
    const prizeTotal = open.reduce((n, c) => n + (Number(c.prize) || 0), 0);
    const entries = popular.reduce((n, c) => n + (Number(c.participation) || 0), 0);
    const tickerItems = [
        ...pool.slice(0, 8).map(c => `${money(c.prize)} — ${c.contestName}`),
        ...TAGS.map(t => `#${t}`),
    ];

    return (
        <section className="border-b-[1.5px] border-base-content">
            <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-14 pt-10 sm:px-6 md:pt-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:pb-20">
                {/* Left: message */}
                <div className="lg:col-span-7">
                    <p className="label-mono flex items-center gap-3 text-base-content/80">
                        <span className="inline-block h-2.5 w-2.5 bg-primary" aria-hidden="true" />
                        {open.length ? `${open.length} contests open right now` : 'Contests for people who make things'}
                    </p>
                    <h1 className="mt-5 text-[clamp(3.4rem,9.5vw,8.5rem)] font-semibold leading-[0.88] tracking-tighter">
                        Make it.<br />
                        <span className="italic text-primary">Enter</span> it.<br />
                        Win it.
                    </h1>
                    <p className="mt-8 max-w-xl text-lg text-base-content/85 md:text-xl">
                        Writing, marketing, gaming, reviews, business ideas. Pick a brief, submit your best work and compete for real prize money.
                    </p>

                    <form onSubmit={handleSearch} className="mt-9 flex max-w-xl border-[1.5px] border-base-content bg-base-100 shadow-hard" role="search">
                        <label htmlFor="banner-search" className="sr-only">Search contests by tag</label>
                        <input
                            id="banner-search"
                            type="text"
                            name="value"
                            autoComplete="off"
                            placeholder="Search by tag: gaming, book, marketing…"
                            className="min-w-0 flex-1 bg-transparent px-4 py-4 outline-none placeholder:text-base-content/70"
                        />
                        <button type="submit" className="bg-base-content px-6 font-semibold text-base-100 hover:bg-primary hover:text-primary-content">Search</button>
                    </form>

                    <div className="mt-5 flex flex-wrap items-center gap-2">
                        <span className="label-mono mr-1 text-base-content/75">Try</span>
                        {TAGS.slice(0, 5).map(t => (
                            <button key={t} type="button" onClick={() => onTag(t)} className="label-mono border border-base-content px-2.5 py-1.5 hover:bg-base-content hover:text-base-100">{t}</button>
                        ))}
                    </div>

                    <dl className="mt-12 grid max-w-xl grid-cols-3 border-t-[1.5px] border-base-content pt-4">
                        <div><dt className="label-mono text-base-content/75">Open</dt><dd className="font-display text-4xl font-semibold">{open.length || '—'}</dd></div>
                        <div><dt className="label-mono text-base-content/75">In prizes</dt><dd className="font-display text-4xl font-semibold">{prizeTotal ? money(prizeTotal) : '—'}</dd></div>
                        <div><dt className="label-mono text-base-content/75">Entries</dt><dd className="font-display text-4xl font-semibold">{entries || '—'}</dd></div>
                    </dl>
                </div>

                {/* Right: collage of live contests */}
                <div className="relative lg:col-span-5">
                    {lead ? (
                        <>
                            <Link to={`/contestDetails/${lead._id}`} className="group relative block border-[1.5px] border-base-content bg-base-100 shadow-hard transition-transform duration-150 hover:-translate-x-1 hover:-translate-y-1">
                                <div className="aspect-[4/5] overflow-hidden border-b-[1.5px] border-base-content bg-base-200">
                                    {lead.img
                                        ? <img src={lead.img} alt="" className="h-full w-full object-fill object-center" />
                                        : <div className="grid h-full place-items-center font-display text-[10rem] text-base-content/15">{lead.contestName?.[0]}</div>}
                                </div>
                                <span className="label-mono absolute left-0 top-0 border-b-[1.5px] border-r-[1.5px] border-base-content bg-primary px-3 py-2 text-primary-content">Nº 1 · Most entered</span>
                                <div className="flex items-end justify-between gap-4 p-4">
                                    <div className="min-w-0">
                                        <p className="font-display text-2xl font-semibold leading-tight line-clamp-2">{lead.contestName}</p>
                                        <p className="label-mono mt-2 text-base-content/75">{timeLeft(lead.deadline) || '—'} left · {lead.participation ?? 0} entries</p>
                                    </div>
                                    <p className="font-display text-4xl font-semibold leading-none text-primary">{money(lead.prize)}</p>
                                </div>
                            </Link>

                            {second && (
                                <Link
                                    to={`/contestDetails/${second._id}`}
                                    className="absolute -bottom-8 -left-4 hidden w-44 border-[1.5px] border-base-content bg-base-100 shadow-soft transition-transform duration-150 hover:-translate-y-1 sm:block lg:-left-10 lg:w-52"
                                >
                                    <div className="aspect-square overflow-hidden border-b-[1.5px] border-base-content bg-base-200">
                                        {second.img && <img src={second.img} alt="" className="h-full w-full object-fill object-center" />}
                                    </div>
                                    <div className="p-3">
                                        <p className="label-mono text-base-content/75">Also live</p>
                                        <p className="mt-1 font-display text-xl font-semibold leading-none text-primary">{money(second.prize)}</p>
                                        <p className="mt-1 text-sm font-semibold line-clamp-1">{second.contestName}</p>
                                    </div>
                                </Link>
                            )}
                        </>
                    ) : (
                        <div className="grid aspect-[4/5] place-items-center border-[1.5px] border-base-content bg-base-200 shadow-hard">
                            <p className="font-display text-[10rem] font-semibold leading-none text-base-content/15">Nº1</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Ticker */}
            <div className="overflow-hidden border-t-[1.5px] border-base-content bg-secondary py-3 text-secondary-content" aria-hidden="true">
                <div className="ticker-track">
                    {[0, 1].map(k => (
                        <ul key={k} className="flex shrink-0 items-center">
                            {tickerItems.map((t, i) => (
                                <li key={i} className="label-mono flex items-center whitespace-nowrap px-6">
                                    {t}<span className="ml-12 inline-block h-1.5 w-1.5 bg-primary" />
                                </li>
                            ))}
                        </ul>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Banner;
