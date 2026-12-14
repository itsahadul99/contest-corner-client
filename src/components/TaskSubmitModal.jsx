/* eslint-disable react/prop-types */
import { Dialog, Transition, TransitionChild, DialogPanel, DialogTitle } from "@headlessui/react";
import { Fragment, useState } from "react";
import { imageUpload } from "../utils";
import { formatDate } from "../utils/contest";
import { useQueryClient } from "@tanstack/react-query";
import useAuth from "../hooks/useAuth";
import useAxiosSecure from "../hooks/useAxiosSecure";
import toast from "react-hot-toast";
import { queryKeys } from "../utils/queryKeys";

const MAX_LINKS = 3;
const MAX_IMAGES = 3;
const isUrl = (v) => { try { const u = new URL(v); return u.protocol === "https:" || u.protocol === "http:"; } catch { return false; } };

// One submission per person. Submitting again before the deadline edits it.
const TaskSubmitModal = ({ setModalOpen, isOpen, contest }) => {
    const { user } = useAuth();
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const existing = contest?.submission;
    const [answer, setAnswer] = useState(existing?.answer || "");
    const [links, setLinks] = useState(existing?.links?.length ? existing.links : [""]);
    const [images, setImages] = useState(existing?.images || []);
    const [uploading, setUploading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState("");

    const addImages = async (files) => {
        const room = MAX_IMAGES - images.length;
        const picked = Array.from(files || []).slice(0, room);
        if (!picked.length) return;
        if (picked.some((f) => !f.type.startsWith("image/") || f.size > 5 * 1024 * 1024)) {
            setServerError("Attachments must be images under 5 MB.");
            return;
        }
        setUploading(true);
        setServerError("");
        try {
            const urls = await Promise.all(picked.map((f) => imageUpload(f)));
            setImages((prev) => [...prev, ...urls]);
        } catch {
            setServerError("Image upload failed. Try again.");
        } finally {
            setUploading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!answer.trim()) {
            setServerError("Please write an answer before submitting.");
            return;
        }
        const cleanLinks = links.map((l) => l.trim()).filter(Boolean);
        const bad = cleanLinks.find((l) => !isUrl(l));
        if (bad) {
            setServerError(`"${bad.slice(0, 40)}" is not a valid link. Start it with https://`);
            return;
        }
        setSubmitting(true);
        setServerError("");
        try {
            const { data } = await axiosSecure.post("/submittedTask", {
                contestId: contest?.contestId,
                answer: answer.trim(),
                links: cleanLinks,
                images,
            });
            if (data.saved) {
                queryClient.invalidateQueries({ queryKey: queryKeys.submittedTasks() });
                queryClient.invalidateQueries({ queryKey: queryKeys.payments(user?.email) });
                toast.success(data.updated ? "Submission updated" : "Submitted. Good luck!");
                setModalOpen(false);
            }
        } catch (err) {
            setServerError(err?.response?.data?.message || err?.message || "Could not submit your task. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const close = () => {
        if (submitting || uploading) return;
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
                            <DialogPanel className="w-full max-w-lg transform overflow-hidden border-[1.5px] border-base-content bg-base-100 p-6 text-left align-middle shadow-hard transition-all">
                                <DialogTitle as="h3" className="font-display text-2xl font-semibold text-base-content">
                                    {existing ? "Edit your submission" : "Submit your entry"}
                                </DialogTitle>
                                <div className="mt-4">
                                    <p className="border-l-4 border-primary bg-base-200 px-4 py-3 text-sm">
                                        <span className="label-mono mr-1 text-primary">Task</span>{" "}
                                        <span className="text-base-content/85">{contest?.taskSubmited || contest?.task}</span>
                                    </p>
                                    {contest?.contest?.deadline && (
                                        <p className="label-mono mt-3 text-base-content/80">
                                            You can edit until {formatDate(contest.contest.deadline, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                                        </p>
                                    )}
                                    {existing?.feedback && (
                                        <p className="mt-3 border-l-4 border-base-content p-3 text-sm"><span className="label-mono block text-base-content/75">Creator feedback</span>{existing.feedback}</p>
                                    )}
                                    <form onSubmit={handleSubmit} className="mt-4 space-y-5">
                                        <div>
                                            <label htmlFor="task-answer" className="label-mono mb-1.5 block text-base-content/80">Your answer</label>
                                            <textarea
                                                id="task-answer" rows={6} maxLength={2000} value={answer}
                                                onChange={(e) => setAnswer(e.target.value)}
                                                className="textarea w-full p-4 text-sm" placeholder="Write your entry here"
                                            />
                                            <p className="label-mono mt-1 text-right text-base-content/75">{answer.length}/2000</p>
                                        </div>

                                        <fieldset>
                                            <legend className="label-mono mb-1.5 text-base-content/80">Links (optional, up to {MAX_LINKS})</legend>
                                            <div className="space-y-2">
                                                {links.map((l, i) => (
                                                    <div key={i} className="flex gap-2">
                                                        <input
                                                            type="url" value={l} aria-label={`Link ${i + 1}`}
                                                            onChange={(e) => setLinks(links.map((x, j) => (j === i ? e.target.value : x)))}
                                                            className="input input-sm w-full" placeholder="https://"
                                                        />
                                                        {links.length > 1 && (
                                                            <button type="button" onClick={() => setLinks(links.filter((_, j) => j !== i))} className="btn btn-outline btn-sm" aria-label={`Remove link ${i + 1}`}>×</button>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                            {links.length < MAX_LINKS && (
                                                <button type="button" onClick={() => setLinks([...links, ""])} className="label-mono mt-2 underline underline-offset-4">+ Add link</button>
                                            )}
                                        </fieldset>

                                        <div>
                                            <p className="label-mono mb-1.5 text-base-content/80">Images (optional, up to {MAX_IMAGES})</p>
                                            {images.length > 0 && (
                                                <ul className="mb-2 flex flex-wrap gap-2">
                                                    {images.map((url) => (
                                                        <li key={url} className="relative h-20 w-20 border-[1.5px] border-base-content">
                                                            <img src={url} alt="" className="h-full w-full object-cover" />
                                                            <button type="button" onClick={() => setImages(images.filter((x) => x !== url))} className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center border-[1.5px] border-base-content bg-base-100 text-xs" aria-label="Remove image">×</button>
                                                        </li>
                                                    ))}
                                                </ul>
                                            )}
                                            {images.length < MAX_IMAGES && (
                                                <input type="file" accept="image/*" multiple disabled={uploading} onChange={(e) => { addImages(e.target.files); e.target.value = ""; }} className="file-input file-input-sm w-full" aria-label="Add images" />
                                            )}
                                            {uploading && <p className="label-mono mt-1 text-base-content/80">Uploading…</p>}
                                        </div>

                                        {serverError && <p role="alert" className="text-sm font-medium text-error">{serverError}</p>}
                                        <div className="flex justify-end gap-3">
                                            <button type="button" disabled={submitting || uploading} onClick={close} className="btn btn-outline btn-sm">Cancel</button>
                                            <button type="submit" disabled={submitting || uploading} className="btn btn-primary btn-sm disabled:cursor-not-allowed">
                                                {submitting ? "Saving…" : existing ? "Update submission" : "Submit"}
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
