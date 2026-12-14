import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { queryKeys } from "../../../utils/queryKeys";
import toast from "react-hot-toast";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import DashHeader from "../../../components/shared/DashHeader";
import StatusTag from "../../../components/shared/StatusTag";
import { money, formatDate, phaseOf } from "../../../utils/contest";
import SubmissionReview from "../../../components/SubmissionReview";

const ContestSubmitDetails = () => {
    const { id } = useParams();
    const queryClient = useQueryClient();
    const axiosSecure = useAxiosSecure();
    const [filter, setFilter] = useState("all");

    const { data, isLoading, isError, refetch } = useQuery({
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

    const handleDeclareWin = async (submissionId, email, name) => {
        // Declaring a winner is final, so confirm first.
        const { isConfirmed } = await Swal.fire({
            title: "Declare this winner?",
            text: `${name || email} will be announced as the winner. This cannot be undone.`,
            icon: "question",
            showCancelButton: true,
            confirmButtonColor: "var(--accent-red)",
            cancelButtonColor: "var(--ink)",
            confirmButtonText: "Yes, declare",
        });
        if (!isConfirmed) return;
        try {
            // The server takes the winner from the submission itself.
            await mutateAsync({ submissionId });
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message || "Could not declare the winner");
        }
    };

    if (isLoading) {
        return (
            <div>
                <DashboardHelmet title="Contest Submissions" />
                <Spinner fullScreen={false} />
            </div>
        );
    }

    if (isError) return <ErrorState />;

    const contest = data?.contest;
    const submissions = data?.submissions || [];
    const alreadyDeclared = contest?.contestResult === "Declared Winner";
    const canDeclare = phaseOf(contest) === "closed";
    const visibleSubs = filter === "shortlisted" ? submissions.filter((x) => x.shortlisted) : submissions;

    return (
        <div>
            <DashboardHelmet title="Contest Submissions" />
            <DashHeader
                eyebrow="Submissions"
                title={contest?.contestName || "Contest"}
                subtitle={`Prize ${money(contest?.prize)} · ${submissions.length} submission${submissions.length === 1 ? "" : "s"}`}
                aside={
                    <Link to="/dashboard/contestSubmitted" className="hover:text-primary">&larr; All contests</Link>
                }
            />

            <div className="mb-6 flex flex-wrap items-center gap-3">
                {alreadyDeclared ? (
                    <p role="status" className="flex flex-wrap items-center gap-3 border-[1.5px] border-primary px-4 py-3 text-sm font-semibold">
                        <StatusTag tone="solid">Winner declared</StatusTag>
                        {contest?.winnerName} ({contest?.winnerEmail})
                    </p>
                ) : (
                    <>
                        <button onClick={() => refetch()} className="btn btn-outline btn-sm">Refresh</button>
                        {!canDeclare && (
                            <p className="label-mono text-base-content/80">
                                Winner can be declared after the deadline{contest?.deadline ? ` (${formatDate(contest.deadline)})` : ""}
                            </p>
                        )}
                    </>
                )}
            </div>

            {submissions.length > 0 && (
                <div role="group" aria-label="Filter submissions" className="mb-5 flex gap-2">
                    {[["all", "All"], ["shortlisted", "Shortlisted"]].map(([k, label]) => (
                        <button key={k} aria-pressed={filter === k} onClick={() => setFilter(k)} className={`label-mono border-[1.5px] border-base-content px-3 py-2 ${filter === k ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}>
                            {label} <span className={filter === k ? "text-primary" : "text-base-content/75"}>{k === "all" ? submissions.length : submissions.filter((x) => x.shortlisted).length}</span>
                        </button>
                    ))}
                </div>
            )}

            {submissions.length === 0 ? (
                <div className="border-[1.5px] border-dashed border-base-content/50 p-10">
                    <p className="font-display text-2xl font-semibold">No submissions yet.</p>
                    <p className="mt-2 text-base-content/80">Check back after participants have entered their tasks.</p>
                </div>
            ) : (
                <ul className="space-y-5">
                    {visibleSubs.map((item) => (
                        <li key={item._id} className={`border-[1.5px] border-base-content p-5 ${item?.winnerEmail ? "shadow-hard" : ""}`}>
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="flex min-w-0 items-center gap-3">
                                    {item?.participantImg && (
                                        <img src={item.participantImg} alt="" className="h-10 w-10 shrink-0 rounded-full border-[1.5px] border-base-content object-cover" />
                                    )}
                                    <div className="min-w-0">
                                        <h2 className="truncate text-xl font-semibold">{item?.participantName || "Participant"}</h2>
                                        <p className="label-mono truncate text-base-content/75">{item?.participantEmail}</p>
                                    </div>
                                </div>
                                {item?.winnerEmail && <StatusTag tone="solid">Winner</StatusTag>}
                            </div>

                            <p className="mt-4 whitespace-pre-line border-l-4 border-base-content/30 bg-base-200 p-4 leading-relaxed">
                                {item?.answer}
                            </p>
                            {item?.links?.length > 0 && (
                                <ul className="mt-3 space-y-1">
                                    {item.links.map((l) => (
                                        <li key={l}><a href={l} target="_blank" rel="noopener noreferrer nofollow" className="label-mono break-all text-primary underline underline-offset-4">{l}</a></li>
                                    ))}
                                </ul>
                            )}
                            {item?.images?.length > 0 && (
                                <ul className="mt-3 flex flex-wrap gap-2">
                                    {item.images.map((url) => (
                                        <li key={url}><a href={url} target="_blank" rel="noopener noreferrer"><img src={url} alt="Attachment" className="h-24 w-24 border-[1.5px] border-base-content object-cover" /></a></li>
                                    ))}
                                </ul>
                            )}
                            <p className="label-mono mt-3 text-base-content/70">
                                Submitted {formatDate(item?.submittedAt, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                {item?.revision > 1 && ` · edited ${item.revision - 1}×`}
                            </p>
                            <SubmissionReview item={item} onSaved={refetch} />

                            {!item?.winnerEmail && (
                                <div className="mt-4 flex justify-end">
                                    <button
                                        disabled={isPending || alreadyDeclared || !canDeclare}
                                        onClick={() =>
                                            handleDeclareWin(item?._id, item?.participantEmail, item?.participantName)
                                        }
                                        className="btn btn-primary btn-sm disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        {isPending ? "Declaring…" : "Declare winner"}
                                    </button>
                                </div>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default ContestSubmitDetails;
