import HelmetTitle from "../../components/HelmetTitle";
import useAuth from "../../hooks/useAuth";
import { Link } from "react-router-dom";

const Welcome = () => {
    const { user } = useAuth()
    const firstName = user?.displayName?.split(' ')[0] || 'there'

    return (
        <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] px-4 py-10">
            <HelmetTitle title="Dashboard" />
            <div className="w-full max-w-3xl rounded-2xl bg-gradient-to-br from-primary via-primary to-secondary p-8 md:p-12 text-primary-content shadow-soft-lg text-center">
                <div className="text-5xl md:text-6xl mb-4">🎉</div>
                <h1 className="text-3xl md:text-4xl font-bold font-display">Welcome, {firstName}!</h1>
                <p className="mt-2 text-primary-content/85 font-medium md:text-lg">
                    {user?.email ? `${user.email} · ` : ''}your hub for creating, joining and winning contests.
                </p>
            </div>

            <div className="mt-8 grid w-full max-w-3xl gap-4 sm:grid-cols-2">
                <Link to="/allContest" className="group rounded-2xl bg-base-100 p-6 ring-1 ring-base-300 shadow-soft hover:-translate-y-1 transition-all duration-300">
                    <div className="text-3xl">🎯</div>
                    <h2 className="mt-2 text-lg font-bold font-display text-base-content group-hover:text-primary transition-colors">Join a contest</h2>
                    <p className="mt-1 text-sm font-medium text-base-content/60">Browse live contests, enter with a card or free, and submit your task.</p>
                </Link>
                <Link to="/dashboard/myCreated" className="group rounded-2xl bg-base-100 p-6 ring-1 ring-base-300 shadow-soft hover:-translate-y-1 transition-all duration-300">
                    <div className="text-3xl">🎬</div>
                    <h2 className="mt-2 text-lg font-bold font-display text-base-content group-hover:text-primary transition-colors">Host your own</h2>
                    <p className="mt-1 text-sm font-medium text-base-content/60">Create a contest, review submissions and declare winners.</p>
                </Link>
            </div>
        </div>
    );
};

export default Welcome;
