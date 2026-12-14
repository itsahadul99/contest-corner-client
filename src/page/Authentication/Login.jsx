import { FcGoogle } from 'react-icons/fc'
import { TbFidgetSpinner } from 'react-icons/tb'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import toast from 'react-hot-toast'
import { useState } from 'react'
import { useForm } from 'react-hook-form'

const Login = () => {
    const {
        register,
        handleSubmit,
        // eslint-disable-next-line no-unused-vars
        watch,
        reset,
    } = useForm()
    const { signInWithGoogle, signIn } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()
    const [loading, setLoading] = useState(false)

    const afterLogin = () => {
        toast.success('Successfully logged in!')
        // PrivateRoute stores the originally requested path in location.state.
        navigate(location?.state || '/')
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

    const inputClasses = 'w-full px-4 py-2.5 rounded-btn bg-base-200 text-base-content border border-base-300 focus:outline-none focus:ring-2 focus:ring-secondary placeholder:text-base-content/40'

    return (
        <div className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 overflow-hidden">
            {/* Soft theme-aware backdrop */}
            <div aria-hidden="true" className="absolute inset-0">
                <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-primary/15 blur-3xl" />
                <div className="absolute bottom-[-6rem] right-[-6rem] h-80 w-80 rounded-full bg-secondary/15 blur-3xl" />
            </div>

            <div className="relative w-full max-w-md rounded-2xl bg-base-100 p-6 sm:p-10 shadow-soft-lg ring-1 ring-base-300">
                <div className="mb-8 text-center">
                    <Link to="/" className="inline-block text-2xl md:text-3xl font-black text-primary font-display tracking-tight">Contest <span className="text-secondary">Corner</span></Link>
                    <h1 className="my-3 text-3xl md:text-4xl font-bold font-display text-base-content">Welcome back</h1>
                    <p className="text-sm text-base-content/55">Sign in to access your account</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
                    <div className="space-y-4">
                        <div>
                            <label htmlFor='email' className='block mb-2 text-sm font-semibold text-base-content'>
                                Email address
                            </label>
                            <input
                                type='email'
                                {...register('email', { required: true })}
                                id='email'
                                required
                                autoComplete='email'
                                placeholder='you@example.com'
                                className={inputClasses}
                            />
                        </div>
                        <div>
                            <label htmlFor='password' className='block mb-2 text-sm font-semibold text-base-content'>
                                Password
                            </label>
                            <input
                                type='password'
                                name='password'
                                autoComplete='current-password'
                                {...register('password', { required: true })}
                                required
                                placeholder='••••••••'
                                className={inputClasses}
                            />
                        </div>
                    </div>

                    <button
                        disabled={loading}
                        type='submit'
                        className='w-full rounded-btn bg-primary py-3 font-bold text-primary-content flex items-center justify-center gap-2 hover:bg-secondary transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60'
                    >
                        {loading ? <TbFidgetSpinner className='animate-spin' /> : 'Continue'}
                    </button>
                </form>

                <div className='flex items-center gap-3 my-6'>
                    <span className='flex-1 h-px bg-base-300'></span>
                    <p className='text-xs font-semibold text-base-content/50 uppercase tracking-wider'>or continue with</p>
                    <span className='flex-1 h-px bg-base-300'></span>
                </div>

                <button
                    disabled={loading}
                    onClick={handleGoogleSignIn}
                    className='disabled:cursor-not-allowed disabled:opacity-60 w-full flex items-center justify-center gap-3 rounded-btn border border-base-300 bg-base-100 py-2.5 font-semibold text-base-content hover:bg-base-200 transition-colors duration-200'
                >
                    <FcGoogle size={22} />
                    <span>Continue with Google</span>
                </button>

                <p className='mt-6 text-center text-sm text-base-content/60'>
                    Don&apos;t have an account?{' '}
                    <Link to='/signUp' className='font-bold text-primary hover:text-secondary hover:underline'>
                        Sign up
                    </Link>
                </p>
            </div>
        </div>
    )
}

export default Login
