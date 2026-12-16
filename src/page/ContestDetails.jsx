import { useEffect, useState } from "react";
import { Link, useLoaderData, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import HelmetTitle from "../components/HelmetTitle";
import BookmarkButton from "../components/BookmarkButton";
import Container from "../components/shared/Container";
import useRole from "../hooks/useRole";
import useAuth from "../hooks/useAuth";
import { formatDate, isFree, money, timeLeft } from "../utils/contest";

// Re-renders every 30s so "time left" stays honest while the page is open.
const useNow = () => {
    const [, setTick] = useState(0);
    useEffect(() => {
        const id = setInterval(() => setTick(t => t + 1), 30000);
        return () => clearInterval(id);
    }, []);
};

const ContestDetails = () => {
    const contest = useLoaderData();
    const navigate = useNavigate();
    const { user } = useAuth();
    const { status } = useRole();
    useNow();
    const { img, contestName, participation, prize, description, deadline, entryFee, taskSubmited, _id, contestResult, winnerName, winnerImg, tags, creatorName, creatorImg, creatorEmail } = contest;

    const deadlinePassed = deadline ? new Date(deadline) < new Date() : false;
    const isBlocked = status === "blocked";
    const isWinnerDeclared = contestResult === "Declared Winner";
    const isOwn = !!user?.email && user.email === creatorEmail;
    const free = isFree(contest);
    const canJoin = !isBlocked && !isWinnerDeclared && !deadlinePassed && !isOwn;

    const registerLabel = () => {
        if (isWinnerDeclared) return "Contest closed";
        if (deadlinePassed) return "Deadline passed";
        if (!user) return free ? "Log in to join for free" : `Log in to register · ${money(entryFee)}`;
        if (isOwn) return "You created this contest";
        if (isBlocked) return "You're blocked from joining";
        return free ? "Join for free" : `Register · ${money(entryFee)}`;
    };

    const handleRegistration = () => {
        if (!user) {
            toast("Log in to join this contest.");
            return navigate("/login", { state: `/payment/${_id}` });
        }
        if (isBlocked) return toast.error("You are blocked by Admin & can't registration");
        if (isOwn) return toast.error("You can't enter your own contest.");
        if (isWinnerDeclared) return toast.error("This contest winner is already declared. You can't join this!!");
        if (deadlinePassed) return toast.error("This contest deadline is over. You can't participate in this contest");
        navigate(`/payment/${_id}`);
    };

    const facts = [
        ["Entry fee", free ? "Free" : money(entryFee)],
        ["Deadline", formatDate(deadline, { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" })],
        ["Time left", isWinnerDeclared ? "Closed" : timeLeft(deadline) || "—"],
        ["Participants", participation ?? 0],
        ["Category", <span key="c" className="capitalize">{tags || "General"}</span>],
        ["Creator", creatorName || "Unknown"],
    ];

    return (
        <div className="min-h-[calc(100vh-380px)] pb-16">
            <HelmetTitle title={contestName} description={`${description}`} />
            <Container>
                <nav aria-label="Breadcrumb" className="label-mono mt-2 text-base-content/80">
                    <Link to="/allContest" className="underline-offset-4 hover:text-primary hover:underline">&larr; All contests</Link>
                    <span className="mx-2">/</span>
                    <span className="capitalize">{tags || "General"}</span>
                </nav>

                <header className="mt-6 border-b-[1.5px] border-base-content pb-8">
                    <p className="label-mono text-primary">Contest {isWinnerDeclared ? "· winner declared" : deadlinePassed ? "· closed" : "· open for entries"}</p>
                    <h1 className="mt-3 max-w-5xl text-5xl font-semibold md:text-6xl lg:text-7xl">{contestName}</h1>
                </header>

                <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <figure className="border-[1.5px] border-base-content bg-base-200 p-2">
                            {img ? (
                                <img src={img} alt={`${contestName || "Contest"} cover`} className="aspect-[4/3] w-full border-[1.5px] border-base-content object-fill object-center" />
                            ) : (
                                <div className="grid aspect-[4/3] w-full place-items-center border-[1.5px] border-base-content font-display text-9xl text-base-content/20">{contestName?.[0]}</div>
                            )}
                            <figcaption className="label-mono flex justify-between px-1 pt-2 text-base-content/75">
                                <span>Fig. 1 · Cover</span>
                                <span className="capitalize">{tags || "General"}</span>
                            </figcaption>
                        </figure>

                        <section className="mt-10" aria-labelledby="about-h">
                            <h2 id="about-h" className="label-mono border-t-[1.5px] border-base-content pt-3 text-base-content/80">01 · About</h2>
                            <p className="mt-4 max-w-2xl whitespace-pre-line text-lg leading-relaxed">{description}</p>
                        </section>

                        <section className="mt-10" aria-labelledby="task-h">
                            <h2 id="task-h" className="label-mono border-t-[1.5px] border-base-content pt-3 text-base-content/80">02 · The task</h2>
                            <p className="mt-4 max-w-2xl whitespace-pre-line border-l-4 border-primary pl-5 font-display text-2xl leading-snug">{taskSubmited || "Task details will be shared after you register."}</p>
                        </section>

                        <section className="mt-10" aria-labelledby="creator-h">
                            <h2 id="creator-h" className="label-mono border-t-[1.5px] border-base-content pt-3 text-base-content/80">03 · Hosted by</h2>
                            <div className="mt-4 flex items-center gap-4">
                                {creatorImg ? (
                                    <img src={creatorImg} alt="" className="h-16 w-16 rounded-full border-[1.5px] border-base-content object-cover" />
                                ) : (
                                    <div className="grid h-16 w-16 place-items-center rounded-full border-[1.5px] border-base-content font-display text-2xl">{creatorName?.[0] || "?"}</div>
                                )}
                                <div>
                                    <p className="font-display text-2xl font-semibold">{creatorName || "Unknown creator"}</p>
                                    {creatorEmail && <p className="label-mono mt-1 text-base-content/75 normal-case">{creatorEmail}</p>}
                                </div>
                            </div>
                        </section>
                    </div>

                    <aside className="lg:col-span-5">
                        <div className="border-[1.5px] border-base-content bg-base-100 lg:sticky lg:top-24 lg:shadow-hard">
                            <div className="border-b-[1.5px] border-base-content p-6">
                                <p className="label-mono text-base-content/75">Prize pool</p>
                                <p className="font-display text-7xl font-semibold leading-none text-primary md:text-8xl">{money(prize)}</p>
                            </div>

                            <dl>
                                {facts.map(([k, v]) => (
                                    <div key={k} className="flex items-baseline justify-between gap-4 border-b border-base-content/30 px-6 py-3">
                                        <dt className="label-mono text-base-content/75">{k}</dt>
                                        <dd className="text-right font-semibold">{v}</dd>
                                    </div>
                                ))}
                            </dl>

                            <div className="p-6">
                                {isWinnerDeclared && (
                                    <div className="mb-5 border-[1.5px] border-base-content bg-base-200 p-4" role="status">
                                        <p className="label-mono text-primary">Winner announced</p>
                                        <div className="mt-3 flex items-center gap-3">
                                            {winnerImg && <img src={winnerImg} alt="" className="h-14 w-14 rounded-full border-[1.5px] border-base-content object-cover" />}
                                            <p className="font-display text-3xl font-semibold leading-none">{winnerName || "Winner"}</p>
                                        </div>
                                    </div>
                                )}
                                <button type="button" onClick={handleRegistration} disabled={!canJoin} className="btn btn-primary w-full" aria-disabled={!canJoin}>
                                    {registerLabel()}
                                </button>
                                <div className="mt-3 flex items-center justify-between gap-3">
                                    <BookmarkButton contestId={_id} label className="" />
                                    {!canJoin && !isWinnerDeclared && deadlinePassed && <span className="label-mono text-base-content/75">Entries closed</span>}
                                </div>
                            </div>
                        </div>
                    </aside>
                </div>
            </Container>
        </div>
    );
};

export default ContestDetails;
