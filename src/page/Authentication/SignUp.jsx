import { Link, useLocation, useNavigate } from "react-router-dom"
import toast from "react-hot-toast";
import { useEffect, useRef, useState } from "react";
import { imageUpload } from "../../utils";
import { FaSpinner } from "react-icons/fa";
import useAuth from "../../hooks/useAuth";
import { useForm } from "react-hook-form";
import { LoadCanvasTemplate, loadCaptchaEnginge, validateCaptcha } from "react-simple-captcha";

const SignUp = () => {
    const {
        register,
        handleSubmit,
        // eslint-disable-next-line no-unused-vars
        watch,
        formState: { errors },
    } = useForm()
    const { createUser, signInWithGoogle, updateUserProfile, loading } = useAuth();
    const [imagePreview, setImagePreview] = useState()
    const [imageText, setImageText] = useState('Upload Image')
    const [isLoading, setIsLoading] = useState(false)
    const [disabled, setDisabled] = useState(true)
    const captchaRef = useRef(null)
    const navigate = useNavigate()
    const location = useLocation()

    useEffect(() => {
        loadCaptchaEnginge(6);
    }, [])

    const handleCaptchaCode = () => {
        setDisabled(true)
        const user_captcha_value = captchaRef.current.value;
        if (validateCaptcha(user_captcha_value)) {
            setDisabled(false)
        } else {
            setDisabled(true)
        }
    }

    const onSubmit = async (data) => {
        setIsLoading(true)
        try {
            const img_url = await imageUpload(data.image[0])
            createUser(data.email, data.password)
                .then(() => {
                    setIsLoading(false)
                    updateUserProfile(data.name, img_url)
                        .then(() => {
                            toast.success("Successfully registered!")
                            navigate(location?.state || '/')
                        })
                })
        } catch (error) {
            toast.error(error?.message || 'Registration failed. Please try again.');
            setIsLoading(false)
        }
    }

    const handleGoogleSignIn = () => {
        setIsLoading(true)
        signInWithGoogle()
            .then(() => {
                toast.success("Successfully registered!")
                navigate(location?.state || '/')
                setIsLoading(false)
            })
            .catch(err => {
                toast.error(err?.message || 'Google sign in failed.')
                setIsLoading(false)
            })
    }

    const handleImageChange = e => {
        setImagePreview(URL.createObjectURL(e.target.files[0]))
        setImageText(e.target.files[0].name)
    }

    const inputClasses = 'block w-full px-4 py-2.5 rounded-btn bg-base-100 text-base-content border border-base-300 placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-secondary'
    const labelClasses = 'block mb-2 text-sm font-semibold text-base-content'

    return (
        <div className='my-5 md:my-8 flex items-center justify-center min-h-[calc(100vh-4rem)] px-4'>
            <div className='w-full max-w-4xl mx-auto overflow-hidden rounded-2xl bg-base-100 shadow-soft-lg ring-1 ring-base-300'>
                <div className='grid lg:grid-cols-2'>
                    {/* Form column */}
                    <div className='px-6 py-8 md:px-10'>
                        <div className='flex justify-center'>
                            <Link to='/' className="cursor-pointer text-2xl md:text-3xl font-black text-primary font-display tracking-tight">Contest<span className="text-secondary">Corner</span></Link>
                        </div>
                        <p className='mt-1 text-center text-base-content/60'>
                            Get your free account now.
                        </p>

                        <button
                            disabled={isLoading}
                            onClick={handleGoogleSignIn}
                            className='disabled:cursor-not-allowed disabled:opacity-60 flex w-full items-center justify-center gap-3 rounded-btn border border-base-300 bg-base-100 py-2.5 font-semibold text-base-content hover:bg-base-200 transition-colors duration-200 mt-6'
                        >
                            <svg className='w-5 h-5' viewBox='0 0 40 40' aria-hidden="true">
                                <path d='M36.3425 16.7358H35V16.6667H20V23.3333H29.4192C28.045 27.2142 24.3525 30 20 30C14.4775 30 10 25.5225 10 20C10 14.4775 14.4775 9.99999 20 9.99999C22.5492 9.99999 24.8683 10.9617 26.6342 12.5325L31.3483 7.81833C28.3717 5.04416 24.39 3.33333 20 3.33333C10.7958 3.33333 3.33335 10.7958 3.33335 20C3.33335 29.2042 10.7958 36.6667 20 36.6667C29.2042 36.6667 36.6667 29.2042 36.6667 20C36.6667 18.8825 36.5517 17.7917 36.3425 16.7358Z' fill='#FFC107' />
                                <path d='M5.25497 12.2425L10.7308 16.2583C12.2125 12.59 15.8008 9.99999 20 9.99999C22.5491 9.99999 24.8683 10.9617 26.6341 12.5325L31.3483 7.81833C28.3716 5.04416 24.39 3.33333 20 3.33333C13.5983 3.33333 8.04663 6.94749 5.25497 12.2425Z' fill='#FF3D00' />
                                <path d='M20 36.6667C24.305 36.6667 28.2167 35.0192 31.1742 32.34L26.0159 27.975C24.3425 29.2425 22.2625 30 20 30C15.665 30 11.9842 27.2359 10.5975 23.3784L5.16254 27.5659C7.92087 32.9634 13.5225 36.6667 20 36.6667Z' fill='#4CAF50' />
                                <path d='M36.3425 16.7358H35V16.6667H20V23.3333H29.4192C28.7592 25.1975 27.56 26.805 26.0133 27.9758C26.0142 27.975 26.015 27.975 26.0158 27.9742L31.1742 32.3392C30.8092 32.6708 36.6667 28.3333 36.6667 20C36.6667 18.8825 36.5517 17.7917 36.3425 16.7358Z' fill='#1976D2' />
                            </svg>
                            <span>Sign in with Google</span>
                        </button>

                        <div className='flex items-center justify-between gap-4 my-6'>
                            <span className='flex-1 h-px bg-base-300'></span>
                            <span className='text-xs font-semibold uppercase tracking-wider text-base-content/50'>or register with email</span>
                            <span className='flex-1 h-px bg-base-300'></span>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className='space-y-4'>
                            <div>
                                <label htmlFor='name' className={labelClasses}>Username</label>
                                <input
                                    id='name'
                                    autoComplete='name'
                                    {...register('name', { required: true })}
                                    className={inputClasses}
                                    type='text'
                                    placeholder='Your name'
                                />
                            </div>

                            {/* Image picker */}
                            <div className='flex items-center justify-between gap-3 rounded-btn border-2 border-dashed border-base-300 p-4'>
                                <label className='flex-1 cursor-pointer'>
                                    <span className='inline-block rounded-btn bg-secondary px-3 py-1.5 text-sm font-semibold text-secondary-content hover:bg-primary transition-colors duration-200 max-w-[200px] truncate'>
                                        {imageText}
                                    </span>
                                    <input
                                        disabled={loading}
                                        className='hidden'
                                        type='file'
                                        {...register('image', { required: true, onChange: handleImageChange })}
                                        id='image'
                                        accept='image/*'
                                        required
                                    />
                                </label>
                                {imagePreview && (
                                    <img className="w-16 h-16 object-cover rounded-lg ring-1 ring-base-300" src={imagePreview} alt="Profile preview" />
                                )}
                            </div>

                            <div>
                                <label htmlFor='LoggingEmailAddress' className={labelClasses}>Email Address</label>
                                <input
                                    id='LoggingEmailAddress'
                                    autoComplete='email'
                                    {...register('email', { required: true })}
                                    className={inputClasses}
                                    type='email'
                                    required
                                    placeholder='you@example.com'
                                />
                            </div>

                            <div>
                                <label htmlFor='loggingPassword' className={labelClasses}>Password</label>
                                <input
                                    id='loggingPassword'
                                    autoComplete='new-password'
                                    {...register('password',
                                        {
                                            required: true,
                                            minLength: 6,
                                            maxLength: 20,
                                            pattern: /(?=.*?[A-Z])(?=.*?[a-z])/
                                        })}
                                    className={inputClasses}
                                    type='password'
                                    required
                                    placeholder='Min 6 chars, one upper & one lower'
                                />
                                {errors.password?.type === "required" && <p className="mt-1 text-sm text-error">Password is required</p>}
                                {errors.password?.type === "minLength" && <p className="mt-1 text-sm text-error">Password must be at least 6 characters</p>}
                                {errors.password?.type === "maxLength" && <p className="mt-1 text-sm text-error">Password length max 20 characters</p>}
                                {errors.password?.type === "pattern" && <p className="mt-1 text-sm text-error">Password must contain one lowercase and one uppercase letter</p>}
                            </div>

                            <div>
                                <label className={labelClasses}>Captcha</label>
                                <div className="rounded-btn border border-base-300 bg-base-200 p-2"><LoadCanvasTemplate /></div>
                                <div className="flex gap-2 mt-2">
                                    <input
                                        ref={captchaRef}
                                        className='flex-1 px-4 py-2.5 rounded-btn bg-base-100 text-base-content border border-base-300 placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-secondary'
                                        type='text'
                                        placeholder="Type the captcha"
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={handleCaptchaCode}
                                        className="btn btn-outline btn-sm border-primary text-primary hover:bg-primary hover:text-primary-content"
                                    >
                                        Validate
                                    </button>
                                </div>
                            </div>

                            <button
                                disabled={isLoading || disabled}
                                type='submit'
                                className='disabled:cursor-not-allowed disabled:opacity-60 flex w-full items-center justify-center gap-2 rounded-btn bg-primary py-3 font-bold text-primary-content hover:bg-secondary transition-colors duration-200'
                            >
                                {isLoading ? <FaSpinner className="animate-spin" /> : 'Create Account'}
                            </button>
                        </form>

                        <p className='mt-4 text-center text-sm text-base-content/60'>
                            Already have an account?{' '}
                            <Link to='/login' className='font-bold text-primary hover:text-secondary hover:underline'>Log in</Link>
                        </p>
                    </div>

                    {/* Brand column */}
                    <div className='hidden lg:flex flex-col justify-center items-center gap-4 bg-gradient-to-br from-primary via-primary to-secondary text-primary-content p-10 text-center'>
                        <div className="text-6xl">🏆</div>
                        <h2 className="text-3xl font-bold font-display">Start competing today</h2>
                        <p className="text-primary-content/85 max-w-xs font-medium">
                            Create a free account to join contests, host your own, submit your best work and win prizes.
                        </p>
                        <ul className="text-sm font-semibold space-y-1.5 text-primary-content/90">
                            <li>✓ Join paid &amp; free contests</li>
                            <li>✓ Host contests &amp; pick winners</li>
                            <li>✓ Track your win rate &amp; rank</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SignUp
