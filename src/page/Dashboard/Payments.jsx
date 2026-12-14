/* eslint-disable react/prop-types */
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import DashboardHelmet from "../../components/DashboardHelmet";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import DashHeader from "../../components/shared/DashHeader";
import StatusTag from "../../components/shared/StatusTag";
import useAuth from "../../hooks/useAuth";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import { queryKeys } from "../../utils/queryKeys";
import { formatDate, isFree, money } from "../../utils/contest";

const receiptNo = p => p.receiptNo || `CC-${String(p._id).slice(-8).toUpperCase()}`;

// Printable receipt. The rest of the app is hidden while printing (see the
// print rules in index.css), so "Print / save as PDF" gives a clean page.
const Receipt = ({ payment, user, onClose }) => (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-base-content/60 p-4 print:static print:bg-transparent print:p-0" role="dialog" aria-modal="true" aria-label="Receipt">
        <article id="receipt" className="my-8 w-full max-w-lg border-[1.5px] border-base-content bg-base-100 p-8 print:my-0 print:border-0">
            <p className="font-display text-3xl font-semibold">Contest<span className="text-primary">.</span>Corner</p>
            <p className="label-mono mt-1 text-base-content/75">Entry receipt</p>
            <dl className="mt-8 divide-y divide-base-content/30 border-y-[1.5px] border-base-content text-sm">
                {[
                    ["Receipt no.", receiptNo(payment)],
                    ["Date", formatDate(payment.date, { year: "numeric", month: "long", day: "numeric" })],
                    ["Billed to", `${payment.participantName || user?.displayName || ""} · ${payment.participantEmail}`],
                    ["Contest", payment.contestName],
                    ["Payment reference", payment.transactionId === "FREE" ? "Free entry" : payment.transactionId],
                    ["Status", payment.status === "Refunded" ? `Refunded${payment.refundedAt ? " on " + formatDate(payment.refundedAt) : ""}` : "Paid"],
                ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-6 py-2.5"><dt className="label-mono text-base-content/75">{k}</dt><dd className="text-right font-semibold break-all">{v}</dd></div>
                ))}
            </dl>
            <p className="mt-6 flex items-baseline justify-between">
                <span className="label-mono">Amount</span>
                <span className="font-display text-4xl font-semibold">{money(payment.entryFee)}</span>
            </p>
            <div className="mt-8 flex justify-end gap-3 print:hidden">
                <button onClick={onClose} className="btn btn-outline btn-sm">Close</button>
                <button onClick={() => window.print()} className="btn btn-primary btn-sm">Print / save as PDF</button>
            </div>
        </article>
    </div>
);

const Payments = () => {
    const { user } = useAuth();
    const axiosSecure = useAxiosSecure();
    const [open, setOpen] = useState(null);
    const { data: payments = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.payments(user?.email),
        enabled: !!user?.email,
        queryFn: async () => (await axiosSecure.get(`/payments/${encodeURIComponent(user?.email)}`)).data,
    });
    const paid = payments.filter(p => p.status === "Success").reduce((n, p) => n + (Number(p.entryFee) || 0), 0);
    const refunded = payments.filter(p => p.status === "Refunded").reduce((n, p) => n + (Number(p.entryFee) || 0), 0);

    return (
        <div>
            <DashboardHelmet title="Payments" />
            <DashHeader eyebrow="Account" title="Payments & receipts" subtitle="Every entry you have paid for, with a receipt you can print or save." aside={`${isLoading ? "…" : payments.length} entries`} />

            {isLoading ? <Spinner fullScreen={false} /> : isError ? <ErrorState /> : payments.length === 0 ? (
                <div className="border-[1.5px] border-dashed border-base-content p-10">
                    <p className="font-display text-2xl font-semibold">No payments yet.</p>
                    <Link to="/allContest" className="btn btn-primary mt-5">Browse contests</Link>
                </div>
            ) : (
                <>
                    <div className="mb-6 grid gap-4 sm:grid-cols-2">
                        <div className="border-[1.5px] border-base-content p-5"><p className="label-mono text-base-content/75">Total paid</p><p className="mt-2 font-display text-5xl font-semibold">{money(paid)}</p></div>
                        <div className="border-[1.5px] border-base-content p-5"><p className="label-mono text-base-content/75">Refunded</p><p className="mt-2 font-display text-5xl font-semibold">{money(refunded)}</p></div>
                    </div>
                    <div className="overflow-x-auto border-[1.5px] border-base-content">
                        <table className="table">
                            <thead><tr><th>Date</th><th>Contest</th><th>Receipt</th><th>Amount</th><th>Status</th><th /></tr></thead>
                            <tbody>
                                {payments.map(p => (
                                    <tr key={p._id}>
                                        <td className="label-mono whitespace-nowrap">{formatDate(p.date)}</td>
                                        <td className="font-semibold">{p.contestName}</td>
                                        <td className="label-mono text-base-content/80">{receiptNo(p)}</td>
                                        <td className="font-semibold">{isFree(p) ? "Free" : money(p.entryFee)}</td>
                                        <td><StatusTag tone={p.status === "Refunded" ? "muted" : "success"}>{p.status === "Refunded" ? "Refunded" : "Paid"}</StatusTag></td>
                                        <td className="text-right"><button onClick={() => setOpen(p)} className="btn btn-outline btn-xs">Receipt</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
            {open && <Receipt payment={open} user={user} onClose={() => setOpen(null)} />}
        </div>
    );
};

export default Payments;
