import { Link } from "react-router-dom";
import { FaFacebook, FaInstagram, FaLinkedinIn } from "react-icons/fa";

const Footer = () => {
    return (
        <footer className="bg-base-200 border-t border-base-300">
            <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                {/* Brand */}
                <div className="space-y-4">
                    <Link to="/" className="text-2xl lg:text-3xl font-black text-primary font-display tracking-tight">
                        Contest<span className="text-secondary">Corner</span>
                    </Link>
                    <p className="text-sm font-medium text-base-content/70 leading-relaxed max-w-xs">
                        A community contest platform. Create a contest, enter the ones you love, submit your best work and win real prizes.
                    </p>
                    <div className="flex items-center gap-3 pt-1">
                        <a href="#" aria-label="Contest Corner on Facebook" onClick={e => e.preventDefault()} className="text-base-content/70 hover:text-primary transition-colors"><FaFacebook size={20} /></a>
                        <a href="#" aria-label="Contest Corner on Instagram" onClick={e => e.preventDefault()} className="text-base-content/70 hover:text-rose-400 transition-colors"><FaInstagram size={20} /></a>
                        <a href="#" aria-label="Contest Corner on LinkedIn" onClick={e => e.preventDefault()} className="text-base-content/70 hover:text-primary transition-colors"><FaLinkedinIn size={20} /></a>
                    </div>
                </div>

                {/* Explore */}
                <nav aria-label="Explore">
                    <h6 className="mb-4 text-sm uppercase tracking-wider font-bold text-base-content">Explore</h6>
                    <ul className="space-y-2 text-sm font-medium text-base-content/70">
                        <li><Link to="/allContest" className="hover:text-primary transition-colors">All Contests</Link></li>
                        <li><Link to="/leaderBoard" className="hover:text-primary transition-colors">Leaderboard</Link></li>
                        <li><Link to="/preparation" className="hover:text-primary transition-colors">Preparation</Link></li>
                        <li><Link to="/dashboard" className="hover:text-primary transition-colors">Dashboard</Link></li>
                    </ul>
                </nav>

                {/* For creators */}
                <nav aria-label="For creators">
                    <h6 className="mb-4 text-sm uppercase tracking-wider font-bold text-base-content">For Creators</h6>
                    <ul className="space-y-2 text-sm font-medium text-base-content/70">
                        <li><Link to="/dashboard/addContest" className="hover:text-primary transition-colors">Host a Contest</Link></li>
                        <li><Link to="/dashboard/myCreated" className="hover:text-primary transition-colors">My Contests</Link></li>
                        <li><Link to="/dashboard/contestSubmitted" className="hover:text-primary transition-colors">Review Submissions</Link></li>
                    </ul>
                </nav>

                {/* Legal */}
                <nav aria-label="Legal">
                    <h6 className="mb-4 text-sm uppercase tracking-wider font-bold text-base-content">Legal</h6>
                    <ul className="space-y-2 text-sm font-medium text-base-content/70">
                        <li><a href="#" className="hover:text-primary transition-colors" onClick={e => e.preventDefault()}>Terms of use</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors" onClick={e => e.preventDefault()}>Privacy policy</a></li>
                        <li><a href="#" className="hover:text-primary transition-colors" onClick={e => e.preventDefault()}>Fair play rules</a></li>
                    </ul>
                </nav>
            </div>
            <div className="border-t border-base-300">
                <p className="text-center text-sm py-4 text-base-content/60">
                    © {new Date().getFullYear()} Contest Corner. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
