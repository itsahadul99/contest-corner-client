import Swal from "sweetalert2";
import toast from "react-hot-toast";

// Shared "cancel contest" flow for creators and admins. Cancelling refunds
// every entry fee through Stripe, so it asks for a reason and a clear confirm.
export const cancelContest = async (axiosSecure, contest, onDone) => {
    const entries = contest?.participation || 0;
    const { value, isConfirmed } = await Swal.fire({
        title: "Cancel this contest?",
        html: `<p style="margin-bottom:.5rem">${entries ? `All <b>${entries}</b> entr${entries === 1 ? "y" : "ies"} will be refunded.` : "Nobody has entered yet."} This cannot be undone.</p>`,
        input: "textarea",
        inputPlaceholder: "Reason shown to participants (at least 10 characters)",
        inputAttributes: { maxlength: 500, "aria-label": "Reason for cancelling" },
        showCancelButton: true,
        confirmButtonText: "Cancel contest & refund",
        cancelButtonText: "Keep it",
        confirmButtonColor: "var(--accent-red)",
        cancelButtonColor: "var(--ink)",
        inputValidator: (v) => (!v || v.trim().length < 10 ? "Please write at least 10 characters." : undefined),
    });
    if (!isConfirmed) return;
    try {
        const { data } = await axiosSecure.post(`/contests/${contest._id}/cancel`, { reason: value.trim() });
        if (data.failed?.length) {
            toast.error(`${data.refunded} refunded, ${data.failed.length} failed. Run Cancel again to retry the failed ones.`, { duration: 7000 });
        } else {
            toast.success(data.refunded ? `Cancelled. ${data.refunded} refund${data.refunded === 1 ? "" : "s"} issued.` : "Contest cancelled");
        }
        onDone?.();
    } catch (err) {
        toast.error(err?.response?.data?.message || "Could not cancel the contest");
    }
};
