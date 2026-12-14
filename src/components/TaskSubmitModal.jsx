/* eslint-disable react/prop-types */
import { Dialog, Transition, TransitionChild, DialogPanel, DialogTitle } from "@headlessui/react";
import { Fragment, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import useAuth from "../hooks/useAuth";
import useAxiosSecure from "../hooks/useAxiosSecure";
import toast from "react-hot-toast";
import { queryKeys } from "../utils/queryKeys";

const TaskSubmitModal = ({ setModalOpen, isOpen, contest }) => {
    const { user } = useAuth();
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const [answer, setAnswer] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!answer.trim()) {
            setServerError("Please write an answer before submitting.");
            return;
        }
        setSubmitting(true);
        setServerError("");
        try {
            const submittedData = {
                answer: answer.trim(),
                contestId: contest?.contestId,
                contestName: contest?.contestName,
                prize: contest?.prize,
                participantName: user?.displayName,
                participantImg: user?.photoURL,
            };
            const { data } = await axiosSecure.post("/submittedTask", submittedData);
            if (data.insertedId) {
                // Refresh the creator's "see submissions" list + admin review.
                queryClient.invalidateQueries({ queryKey: queryKeys.submittedTasks() });
                toast.success("Task submitted. Wait for the winner declaration.");
                setAnswer("");
                setModalOpen(false);
            }
        } catch (err) {
            setServerError(err?.response?.data?.message || err?.message || "Could not submit your task. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const close = () => {
        if (submitting) return;
        setServerError("");
        setModalOpen(false);
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={close}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4">
                        <TransitionChild
                            as={Fragment}
                            enter="ease-out duration-300"
                            enterFrom="opacity-0 scale-95"
                            enterTo="opacity-100 scale-100"
                            leave="ease-in duration-200"
                            leaveFrom="opacity-100 scale-100"
                            leaveTo="opacity-0 scale-95"
                        >
                            <DialogPanel className="w-full max-w-md transform overflow-hidden rounded-card bg-base-100 p-6 text-left align-middle shadow-soft-lg ring-1 ring-base-300 transition-all">
                                <DialogTitle as="h3" className="text-center font-display text-lg font-bold leading-6 text-base-content">
                                    Write your answer
                                </DialogTitle>
                                <div className="mt-4">
                                    <p className="rounded-xl bg-base-200 px-4 py-3 text-sm">
                                        <span className="font-bold">Your Task:</span>{" "}
                                        <span className="text-base-content/75">{contest?.taskSubmited || contest?.task}</span>
                                    </p>
                                    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                                        <div>
                                            <label htmlFor="task-answer" className="sr-only">
                                                Your answer
                                            </label>
                                            <textarea
                                                id="task-answer"
                                                rows={5}
                                                maxLength={500}
                                                value={answer}
                                                onChange={(e) => setAnswer(e.target.value)}
                                                className="w-full rounded-btn bg-base-200 p-4 text-sm text-base-content ring-1 ring-base-300 placeholder:text-base-content/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                                placeholder="Write your answer here (max 500 characters)"
                                            />
                                            <p className="mt-1 text-right text-xs text-base-content/40">{answer.length}/500</p>
                                        </div>
                                        {serverError && <p role="alert" className="text-sm font-medium text-error">{serverError}</p>}
                                        <div className="flex justify-end gap-3">
                                            <button
                                                type="button"
                                                disabled={submitting}
                                                onClick={close}
                                                className="btn btn-ghost btn-sm text-base-content/70 hover:bg-base-200"
                                            >
                                                Cancel
                                            </button>
                                            <button type="submit" disabled={submitting} className="btn btn-primary btn-sm disabled:cursor-not-allowed">
                                                {submitting ? "Submitting…" : "Submit Task"}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

export default TaskSubmitModal;
