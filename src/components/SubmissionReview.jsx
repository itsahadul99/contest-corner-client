/* eslint-disable react/prop-types */
import { useState } from "react";
import toast from "react-hot-toast";
import useAxiosSecure from "../hooks/useAxiosSecure";

// Creator/admin controls on one submission: shortlist + private-to-entrant feedback.
const SubmissionReview = ({ item, onSaved }) => {
    const axiosSecure = useAxiosSecure();
    const [feedback, setFeedback] = useState(item.feedback || "");
    const [busy, setBusy] = useState(false);

    const save = async (body, message) => {
        setBusy(true);
        try {
            await axiosSecure.patch(`/submissions/${item._id}/review`, body);
            toast.success(message);
            onSaved?.();
        } catch (err) {
            toast.error(err?.response?.data?.message || "Could not save");
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="mt-4 border-t border-base-content pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor={`fb-${item._id}`} className="label-mono text-base-content/80">Feedback for this entrant</label>
                <button
                    type="button" disabled={busy} aria-pressed={!!item.shortlisted}
                    onClick={() => save({ shortlisted: !item.shortlisted }, item.shortlisted ? "Removed from shortlist" : "Shortlisted")}
                    className={`label-mono border-[1.5px] border-base-content px-2.5 py-1.5 ${item.shortlisted ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}
                >
                    {item.shortlisted ? "★ Shortlisted" : "☆ Shortlist"}
                </button>
            </div>
            <textarea
                id={`fb-${item._id}`} rows={2} maxLength={500} value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="textarea mt-2 w-full text-sm" placeholder="What worked, what to improve. The entrant sees this."
            />
            <div className="mt-2 flex justify-end">
                <button
                    type="button" disabled={busy || feedback.trim() === (item.feedback || "")}
                    onClick={() => save({ feedback }, "Feedback saved")}
                    className="btn btn-outline btn-xs disabled:opacity-40"
                >
                    Save feedback
                </button>
            </div>
        </div>
    );
};

export default SubmissionReview;
