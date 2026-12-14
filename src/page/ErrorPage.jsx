import { Link, useRouteError } from "react-router-dom";
import HelmetTitle from "../components/HelmetTitle";

const ErrorPage = () => {
    const err = useRouteError();
    const status = err?.status && err.status !== 404 ? err.status : 404;
    return (
        <main className="flex min-h-screen flex-col justify-between bg-base-100 px-6 py-8 md:px-12">
            <HelmetTitle title={`${status} — Not Found`} />
            <Link to="/" className="label-mono self-start border-b-[1.5px] border-base-content pb-1">Contest Corner</Link>
            <div>
                <p className="label-mono text-primary">Error {status}</p>
                <h1 className="font-display text-[8rem] font-semibold leading-[0.85] sm:text-[12rem] md:text-[16rem]">{status}</h1>
                <p className="mt-6 max-w-xl font-display text-3xl font-semibold leading-tight md:text-5xl">This page wandered off the press.</p>
                <p className="mt-4 max-w-md text-base-content/80">The link may be broken, or the page may have moved. Head back and find a contest worth entering.</p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <Link to="/" className="btn btn-primary">Back to home</Link>
                    <Link to="/allContest" className="btn btn-outline">Browse contests</Link>
                </div>
            </div>
            <p className="label-mono border-t-[1.5px] border-base-content pt-3 text-base-content/75">Page not found</p>
        </main>
    );
};

export default ErrorPage;
