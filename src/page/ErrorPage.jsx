import { Link } from "react-router-dom";
import HelmetTitle from "../components/HelmetTitle";

const ErrorPage = () => {
    return (
        <div className="flex flex-col justify-center items-center min-h-screen gap-5 bg-base-100 px-4 text-center">
            <HelmetTitle title="404 — Not Found" />
            <p className="text-7xl md:text-8xl font-black font-display text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">404</p>
            <h1 className="text-xl md:text-2xl font-bold text-base-content">This page wandered off</h1>
            <p className="text-base-content/60 font-medium max-w-md">
                The link may be broken, or the page may have moved. Let&apos;s get you back to the contests.
            </p>
            <Link
                to="/"
                className="mt-2 inline-flex items-center gap-2 rounded-btn bg-primary px-6 py-3 font-bold text-primary-content hover:bg-secondary transition-colors duration-200"
            >
                ← Back to Home
            </Link>
        </div>
    );
};

export default ErrorPage;
