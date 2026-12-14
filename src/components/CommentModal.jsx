import { Dialog, Transition, TransitionChild, DialogPanel, DialogTitle } from "@headlessui/react";
import { Fragment } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../hooks/useAxiosSecure";
import { queryKeys } from "../utils/queryKeys";

// eslint-disable-next-line react/prop-types
const CommentModal = ({ setModalOpen, isOpen, id }) => {
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const comment = e.target.comment.value.trim();
        if (!comment) {
            toast.error("Please write a comment first");
            return;
        }
        const updateContest = { comment };
        try {
            const { data } = await axiosSecure.patch(`/contests/update/${id}`, updateContest);
            if (data.modifiedCount > 0) {
                setModalOpen(false);
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.root });
                toast.success("Added a comment for this contest successfully");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Could not save the comment");
        }
    };

    return (
        <Transition appear show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={() => setModalOpen(false)}>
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
                                    Write a comment
                                </DialogTitle>
                                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                                    <div>
                                        <label htmlFor="comment-text" className="sr-only">
                                            Comment
                                        </label>
                                        <textarea
                                            id="comment-text"
                                            name="comment"
                                            rows={4}
                                            className="w-full rounded-btn bg-base-200 p-4 text-sm text-base-content ring-1 ring-base-300 placeholder:text-base-content/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                                            placeholder="Write a note explaining your decision…"
                                        />
                                    </div>
                                    <div className="flex justify-end gap-3">
                                        <button type="button" onClick={() => setModalOpen(false)} className="btn btn-ghost btn-sm text-base-content/70 hover:bg-base-200">
                                            Cancel
                                        </button>
                                        <button type="submit" className="btn btn-primary btn-sm">
                                            Submit Comment
                                        </button>
                                    </div>
                                </form>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

export default CommentModal;
