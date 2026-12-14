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
            <div className="space-y-3 py-4 text-center">
                <span className="inline-flex items-center gap-2 rounded-full bg-success/10 px-4 py-1.5 text-sm font-semibold text-success">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    You have already joined this contest.
                </span>
                <div>
                    <Link to="/dashboard/myContest" className="btn btn-primary btn-sm">
                        View my contests
                    </Link>
                </div>
            </div>
        )
    }

    // Stripe's iframe cannot inherit CSS, so mirror the active theme's palette.
    const resolvedTheme = document.documentElement.dataset.theme
        || (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
    const dark = resolvedTheme === 'dark'

    return (
        <form onSubmit={handleSubmit}>
            {!isFree && (
                <CardElement
                    options={{
                        style: {
                            base: {
                                fontSize: '16px',
                                color: dark ? '#ececf4' : '#424770',
                                fontFamily: '"Lato", system-ui, sans-serif',
                                '::placeholder': { color: dark ? '#8a8a9a' : '#aab7c4' },
                            },
                            invalid: { color: dark ? '#f87171' : '#9e2146' },
                        },
                    }}
                />
            )}
            {isFree && <p className="mb-3 text-sm font-medium text-base-content/70">This contest is free to join — no card needed.</p>}
            <button
                type="submit"
                disabled={loading || (!isFree && (!stripe || !elements || !clientSecret))}
                className="btn btn-primary mt-5 w-full disabled:cursor-not-allowed"
            >
                {loading ? 'Processing…' : isFree ? 'Join Contest' : 'Pay'}
            </button>
            {error && <p role="alert" className="mt-3 text-sm font-medium text-error">{error}</p>}
        </form>
    );
};

export default CheckoutForm;
