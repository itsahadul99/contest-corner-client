import { Link, useLoaderData, useNavigate } from "react-router-dom";
import HelmetTitle from "../components/HelmetTitle";
import Container from "../components/shared/Container";
import useRole from "../hooks/useRole";
import toast from "react-hot-toast";
import CountdownTimer from "./Home/CountdownTimer";

const ContestDetails = () => {
    const contest = useLoaderData();
    const navigate = useNavigate();
    const { img, contestName, participation, prize, description, deadline, entryFee, taskSubmited, _id, contestResult, winnerName, winnerImg } = contest;
    const { status } = useRole();

    const startDate = new Date(deadline).toISOString();
    const deadlinePassed = new Date(deadline) < new Date();
    const isBlocked = status === "blocked";
    const isWinnerDeclared = contestResult === "Declared Winner";
    const canJoin = !isBlocked && !isWinnerDeclared && !deadlinePassed;

    const registerLabel = () => {
        if (isBlocked) return "You're blocked from joining";
        if (deadlinePassed) return "Deadline passed";
        return Number(entryFee) > 0 ? `Register · ${entryFee}` : "Join for free";
    };

    const handleRegistration = () => {
        if (isBlocked) return toast.error("You are blocked by Admin & can't registration");
        if (isWinnerDeclared) return toast.error("This contest winner is already declared. You can't join this!!");
        if (deadlinePassed) return toast.error("This contest deadline is over. You can't participate in this contest");
        navigate(`/payment/${_id}`);
    };

    const stat = [
        { label: "Prize", value: prize },
        { label: "Entry fee", value: Number(entryFee) > 0 ? entryFee : "Free" },
        { label: "Participants", value: participation },
        { label: "Submissions", value: taskSubmited },
    ];

    return (
        <div className="min-h-[calc(100vh-380px)] pb-16">
            <HelmetTitle title={contestName} description={`${description}`} />
            <Container>
                <Link to="/allContest" className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-primary hover:text-secondary">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to all contests
                </Link>

                <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:grid-cols-5 lg:gap-10">
                    {/* Image */}
                    <div className="lg:col-span-2">
                        <div className="overflow-hidden rounded-card bg-base-100 ring-1 ring-base-300 shadow-soft">
                            <img
                                src={img}
                                alt={`${contestName || "Contest"} banner`}
                                className="aspect-[4/3] w-full object-cover transition-transform duration-500 hover:scale-105"
                            />
                        </div>
                    </div>

                    {/* Details */}
                    <div className="lg:col-span-3">
                        <div className="rounded-card bg-base-100 p-6 ring-1 ring-base-300 shadow-soft md:p-8">
                            <h1 className="font-display text-2xl font-extrabold leading-tight md:text-3xl">{contestName}</h1>
                            <p className="mt-3 text-sm leading-relaxed text-base-content/70 md:text-base">{description}</p>

                            <div className="mt-5 rounded-xl bg-base-200 p-4">
                                <p className="text-sm font-semibold uppercase tracking-wide text-base-content/50">Your task</p>
                                <p className="mt-1 font-medium md:text-lg">{taskSubmited}</p>
                            </div>

                            {/* Stats */}
                            <dl className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                                {stat.map((s) => (
                                    <div key={s.label} className="rounded-xl bg-base-100 px-3 py-3 ring-1 ring-base-300">
                                        <dt className="text-xs font-semibold uppercase tracking-wide text-base-content/50">{s.label}</dt>
                                        <dd className="mt-1 truncate text-sm font-bold text-primary md:text-base">{s.value}</dd>
                                    </div>
                                ))}
                            </dl>

                            {/* Countdown + action */}
                            <div className="mt-6 flex flex-col gap-4 rounded-xl bg-base-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wide text-base-content/50">Deadline</p>
                                    <CountdownTimer endDate={startDate} />
                                </div>

                                {isWinnerDeclared ? (
                                    <div className="flex items-center gap-3">
                                        {winnerImg && (
                                            <img
                                                src={winnerImg}
                                                alt={`${winnerName || "Winner"} photo`}
                                                className="h-14 w-14 rounded-full object-cover ring-2 ring-primary"
                                            />
                                        )}
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-secondary">Winner declared</p>
                                            <p className="font-bold">{winnerName}</p>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={handleRegistration}
                                        disabled={!canJoin}
                                        className={`inline-flex items-center gap-2 rounded-btn px-6 py-3 text-sm font-bold text-primary-content transition-colors duration-200 disabled:cursor-not-allowed disabled:bg-base-300 disabled:text-base-content/40 ${
                                            canJoin ? "bg-primary shadow-soft hover:bg-secondary" : ""
                                        }`}
                                    >
                                        {registerLabel()}
                                        {canJoin && (
                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5-5 5M6 12h12" />
                                            </svg>
                                        )}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </Container>
        </div>
    );
};

export default ContestDetails;
