import { Dialog, Transition, TransitionChild, DialogPanel, DialogTitle } from "@headlessui/react";
import { Fragment, useState } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../hooks/useAxiosSecure";
import { queryKeys } from "../utils/queryKeys";

// eslint-disable-next-line react/prop-types
const CommentModal = ({ setModalOpen, isOpen, id }) => {
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const comment = e.target.comment.value.trim();
        if (!comment) {
            toast.error("Please write a comment first");
            return;
        }
        const updateContest = { comment };
        setSaving(true);
        try {
            const { data } = await axiosSecure.patch(`/contests/update/${id}`, updateContest);
            if (data.modifiedCount > 0) {
                setModalOpen(false);
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.root });
                toast.success("Added a comment for this contest successfully");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || "Could not save the comment");
        } finally {
            setSaving(false);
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
                    <div className="fixed inset-0 bg-base-content/60" />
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
                            <DialogPanel className="w-full max-w-md transform overflow-hidden border-[1.5px] border-base-content bg-base-100 p-6 text-left align-middle shadow-hard transition-all">
                                <DialogTitle as="h3" className="font-display text-2xl font-semibold text-base-content">
                                    Add a note
                                </DialogTitle>
                                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                                    <div>
                                        <label htmlFor="comment-text" className="label-mono mb-1.5 block text-base-content/70">
                                            Note to the creator
                                        </label>
                                        <textarea
                                            id="comment-text"
                                            name="comment"
                                            rows={4}
                                            className="textarea w-full p-4 text-sm"
                                            placeholder="Write a note explaining your decision…"
                                        />
                                    </div>
                                    <div className="flex justify-end gap-3">
                                        <button type="button" onClick={() => setModalOpen(false)} className="btn btn-outline btn-sm">
                                            Cancel
                                        </button>
                                        <button type="submit" disabled={saving} className="btn btn-primary btn-sm disabled:cursor-not-allowed">
                                            {saving ? "Saving…" : "Submit comment"}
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
