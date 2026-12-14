import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import HelmetTitle from "../../components/HelmetTitle";
import ContestCard from "../../components/ContestCard";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";

const SavedContests = () => {
    const { user } = useAuth()
    const axiosSecure = useAxiosSecure()
    const { data: contests = [], isLoading, isError } = useQuery({
        queryKey: ['saved', 'list', user?.email],
        enabled: !!user?.email,
        queryFn: async () => (await axiosSecure.get('/saved')).data,
    })

    return (
        <div>
            <HelmetTitle title="Saved contests" />
            <header className="mb-8 border-b-[1.5px] border-base-content pb-6">
                <p className="label-mono text-primary">Bookmarks</p>
                <h1 className="mt-2 text-5xl font-semibold md:text-6xl">Saved contests</h1>
            </header>
            {isLoading ? <Spinner fullScreen={false} /> : isError ? <ErrorState message="Could not load your saved contests." /> : contests.length === 0 ? (
                <div className="border-[1.5px] border-dashed border-base-content p-10">
                    <p className="font-display text-3xl font-semibold">Nothing saved yet.</p>
                    <p className="mt-2 max-w-md text-base-content/80">Tap the bookmark on any contest to keep it here for later.</p>
                    <Link to="/allContest" className="btn btn-primary mt-6">Browse contests</Link>
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                    {contests.map(c => <ContestCard key={c._id} contest={c} />)}
                </div>
            )}
        </div>
    );
};

export default SavedContests;
