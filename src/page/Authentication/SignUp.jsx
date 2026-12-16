import { Link, useLocation, useNavigate } from "react-router-dom"
import toast from "react-hot-toast";
import { useEffect, useRef, useState } from "react";
import { imageUpload } from "../../utils";
import { FaSpinner } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import HelmetTitle from "../../components/HelmetTitle";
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
            await createUser(data.email, data.password)
            await updateUserProfile(data.name, img_url)
            toast.success("Successfully registered!")
            navigate(location?.state || '/', { replace: true })
        } catch (error) {
            toast.error(error?.message || 'Registration failed. Please try again.');
        } finally {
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

    const labelClasses = 'label-mono mb-1.5 block'
    const err = (id, msg) => msg && <p id={id} role="alert" className="mt-1 text-sm font-medium text-error">{msg}</p>

    return (
        <div className='mx-auto grid min-h-[calc(100vh-4rem)] max-w-7xl lg:grid-cols-2'>
            <HelmetTitle title="Sign up" />
            <div className='flex flex-col justify-center px-4 py-10 sm:px-10 lg:px-16'>
                <div className='w-full max-w-md'>
                    <Link to='/' className='label-mono border-b-[1.5px] border-base-content pb-1'>Contest Corner</Link>
                    <h1 className='mt-8 text-5xl font-semibold md:text-6xl'>Join the press.</h1>
                    <p className='mt-3 text-base-content/80'>Get your free account and start competing.</p>

                    <button type='button' disabled={isLoading} onClick={handleGoogleSignIn} className='btn btn-outline mt-6 w-full gap-3'>
                        <FcGoogle size={20} />
                        Sign up with Google
                    </button>

                    <div className='my-6 flex items-center gap-3'>
                        <span className='h-px flex-1 bg-base-content' />
                        <span className='label-mono text-base-content/75'>or register with email</span>
                        <span className='h-px flex-1 bg-base-content' />
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className='space-y-5'>
                        <div>
                            <label htmlFor='name' className={labelClasses}>Username</label>
                            <input
                                id='name'
                                autoComplete='name'
                                {...register('name', { required: 'Tell us your name.' })}
                                aria-invalid={errors.name ? 'true' : 'false'}
                                aria-describedby={errors.name ? 'name-err' : undefined}
                                className='input w-full'
                                type='text'
                                placeholder='Your name'
                            />
                            {err('name-err', errors.name?.message)}
                        </div>

                        <div>
                            <label htmlFor='image' className={labelClasses}>Profile photo</label>
                            <div className='flex items-center gap-3'>
                                {imagePreview && (
                                    <img className='h-14 w-14 shrink-0 border-[1.5px] border-base-content object-cover' src={imagePreview} alt='Profile preview' />
                                )}
                                <input
                                    disabled={loading}
                                    className='file-input file-input-bordered w-full min-w-0'
                                    type='file'
                                    {...register('image', { required: 'Choose a profile photo.', onChange: handleImageChange })}
                                    id='image'
                                    accept='image/*'
                                    aria-invalid={errors.image ? 'true' : 'false'}
                                    aria-describedby={errors.image ? 'image-err' : undefined}
                                />
                            </div>
                            <p className='label-mono mt-1 normal-case text-base-content/75'>{imageText === 'Upload Image' ? 'PNG or JPG' : imageText}</p>
                            {err('image-err', errors.image?.message)}
                        </div>

                        <div>
                            <label htmlFor='LoggingEmailAddress' className={labelClasses}>Email address</label>
                            <input
                                id='LoggingEmailAddress'
                                autoComplete='email'
                                {...register('email', { required: 'Enter your email address.' })}
                                aria-invalid={errors.email ? 'true' : 'false'}
                                aria-describedby={errors.email ? 'email-err' : undefined}
                                className='input w-full'
                                type='email'
                                placeholder='you@example.com'
                            />
                            {err('email-err', errors.email?.message)}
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
                                aria-invalid={errors.password ? 'true' : 'false'}
                                aria-describedby='password-hint'
                                className='input w-full'
                                type='password'
                                placeholder='Min 6 chars, one upper & one lower'
                            />
                            <p id='password-hint' className='label-mono mt-1 normal-case text-base-content/75'>6 to 20 characters, with one upper and one lower case letter.</p>
                            {errors.password?.type === "required" && <p role="alert" className="mt-1 text-sm font-medium text-error">Password is required</p>}
                            {errors.password?.type === "minLength" && <p role="alert" className="mt-1 text-sm font-medium text-error">Password must be at least 6 characters</p>}
                            {errors.password?.type === "maxLength" && <p role="alert" className="mt-1 text-sm font-medium text-error">Password length max 20 characters</p>}
                            {errors.password?.type === "pattern" && <p role="alert" className="mt-1 text-sm font-medium text-error">Password must contain one lowercase and one uppercase letter</p>}
                        </div>

                        <div>
                            <label htmlFor='captcha' className={labelClasses}>Captcha</label>
                            <div className='border-[1.5px] border-base-content bg-base-200 p-2'><LoadCanvasTemplate /></div>
                            <div className='mt-2 flex gap-2'>
                                <input
                                    id='captcha'
                                    ref={captchaRef}
                                    className='input min-w-0 flex-1'
                                    type='text'
                                    placeholder='Type the captcha'
                                    onChange={handleCaptchaCode}
                                />
                                <button type='button' onClick={handleCaptchaCode} className='btn btn-outline'>Validate</button>
                            </div>
                            <p className='label-mono mt-1 normal-case text-base-content/75' aria-live='polite'>
                                {disabled ? 'Enter the code above to unlock sign up.' : 'Captcha verified.'}
                            </p>
                        </div>

                        <button disabled={isLoading || disabled} type='submit' className='btn btn-primary w-full'>
                            {isLoading ? <FaSpinner className='animate-spin' aria-label='Creating account' /> : 'Create account'}
                        </button>
                    </form>

                    <p className='mt-6 text-sm text-base-content/80'>
                        Want to host contests? Create your account, then apply on the{' '}
                        <Link to='/becomeCreator' className='font-bold underline underline-offset-4'>Become a creator</Link> page.
                    </p>
                    <p className='mt-3 text-sm text-base-content/80'>
                        Already have an account?{' '}
                        <Link to='/login' className='font-bold text-primary underline underline-offset-4 hover:text-base-content'>Log in</Link>
                    </p>
                </div>
            </div>

            <aside className='hidden flex-col justify-between border-l-[1.5px] border-base-content bg-base-200 p-12 lg:flex' aria-label='Why join'>
                <p className='label-mono text-primary'>Free to join</p>
                <div>
                    <h2 className='text-6xl font-semibold leading-[1.02]'>Start competing today.</h2>
                    <ol className='mt-8 border-t-[1.5px] border-base-content'>
                        {['Join paid and free contests', 'Host contests and pick winners', 'Track your win rate and rank'].map((t, i) => (
                            <li key={t} className='grid grid-cols-[3rem_1fr] items-baseline border-b border-base-content/40 py-3'>
                                <span className='font-display text-2xl text-primary'>{String(i + 1).padStart(2, '0')}</span>
                                <span className='text-lg font-medium'>{t}</span>
                            </li>
                        ))}
                    </ol>
                </div>
                <p className='label-mono text-base-content/75'>No card required to register</p>
            </aside>
        </div>
    )
}

export default SignUp
