/* eslint-disable react/prop-types */
import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import './CheckoutForm.css'
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../../hooks/useAxiosSecure";
import useAuth from "../../hooks/useAuth";
import { queryKeys } from "../../utils/queryKeys";
import toast from "react-hot-toast";

const CheckoutForm = ({ contest }) => {
    const price = parseFloat(contest?.entryFee) || 0
    const contestId = contest?._id
    const stripe = useStripe();
    const navigate = useNavigate()
    const elements = useElements();
    const axiosSecure = useAxiosSecure()
    const [clientSecret, setClientSecret] = useState('')
    const [error, setError] = useState('')
    const [alreadyRegistered, setAlreadyRegistered] = useState(false)
    const { user } = useAuth()
    const [loading, setLoading] = useState(false)
    const queryClient = useQueryClient()

    const isFree = price <= 0

    useEffect(() => {
        if (!price || price <= 0) return
        let ignore = false
        axiosSecure.post('/create-payment-intent', { contestId })
            .then(res => {
                if (!ignore && res.data?.clientSecret) setClientSecret(res.data.clientSecret)
            })
            .catch(err => {
                if (!ignore && err?.response?.status === 409) {
                    setAlreadyRegistered(true)
                } else if (!ignore) {
                    setError(err?.response?.data?.message || 'Could not start payment. Please try again.')
                }
            })
        return () => { ignore = true }
    }, [axiosSecure, contestId, price])

    // Confirms the Stripe payment (paid contests) then records the registration.
    // Free contests skip Stripe entirely and register directly.
    const recordPayment = async paymentIntentId => {
        const { data } = await axiosSecure.post('/payments', { contestId, paymentIntentId })
        if (!data?.insertedId) throw new Error('Registration failed. Please try again.')
    }

    const handleSubmit = async event => {
        event.preventDefault()
        setError('')
        setLoading(true)
        try {
            if (isFree) {
                await recordPayment(null)
            } else {
                if (!stripe || !elements || !clientSecret) throw new Error('Payment is not ready yet.')
                const card = elements.getElement(CardElement)
                const { paymentIntent, error: confirmError } = await stripe.confirmCardPayment(clientSecret, {
                    payment_method: {
                        card: card,
                        billing_details: {
                            email: user?.email || 'anonymous',
                            name: user?.displayName || 'anonymous'
                        }
                    }
                })
                if (confirmError) throw new Error(confirmError.message)
                if (paymentIntent?.status !== 'succeeded') throw new Error('Payment was not successful.')
                await recordPayment(paymentIntent.id)
            }
            toast.success('Successfully joined the contest!')
            queryClient.invalidateQueries({ queryKey: queryKeys.payments() })
            // Joining bumps participation counts shown across the site.
            queryClient.invalidateQueries({ queryKey: queryKeys.popularContests() })
            queryClient.invalidateQueries({ queryKey: queryKeys.topCreators() })
            queryClient.invalidateQueries({ queryKey: queryKeys.contests.details(contestId) })
            navigate('/dashboard/myContest')
        } catch (err) {
            if (err?.response?.status === 409) {
                setAlreadyRegistered(true)
            } else {
                setError(err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.')
            }
        } finally {
            setLoading(false)
        }
    }

    if (alreadyRegistered) {
        return (
            <div className="border-[1.5px] border-base-content bg-base-200 p-5" role="status">
                <p className="label-mono text-primary">Already entered</p>
                <p className="mt-2 font-display text-2xl font-semibold leading-tight">You have already joined this contest.</p>
                <Link to="/dashboard/myContest" className="btn btn-primary mt-4">
                    View my contests
                </Link>
            </div>
        )
    }

    // Stripe's iframe cannot inherit CSS, so mirror the active theme's palette.
    const resolvedTheme = document.documentElement.dataset.theme
        || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    const dark = resolvedTheme === 'dark'

    return (
        <form onSubmit={handleSubmit} aria-busy={loading}>
            {!isFree && (
                <>
                    <p className="label-mono text-base-content/80">Card details</p>
                    <CardElement
                        options={{
                            style: {
                                base: {
                                    fontSize: '16px',
                                    color: dark ? '#f1ebdd' : '#16130f',
                                    fontFamily: '"JetBrains Mono", ui-monospace, monospace',
                                    '::placeholder': { color: dark ? '#9a9283' : '#7a7466' },
                                },
                                invalid: { color: dark ? '#ef7a70' : '#b3261e' },
                            },
                        }}
                    />
                    {!clientSecret && !error && <p className="label-mono mt-2 text-base-content/75" role="status">Preparing secure payment</p>}
                </>
            )}
            {isFree && <p className="border-l-4 border-primary pl-4 font-medium text-base-content/80">This contest is free to join. No card needed.</p>}
            <button
                type="submit"
                disabled={loading || (!isFree && (!stripe || !elements || !clientSecret))}
                className="btn btn-primary mt-6 w-full"
            >
                {loading ? 'Processing…' : isFree ? 'Join contest' : `Pay $${price.toLocaleString()}`}
            </button>
            {error && <p role="alert" className="mt-4 border-[1.5px] border-error border-l-4 px-4 py-3 text-sm font-medium text-error">{error}</p>}
        </form>
    );
};

export default CheckoutForm;
