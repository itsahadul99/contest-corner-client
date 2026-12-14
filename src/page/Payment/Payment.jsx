import { loadStripe } from "@stripe/stripe-js";
import Container from "../../components/shared/Container";
import PageHero from "../../components/shared/PageHero";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "./CheckoutForm";
import { useLoaderData } from "react-router-dom";

const Payment = () => {
    const paymentContest = useLoaderData();
    const { img, contestName, participation, prize, entryFee } = paymentContest;
    const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PK);
    const fee = Number(entryFee) > 0 ? `$${entryFee}` : "Free";

    return (
        <div className="min-h-[calc(100vh-380px)] pb-16">
            <Container>
                <PageHero
                    eyebrow="Secure checkout"
                    title="Complete Your Entry"
                    subtitle="Your payment is processed by Stripe — we never see your card details."
                />

                <div className="mx-auto grid max-w-4xl items-start gap-6 md:grid-cols-5">
                    {/* Order summary */}
                    <aside className="overflow-hidden rounded-card bg-base-100 ring-1 ring-base-300 shadow-soft md:col-span-2">
                        {img && (
                            <img
                                src={img}
                                alt={`${contestName || "Contest"} banner`}
                                className="h-40 w-full object-cover"
                            />
                        )}
                        <div className="p-6">
                            <h1 className="font-display text-xl font-extrabold leading-snug md:text-2xl">{contestName}</h1>

                            <dl className="mt-5 space-y-2 text-sm md:text-base">
                                <div className="flex items-center justify-between rounded-lg bg-base-200 px-3 py-2">
                                    <dt className="font-medium text-base-content/60">Prize</dt>
                                    <dd className="font-bold">{prize}</dd>
                                </div>
                                <div className="flex items-center justify-between rounded-lg bg-base-200 px-3 py-2">
                                    <dt className="font-medium text-base-content/60">Participants</dt>
                                    <dd className="font-bold">{participation}</dd>
                                </div>
                                <div className="flex items-center justify-between rounded-lg bg-primary/10 px-3 py-2.5">
                                    <dt className="font-semibold text-base-content/70">Entry fee</dt>
                                    <dd className="font-display text-lg font-extrabold text-primary">{fee}</dd>
                                </div>
                            </dl>

                            <p className="mt-5 flex items-center gap-2 text-xs text-base-content/60">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                </svg>
                                256-bit SSL encrypted · Stripe secure
                            </p>
                        </div>
                    </aside>

                    {/* Payment form */}
                    <section className="rounded-card bg-base-100 p-6 ring-1 ring-base-300 shadow-soft md:col-span-3 md:p-8">
                        <h2 className="font-display text-lg font-bold">Payment details</h2>
                        <p className="mt-1 text-sm text-base-content/60">Use test card 4242 4242 4242 4242 with any future expiry and CVC.</p>
                        <div className="mt-6">
                            <Elements stripe={stripePromise}>
                                <CheckoutForm contest={paymentContest} />
                            </Elements>
                        </div>
                    </section>
                </div>
            </Container>
        </div>
    );
};

export default Payment;
