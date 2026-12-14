/* eslint-disable react/prop-types */
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import HelmetTitle from "../../components/HelmetTitle";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAuth from "../../hooks/useAuth";
import useRole from "../../hooks/useRole";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { formatDate, money, timeLeft } from "../../utils/contest";

const Stat = ({ label, value, hint, accent }) => (
    <div className="border-[1.5px] border-base-content bg-base-100 p-5">
        <p className="label-mono text-base-content/75">{label}</p>
        <p className={`mt-2 font-display text-5xl font-semibold leading-none ${accent ? 'text-primary' : ''}`}>{value}</p>
        {hint && <p className="mt-3 text-sm text-base-content/75">{hint}</p>}
    </div>
);

const Action = ({ to, title, text }) => (
    <Link to={to} className="group flex items-start justify-between gap-4 border-b border-base-content py-4 hover:bg-base-200 px-1">
        <span>
            <span className="block font-display text-xl font-semibold group-hover:text-primary">{title}</span>
            <span className="text-sm text-base-content/80">{text}</span>
        </span>
        <span aria-hidden="true" className="label-mono mt-1">→</span>
    </Link>
);

const Welcome = () => {
    const { user } = useAuth()
    const { role } = useRole()
    const axiosSecure = useAxiosSecure()
    const firstName = user?.displayName?.split(' ')[0] || 'there'
    const { data: stats, isLoading, isError } = useQuery({
        queryKey: ['stats', user?.email, role],
        enabled: !!user?.email,
        queryFn: async () => (await axiosSecure.get('/stats')).data,
    })

    return (
        <div>
            <HelmetTitle title="Dashboard" />
            <header className="mb-8 border-b-[1.5px] border-base-content pb-6">
                <p className="label-mono text-primary">{role || 'member'} dashboard</p>
                <h1 className="mt-2 text-5xl font-semibold md:text-6xl">Hello, {firstName}.</h1>
            </header>

            {isLoading ? <Spinner fullScreen={false} /> : isError || !stats ? <ErrorState message="Could not load your stats." /> : (
                <div className="grid gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-8">
                        {stats.role === 'admin' && (
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                <Stat label="Users" value={stats.users} hint={`${stats.creators} creators`} />
                                <Stat label="Contests" value={stats.contests} hint={`${stats.accepted} live`} />
                                <Stat label="Awaiting review" value={stats.pending} accent={stats.pending > 0} hint="Approve or reject" />
                                <Stat label="Entries" value={stats.entries} />
                                <Stat label="Entry revenue" value={money(stats.revenue)} accent />
                            </div>
                        )}
                        {stats.role === 'creator' && (
                            <>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    <Stat label="Contests created" value={stats.total} hint={`${stats.accepted} live · ${stats.pending} pending`} />
                                    <Stat label="Total participants" value={stats.participants} />
                                    <Stat label="Entry revenue" value={money(stats.revenue)} accent />
                                </div>
                                {stats.awaitingWinner > 0 && (
                                    <Link to="/dashboard/contestSubmitted" className="mt-4 flex items-center justify-between gap-3 border-[1.5px] border-base-content bg-primary p-4 text-primary-content">
                                        <span className="font-semibold">{stats.awaitingWinner} contest{stats.awaitingWinner > 1 ? 's' : ''} past deadline need a winner</span>
                                        <span className="label-mono">Review →</span>
                                    </Link>
                                )}
                                {stats.top?.length > 0 && (
                                    <div className="mt-8">
                                        <p className="label-mono mb-2 text-base-content/75">Your most entered contests</p>
                                        <ol className="border-t-[1.5px] border-base-content">
                                            {stats.top.map((c, i) => (
                                                <li key={c._id} className="flex items-center gap-4 border-b border-base-content py-3">
                                                    <span className="font-display text-2xl text-primary w-8">{i + 1}</span>
                                                    <span className="flex-1 font-semibold">{c.contestName}</span>
                                                    <span className="label-mono">{c.participation} entries</span>
                                                </li>
                                            ))}
                                        </ol>
                                    </div>
                                )}
                            </>
                        )}
                        {stats.role === 'user' && (
                            <>
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                    <Stat label="Entered" value={stats.entries} />
                                    <Stat label="Won" value={stats.wins} accent={stats.wins > 0} hint={stats.entries ? `${stats.winRate}% win rate` : undefined} />
                                    <Stat label="Prize won" value={money(stats.prizeWon)} accent />
                                    <Stat label="Saved" value={stats.saved} />
                                </div>
                                <div className="mt-8">
                                    <p className="label-mono mb-2 text-base-content/75">Your next deadlines</p>
                                    {stats.upcoming?.length ? (
                                        <ul className="border-t-[1.5px] border-base-content">
                                            {stats.upcoming.map(c => (
                                                <li key={c._id} className="flex items-center justify-between gap-4 border-b border-base-content py-3">
                                                    <span className="font-semibold">{c.contestName}</span>
                                                    <span className="label-mono text-right">{timeLeft(c.deadline)} left<span className="block text-base-content/70">{formatDate(c.deadline)}</span></span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="border-[1.5px] border-dashed border-base-content p-6 text-base-content/80">Nothing due. <Link className="underline" to="/allContest">Find a contest to enter</Link>.</p>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    <aside className="lg:col-span-4">
                        <p className="label-mono mb-2 text-base-content/75">Shortcuts</p>
                        <div className="border-t-[1.5px] border-base-content">
                            <Action to="/allContest" title="Browse contests" text="Filter by prize, fee and deadline." />
                            <Action to="/dashboard/saved" title="Saved contests" text="Everything you bookmarked." />
                            {stats.role === 'creator' && <Action to="/dashboard/addContest" title="Host a contest" text="Create a new brief." />}
                            {stats.role === 'admin' && <Action to="/dashboard/manageContest" title="Review contests" text="Approve or reject pending contests." />}
                            {stats.role === 'user' && <Action to="/dashboard/myContest" title="My entries" text="Submit your task and track results." />}
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
};

export default Welcome;
