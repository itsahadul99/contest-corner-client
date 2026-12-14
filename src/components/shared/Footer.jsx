import { Link } from "react-router-dom";

const col = "block py-1 text-sm hover:text-primary hover:underline underline-offset-4";

const Footer = () => {
    return (
        <footer className="mt-24 bg-secondary text-secondary-content">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-8">
                <p className="font-display text-[clamp(3rem,13vw,10rem)] font-semibold leading-[0.85] tracking-tighter">
                    Contest<span className="text-primary">.</span>Corner
                </p>
                <div className="mt-12 grid grid-cols-2 gap-8 border-t border-secondary-content/30 pt-8 md:grid-cols-4">
                    <p className="col-span-2 max-w-xs text-sm text-secondary-content/75">
                        Host a contest, enter the ones you like, submit your work and win. Built for writers, marketers, gamers and reviewers.
                    </p>
                    <nav aria-label="Explore">
                        <p className="label-mono mb-2 text-secondary-content/60">Explore</p>
                        <Link className={col} to="/allContest">All contests</Link>
                        <Link className={col} to="/leaderBoard">Leaderboard</Link>
                        <Link className={col} to="/preparation">Preparation</Link>
                    </nav>
                    <nav aria-label="Account">
                        <p className="label-mono mb-2 text-secondary-content/60">Account</p>
                        <Link className={col} to="/dashboard">Dashboard</Link>
                        <Link className={col} to="/dashboard/saved">Saved contests</Link>
                        <Link className={col} to="/dashboard/addContest">Host a contest</Link>
                    </nav>
                </div>
                <div className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t border-secondary-content/30 pt-4">
                    <p className="label-mono text-secondary-content/60">© {new Date().getFullYear()} Contest Corner</p>
                    <p className="label-mono text-secondary-content/60">Made for people who like to compete</p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
