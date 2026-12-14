import { FcGoogle } from 'react-icons/fc'
import { TbFidgetSpinner } from 'react-icons/tb'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import toast from 'react-hot-toast'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import HelmetTitle from '../../components/HelmetTitle'

const Login = () => {
    const {
        register,
        handleSubmit,
        // eslint-disable-next-line no-unused-vars
        watch,
        reset,
        formState: { errors },
    } = useForm()
    const { signInWithGoogle, signIn, user, loading: authLoading } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [loading, setLoading] = useState(false)

    const afterLogin = () => {
        toast.success('Successfully logged in!')
        // PrivateRoute stores the originally requested path in location.state.
        navigate(location?.state || '/', { replace: true })
        setLoading(false)
    }

    const onSubmit = async data => {
        setLoading(true)
        signIn(data.email, data.password)
            .then(afterLogin)
            .catch(err => {
                toast.error(err?.message || 'Login failed. Please try again.')
                reset()
                setLoading(false)
            })
    }

    const handleGoogleSignIn = () => {
        setLoading(true)
        signInWithGoogle()
            .then(afterLogin)
            .catch(err => {
                toast.error(err?.message || 'Google sign in failed.')
                setLoading(false)
            })
    }

    // Already signed in (e.g. reopened /login): go straight to where they were headed.
    if (user && !authLoading && !loading) return <Navigate to={location?.state || '/'} replace />

    return (
        <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl lg:grid-cols-2">
            <HelmetTitle title="Log in" />
            <div className="flex flex-col justify-center px-4 py-12 sm:px-10 lg:px-16">
                <div className="w-full max-w-md">
                    <Link to="/" className="label-mono border-b-[1.5px] border-base-content pb-1">Contest Corner</Link>
                    <h1 className="mt-8 text-5xl font-semibold md:text-6xl">Welcome back.</h1>
                    <p className="mt-3 text-base-content/80">Sign in to enter contests, track entries and see your rank.</p>

                    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
                        <div>
                            <label htmlFor="email" className="label-mono mb-1.5 block">Email address</label>
                            <input
                                type="email"
                                {...register('email', { required: 'Enter your email address.' })}
                                id="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                aria-invalid={errors.email ? 'true' : 'false'}
                                aria-describedby={errors.email ? 'email-err' : undefined}
                                className="input w-full"
                            />
                            {errors.email && <p id="email-err" role="alert" className="mt-1 text-sm font-medium text-error">{errors.email.message}</p>}
                        </div>
                        <div>
                            <label htmlFor="password" className="label-mono mb-1.5 block">Password</label>
                            <input
                                type="password"
                                autoComplete="current-password"
                                {...register('password', { required: 'Enter your password.' })}
                                id="password"
                                placeholder="••••••••"
                                aria-invalid={errors.password ? 'true' : 'false'}
                                aria-describedby={errors.password ? 'password-err' : undefined}
                                className="input w-full"
                            />
                            {errors.password && <p id="password-err" role="alert" className="mt-1 text-sm font-medium text-error">{errors.password.message}</p>}
                        </div>
                        <button disabled={loading} type="submit" className="btn btn-primary w-full">
                            {loading ? <TbFidgetSpinner className="animate-spin" aria-label="Signing in" /> : 'Continue'}
                        </button>
                    </form>

                    <div className="my-6 flex items-center gap-3">
                        <span className="h-px flex-1 bg-base-content" />
                        <p className="label-mono text-base-content/75">or</p>
                        <span className="h-px flex-1 bg-base-content" />
                    </div>

                    <button type="button" disabled={loading} onClick={handleGoogleSignIn} className="btn btn-outline w-full gap-3">
                        <FcGoogle size={20} />
                        Continue with Google
                    </button>

                    <p className="mt-6 text-sm text-base-content/80">
                        Don&apos;t have an account?{' '}
                        <Link to="/signUp" className="font-bold text-primary underline underline-offset-4 hover:text-base-content">Sign up</Link>
                    </p>
                </div>
            </div>

            <aside className="hidden flex-col justify-between border-l-[1.5px] border-base-content bg-base-200 p-12 lg:flex" aria-label="About Contest Corner">
                <p className="label-mono text-primary">Issue No. 01</p>
                <blockquote>
                    <p className="font-display text-5xl font-semibold leading-[1.05]">&ldquo;The best work gets made when there&apos;s a deadline, a prize and a reader.&rdquo;</p>
                    <footer className="label-mono mt-5 text-base-content/80">&mdash; The Contest Corner credo</footer>
                </blockquote>
                <dl className="grid grid-cols-3 border-t-[1.5px] border-base-content pt-5">
                    {[['5', 'Categories'], ['24/7', 'Open entries'], ['100%', 'Real prizes']].map(([n, l]) => (
                        <div key={l}><dd className="font-display text-4xl font-semibold">{n}</dd><dt className="label-mono mt-1 text-base-content/75">{l}</dt></div>
                    ))}
                </dl>
            </aside>
        </div>
    )
}

export default Login
