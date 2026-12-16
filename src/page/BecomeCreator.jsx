import { Link } from "react-router-dom";
import HelmetTitle from "../components/HelmetTitle";
import Container from "../components/shared/Container";
import Spinner from "../components/shared/Spinner";
import useRole from "../hooks/useRole";
import { CreatorApplication } from "./Dashboard/Welcome";

// Entry point for registering as a creator. Requires login (PrivateRoute).
const BecomeCreator = () => {
    const { role, creatorRequest, isLoading } = useRole();

    return (
        <div className="min-h-[calc(100vh-380px)] pb-16">
            <HelmetTitle title="Become a creator" />
            <Container>
                <header className="mt-6 border-b-[1.5px] border-base-content pb-8">
                    <p className="label-mono text-primary">Host contests</p>
                    <h1 className="mt-3 text-5xl font-semibold md:text-6xl">Become a creator.</h1>
                    <p className="mt-3 max-w-2xl text-lg text-base-content/80">Creators publish contests, review entries and pick winners. Send a short application and an admin will review it.</p>
                </header>
                <div className="mt-8 max-w-2xl">
                    {isLoading ? <Spinner fullScreen={false} /> : role === 'creator' || role === 'admin' ? (
                        <div className="border-[1.5px] border-base-content p-5">
                            <p className="font-display text-2xl font-semibold">You can already host contests.</p>
                            <Link to="/dashboard/addContest" className="btn btn-primary mt-4">Create a contest</Link>
                        </div>
                    ) : <CreatorApplication request={creatorRequest} />}
                </div>
            </Container>
        </div>
    );
};

export default BecomeCreator;
