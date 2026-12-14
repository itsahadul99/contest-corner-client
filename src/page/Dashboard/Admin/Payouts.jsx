import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import ErrorState from "../../../components/shared/ErrorState";
import DashHeader from "../../../components/shared/DashHeader";
import StatusTag from "../../../components/shared/StatusTag";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import { queryKeys } from "../../../utils/queryKeys";
import { formatDate, money } from "../../../utils/contest";

const Payouts = () => {
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const [tab, setTab] = useState("pending");
    const { data: payouts = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.payouts(),
        queryFn: async () => (await axiosSecure.get("/payouts")).data,
    });
    const pending = payouts.filter(p => p.status === "pending");
    const visible = payouts.filter(p => p.status === tab);
    const owed = pending.reduce((n, p) => n + (Number(p.amount) || 0), 0);

    const markPaid = async (p) => {
        const { value, isConfirmed } = await Swal.fire({
            title: `Mark ${money(p.amount)} as paid?`,
            text: `Send the prize to ${p.winnerName || p.winnerEmail} first, then record how you paid.`,
            input: "text",
            inputPlaceholder: "Reference, e.g. bank transfer ID",
            inputAttributes: { maxlength: 100, "aria-label": "Payment reference" },
            showCancelButton: true,
            confirmButtonText: "Mark as paid",
            confirmButtonColor: "var(--accent-red)",
            cancelButtonColor: "var(--ink)",
            inputValidator: (v) => (!v || v.trim().length < 3 ? "Enter a reference (at least 3 characters)." : undefined),
        });
        if (!isConfirmed) return;
        try {
            await axiosSecure.patch(`/payouts/${p._id}/paid`, { reference: value.trim() });
            toast.success("Payout recorded");
            queryClient.invalidateQueries({ queryKey: ["payouts"] });
            queryClient.invalidateQueries({ queryKey: ["stats"] });
        } catch (err) {
            toast.error(err?.response?.data?.message || "Could not record the payout");
        }
    };

    return (
        <div>
            <DashboardHelmet title="Payouts" />
            <DashHeader eyebrow="Admin" title="Winner payouts" subtitle="Prizes are paid outside the app. Record each payment here so winners can see it." aside={pending.length ? `${money(owed)} owed` : "All paid"} />

            {isLoading ? <Spinner fullScreen={false} /> : isError ? <ErrorState /> : (
                <>
                    <div role="group" aria-label="Filter payouts" className="mb-5 flex gap-2">
                        {[["pending", "To pay"], ["paid", "Paid"]].map(([k, label]) => (
                            <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)} className={`label-mono border-[1.5px] border-base-content px-3 py-2 ${tab === k ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}>
                                {label} <span className={tab === k ? "text-primary" : "text-base-content/75"}>{payouts.filter(p => p.status === k).length}</span>
                            </button>
                        ))}
                    </div>
                    {visible.length === 0 ? (
                        <p className="border-[1.5px] border-dashed border-base-content p-10 text-base-content/80">{tab === "pending" ? "No prizes waiting to be paid." : "No payouts recorded yet."}</p>
                    ) : (
                        <div className="overflow-x-auto border-[1.5px] border-base-content">
                            <table className="table">
                                <thead><tr><th>Winner</th><th>Contest</th><th>Prize</th><th>{tab === "paid" ? "Paid" : "Declared"}</th><th /></tr></thead>
                                <tbody>
                                    {visible.map(p => (
                                        <tr key={p._id}>
                                            <td><p className="font-semibold">{p.winnerName}</p><p className="text-sm text-base-content/80">{p.winnerEmail}</p></td>
                                            <td>{p.contestName}</td>
                                            <td className="font-display text-2xl font-semibold text-primary">{money(p.amount)}</td>
                                            <td className="label-mono">{formatDate(tab === "paid" ? p.paidAt : p.createdAt)}{tab === "paid" && <span className="block text-base-content/75">ref {p.reference}</span>}</td>
                                            <td className="text-right">{p.status === "pending" ? <button onClick={() => markPaid(p)} className="btn btn-primary btn-xs">Mark paid</button> : <StatusTag tone="success">Paid</StatusTag>}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Payouts;
