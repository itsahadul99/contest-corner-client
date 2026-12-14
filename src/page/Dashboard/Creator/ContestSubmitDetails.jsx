import { useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { queryKeys } from "../../../utils/queryKeys";
import toast from "react-hot-toast";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";

const ContestSubmitDetails = () => {
    const { id } = useParams();
    const queryClient = useQueryClient();
    const axiosSecure = useAxiosSecure();

    const { data, isLoading, refetch } = useQuery({
        queryKey: queryKeys.contestSubmissions(id),
        enabled: !!id,
        queryFn: async () => {
            const { data } = await axiosSecure.get(`/contestSubmitDetails/${id}`);
            return data;
        },
    });

    const { mutateAsync, isPending } = useMutation({
        mutationFn: async (updateData) => {
            const { data } = await axiosSecure.patch(`/declareWin?id=${id}`, updateData);
            return data;
        },
        onSuccess: () => {
            toast.success("Winner declared for this contest");
            queryClient.invalidateQueries({ queryKey: queryKeys.contestSubmissions(id) });
            queryClient.invalidateQueries({ queryKey: queryKeys.submittedTasks() });
            queryClient.invalidateQueries({ queryKey: queryKeys.latestWinner() });
            queryClient.invalidateQueries({ queryKey: queryKeys.leaderBoard() });
            queryClient.invalidateQueries({ queryKey: queryKeys.contests.all });
        },
    });

    const handleDeclareWin = async (submissionId, email, name, image) => {
        try {
            await mutateAsync({
                submissionId,
                winnerEmail: email,
                winnerName: name,
                winnerImg: image || "",
            });
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message || "Could not declare the winner");
        }
    };

    if (isLoading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <DashboardHelmet title="Contest Submissions" />
                <Spinner fullScreen={false} />
            </div>
        );
    }

    const contest = data?.contest;
    const submissions = data?.submissions || [];
    const alreadyDeclared = contest?.contestResult === "Declared Winner";

    return (
        <div className="space-y-6 py-6">
            <DashboardHelmet title="Contest Submissions" />
            <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">{contest?.contestName || "Contest"}</h1>
                    <p className="text-sm text-base-content/60">
                        Prize: <span className="font-semibold text-primary">{contest?.prize}</span>
                        {" · "}
                        {submissions.length} submission{submissions.length === 1 ? "" : "s"}
                    </p>
                </div>
                {!alreadyDeclared && (
                    <button onClick={() => refetch()} className="btn btn-outline btn-sm rounded-btn">
                        Refresh
                    </button>
                )}
            </div>

            {alreadyDeclared && (
                <div role="status" className="flex flex-wrap items-center gap-3 rounded-card bg-success/10 px-4 py-3 text-sm font-semibold text-success ring-1 ring-success/30">
                    <span aria-hidden="true" className="text-lg">🏆</span>
                    Winner declared: {contest?.winnerName} ({contest?.winnerEmail})
                </div>
            )}

            {submissions.length === 0 ? (
                <p className="py-12 text-center font-medium text-base-content/60">No submissions yet for this contest.</p>
            ) : (
                <div className="space-y-4">
                    {submissions.map((item) => (
                        <article key={item._id} className="rounded-card bg-base-100 p-5 ring-1 ring-base-300 shadow-soft">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h2 className="font-display text-base font-bold md:text-lg">
                                        {item?.participantImg && (
                                            <img
                                                src={item.participantImg}
                                                alt=""
                                                aria-hidden="true"
                                                className="mr-2 inline h-8 w-8 rounded-full object-cover align-middle ring-1 ring-base-300"
                                            />
                                        )}
                                        {item?.participantName || "Participant"}
                                    </h2>
                                    <p className="text-xs text-base-content/50 md:text-sm">{item?.participantEmail}</p>
                                </div>
                                {item?.winnerEmail && (
                                    <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-bold text-success">✓ Winner</span>
                                )}
                            </div>

                            <p className="mt-3 rounded-xl bg-base-200 p-4 text-sm leading-relaxed text-base-content/80 md:text-base">
                                {item?.answer}
                            </p>

                            {!item?.winnerEmail && (
                                <div className="mt-4 flex justify-end">
                                    <button
                                        disabled={isPending || alreadyDeclared}
                                        onClick={() =>
                                            handleDeclareWin(item?._id, item?.participantEmail, item?.participantName, item?.participantImg)
                                        }
                                        className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:bg-base-300 disabled:text-base-content/40"
                                    >
                                        {isPending ? "Declaring…" : "Declare winner"}
                                    </button>
                                </div>
                            )}
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};

export default ContestSubmitDetails;
