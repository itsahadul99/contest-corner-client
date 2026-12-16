/* eslint-disable react/prop-types */
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import HelmetTitle from "../../components/HelmetTitle";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAuth from "../../hooks/useAuth";
import useRole from "../../hooks/useRole";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { formatDate, money, timeLeft } from "../../utils/contest";
import { queryKeys } from "../../utils/queryKeys";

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

const Block = ({ title, children }) => (
    <section className="mb-10">
        <p className="label-mono mb-3 border-b-[1.5px] border-base-content pb-2 text-base-content/80">{title}</p>
        {children}
    </section>
);

// A plain "user" can apply to host contests; an admin approves in Manage Users.
export const CreatorApplication = ({ request }) => {
    const axiosSecure = useAxiosSecure()
    const queryClient = useQueryClient()
    const [note, setNote] = useState('')
    const { mutate, isPending } = useMutation({
        mutationFn: async () => (await axiosSecure.post('/creator-request', { note })).data,
        onSuccess: () => {
            toast.success('Application sent. An admin will review it.')
            queryClient.invalidateQueries({ queryKey: queryKeys.role() })
        },
        onError: err => toast.error(err?.response?.data?.message || 'Could not send your application'),
    })

    if (request?.status === 'pending') {
        return (
            <div className="border-[1.5px] border-base-content bg-base-200 p-5">
                <p className="label-mono text-primary">Application pending</p>
                <p className="mt-2 font-display text-2xl font-semibold">An admin is reviewing your request to host contests.</p>
            </div>
        )
    }
    return (
        <div className="border-[1.5px] border-base-content p-5">
            <p className="font-display text-2xl font-semibold">Want to host your own contests?</p>
            <p className="mt-1 text-sm text-base-content/80">
                {request?.status === 'rejected' ? 'Your last application was declined. You can apply again with more detail.' : 'Tell us briefly what you would run. An admin reviews every application.'}
            </p>
            <label htmlFor="creator-note" className="label-mono mt-4 block text-base-content/80">What would you host?</label>
            <textarea
                id="creator-note" value={note} onChange={e => setNote(e.target.value)} maxLength={500} rows={3}
                className="textarea mt-1 w-full" placeholder="e.g. Monthly short-story contests for new writers"
            />
            <button onClick={() => mutate()} disabled={isPending} className="btn btn-primary mt-3">
                {isPending ? 'Sending…' : 'Apply to host'}
            </button>
        </div>
    )
}

const Welcome = () => {
    const { user } = useAuth()
    const { role, creatorRequest } = useRole()
    const axiosSecure = useAxiosSecure()
    const firstName = user?.displayName?.split(' ')[0] || 'there'
    const { data: stats, isLoading, isError } = useQuery({
        queryKey: ['stats', user?.email, role],
        enabled: !!user?.email,
        queryFn: async () => (await axiosSecure.get('/stats')).data,
    })
    const p = stats?.participant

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
                            <Block title="Platform">
                                {stats.creatorRequests > 0 && (
                                    <Link to="/dashboard/manageUser" className="mb-4 flex items-center justify-between gap-3 border-[1.5px] border-base-content bg-primary p-4 text-primary-content">
                                        <span className="font-semibold">{stats.creatorRequests} creator application{stats.creatorRequests > 1 ? 's' : ''} waiting</span>
                                        <span className="label-mono">Review →</span>
                                    </Link>
                                )}
                                {stats.pendingPayouts > 0 && (
                                    <Link to="/dashboard/payouts" className="mb-4 flex items-center justify-between gap-3 border-[1.5px] border-base-content p-4">
                                        <span className="font-semibold">{stats.pendingPayouts} prize{stats.pendingPayouts > 1 ? 's' : ''} to pay out ({money(stats.pendingPayoutAmount)})</span>
                                        <span className="label-mono text-primary">Pay →</span>
                                    </Link>
                                )}
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                    <Stat label="Users" value={stats.users} hint={`${stats.creators} creators`} />
                                    <Stat label="Contests" value={stats.contests} hint={`${stats.accepted} live`} />
                                    <Stat label="Awaiting review" value={stats.pending} accent={stats.pending > 0} hint="Approve or reject" />
                                    <Stat label="Entries" value={stats.allEntries} />
                                    <Stat label="Entry revenue" value={money(stats.revenue)} accent />
                                </div>
                            </Block>
                        )}

                        {stats.role === 'creator' && (
                            <Block title="Hosting">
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
                                {stats.rejected > 0 && (
                                    <Link to="/dashboard/myCreated" className="mt-4 flex items-center justify-between gap-3 border-[1.5px] border-error p-4">
                                        <span className="font-semibold">{stats.rejected} contest{stats.rejected > 1 ? 's were' : ' was'} rejected. Read the feedback and resubmit.</span>
                                        <span className="label-mono text-error">Fix →</span>
                                    </Link>
                                )}
                                {stats.drafts > 0 && (
                                    <Link to="/dashboard/myCreated" className="mt-4 flex items-center justify-between gap-3 border-[1.5px] border-base-content p-4">
                                        <span className="font-semibold">{stats.drafts} draft{stats.drafts > 1 ? 's' : ''} not yet submitted</span>
                                        <span className="label-mono">Finish →</span>
                                    </Link>
                                )}
                                {stats.top?.length > 0 && (
                                    <ol className="mt-6 border-t-[1.5px] border-base-content">
                                        {stats.top.map((c, i) => (
                                            <li key={c._id} className="flex items-center gap-4 border-b border-base-content py-3">
                                                <span className="w-8 font-display text-2xl text-primary">{i + 1}</span>
                                                <span className="flex-1 font-semibold">{c.contestName}</span>
                                                <span className="label-mono">{c.participation} entries</span>
                                            </li>
                                        ))}
                                    </ol>
                                )}
                            </Block>
                        )}

                        {stats.role === 'user' && (
                            <Block title="Become a host">
                                <CreatorApplication request={creatorRequest} />
                            </Block>
                        )}

                        {p && (
                            <Block title="Your participation">
                                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                                    <Stat label="Entered" value={p.entries} />
                                    <Stat label="Won" value={p.wins} accent={p.wins > 0} hint={p.entries ? `${p.winRate}% win rate` : undefined} />
                                    <Stat label="Prize won" value={money(p.prizeWon)} accent />
                                    <Stat label="Saved" value={p.saved} />
                                </div>
                                <p className="label-mono mb-2 mt-6 text-base-content/80">Your next deadlines</p>
                                {p.upcoming?.length ? (
                                    <ul className="border-t-[1.5px] border-base-content">
                                        {p.upcoming.map(c => (
                                            <li key={c._id} className="flex items-center justify-between gap-4 border-b border-base-content py-3">
                                                <span className="font-semibold">{c.contestName}</span>
                                                <span className="label-mono text-right">{timeLeft(c.deadline)} left<span className="block text-base-content/70">{formatDate(c.deadline)}</span></span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="border-[1.5px] border-dashed border-base-content p-6 text-base-content/80">Nothing due. <Link className="underline" to="/allContest">Find a contest to enter</Link>.</p>
                                )}
                            </Block>
                        )}
                    </div>

                    <aside className="lg:col-span-4">
                        <p className="label-mono mb-2 text-base-content/80">Shortcuts</p>
                        <div className="border-t-[1.5px] border-base-content">
                            <Action to="/allContest" title="Browse contests" text="Filter by prize, fee and deadline." />
                            <Action to="/dashboard/myContest" title="My entries" text="Submit your task and track results." />
                            <Action to="/dashboard/saved" title="Saved contests" text="Everything you bookmarked." />
                            {(stats.role === 'creator' || stats.role === 'admin') && <Action to="/dashboard/addContest" title="Host a contest" text="Create a new brief." />}
                            {stats.role === 'admin' && <Action to="/dashboard/manageContest" title="Review contests" text="Approve or reject pending contests." />}
                        </div>
                    </aside>
                </div>
            )}
        </div>
    );
};

export default Welcome;
