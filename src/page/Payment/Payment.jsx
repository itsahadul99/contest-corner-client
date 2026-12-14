import { loadStripe } from "@stripe/stripe-js";
import Container from "../../components/shared/Container";
import PageHero from "../../components/shared/PageHero";
import HelmetTitle from "../../components/HelmetTitle";
import { Elements } from "@stripe/react-stripe-js";
import CheckoutForm from "./CheckoutForm";
import { Link, useLoaderData } from "react-router-dom";
import { isFree, money } from "../../utils/contest";

const Payment = () => {
    const paymentContest = useLoaderData();
    const { img, contestName, participation, prize, entryFee, _id } = paymentContest;
    const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PK);
    const free = isFree(paymentContest);
    const fee = free ? "Free" : money(entryFee);

    return (
        <div className="min-h-[calc(100vh-380px)] pb-16">
            <HelmetTitle title="Checkout" />
            <Container>
                <PageHero
                    eyebrow="Secure checkout"
                    title="Complete your entry"
                    subtitle="Your payment is processed by Stripe. We never see your card details."
                />

                <div className="grid items-start gap-10 lg:grid-cols-12">
                    {/* Order summary */}
                    <aside className="border-[1.5px] border-base-content lg:col-span-5" aria-label="Order summary">
                        <p className="label-mono border-b-[1.5px] border-base-content px-5 py-3 text-base-content/80">Order summary</p>
                        {img && <img src={img} alt="" className="aspect-[16/9] w-full border-b-[1.5px] border-base-content object-cover" />}
                        <div className="p-5">
                            <h2 className="text-3xl font-semibold leading-tight">
                                <Link to={`/contestDetails/${_id}`} className="underline-offset-4 hover:underline">{contestName}</Link>
                            </h2>
                            <dl className="mt-5">
                                <div className="flex justify-between border-t border-base-content/40 py-2.5"><dt className="label-mono text-base-content/75">Prize pool</dt><dd className="font-semibold">{money(prize)}</dd></div>
                                <div className="flex justify-between border-t border-base-content/40 py-2.5"><dt className="label-mono text-base-content/75">Participants</dt><dd className="font-semibold">{participation ?? 0}</dd></div>
                                <div className="flex items-baseline justify-between border-t-[1.5px] border-base-content pt-3">
                                    <dt className="label-mono">Total due</dt>
                                    <dd className="font-display text-5xl font-semibold leading-none text-primary">{fee}</dd>
                                </div>
                            </dl>
                        </div>
                    </aside>

                    {/* Payment form */}
                    <section className="lg:col-span-7" aria-labelledby="pay-h">
                        <h2 id="pay-h" className="label-mono border-b-[1.5px] border-base-content pb-3 text-base-content/80">Payment details</h2>
                        {!free && (
                            <p className="label-mono mt-4 normal-case text-base-content/75">Test mode: use card 4242 4242 4242 4242 with any future expiry and CVC.</p>
                        )}
                        <div className="mt-5 max-w-xl">
                            <Elements stripe={stripePromise}>
                                <CheckoutForm contest={paymentContest} />
                            </Elements>
                        </div>
                        <p className="label-mono mt-6 text-base-content/75">Encrypted by Stripe</p>
                    </section>
                </div>
            </Container>
        </div>
    );
};

export default Payment;
