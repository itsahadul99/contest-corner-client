import { useState } from "react";
import { TbFidgetSpinner } from "react-icons/tb";
import useAuth from "../../../hooks/useAuth";
import DatePicker from "react-datepicker";
import { imageUpload } from "../../../utils";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useRole from "../../../hooks/useRole";
import DashboardHelmet from "../../../components/DashboardHelmet";
import { queryKeys } from "../../../utils/queryKeys";

const inputClasses =
    "w-full rounded-btn border border-base-300 bg-base-200 px-4 py-3 text-base-content placeholder:text-base-content/40 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const labelClasses = "mb-1.5 block text-sm font-medium text-base-content/70";

const AddContest = () => {
    const [loading, setLoading] = useState(false)
    const [imagePreview, setImagePreview] = useState()
    const [imageText, setImageText] = useState('Upload Image')
    const [startDate, setStartDate] = useState(new Date())
    const axiosSecure = useAxiosSecure()
    const { status } = useRole()
    const { user } = useAuth()
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const handleSubmit = async e => {
        e.preventDefault()
        if (status === 'blocked') {
            return toast.error("You are blocked. Can't add any contest")
        }
        const form = e.target
        const prize = parseFloat(form.price.value) || 0
        const entryFee = parseFloat(form.entryFee.value) || 0
        if (prize <= 0) return toast.error('Prize amount must be greater than 0')
        if (entryFee < 0) return toast.error('Entry fee cannot be negative')

        setLoading(true)
        try {
            const contestName = form.name.value.trim()
            const tags = form.type.value
            const taskSubmitted = form.taskSubmitted.value.trim()
            const image = form.image.files[0]
            const description = form.description.value.trim()
            const img_url = await imageUpload(image)
            const contestData = {
                contestName,
                tags,
                prize,
                entryFee,
                img: img_url,
                description,
                deadline: startDate,
                taskSubmited: taskSubmitted,
                creatorEmail: user?.email,
                creatorImg: user?.photoURL,
                creatorName: user?.displayName,
                participation: 0,
                status: 'Pending',
            }
            const { data } = await axiosSecure.post('/addContest', contestData)
            if (data.insertedId) {
                // New contest appears under admin review + in "my contests".
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.root })
                queryClient.invalidateQueries({ queryKey: queryKeys.myCreated(user?.email) })
                navigate('/dashboard/myCreated')
                Swal.fire({
                    title: "Success!",
                    text: "You added the contest. Wait for admin approval",
                    icon: "success"
                })
            } else {
                toast.error('Something went wrong! Please, try again.')
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message || 'Could not add the contest')
        } finally {
            setLoading(false)
        }
    }

    const handleImageChange = image => {
        setImagePreview(URL.createObjectURL(image))
        setImageText(image.name)
    }
    return (
        <div className='py-6'>
            <DashboardHelmet title="Add Contest" />
            <div className="mb-6">
                <h1 className="font-display text-2xl font-extrabold">Add a Contest</h1>
                <p className="text-sm text-base-content/60">Fill in the details below — it will go live once an admin approves it.</p>
            </div>

            <form onSubmit={handleSubmit} className="rounded-card bg-base-100 p-6 ring-1 ring-base-300 shadow-soft">
                <div className='grid grid-cols-1 lg:grid-cols-2 gap-10'>
                    <div className='space-y-6'>
                        <div>
                            <label htmlFor='name' className={labelClasses}>
                                Contest Name
                            </label>
                            <input
                                className={inputClasses}
                                name='name'
                                id='name'
                                type='text'
                                placeholder='Contest Name'
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor='type' className={labelClasses}>
                                Contest Type
                            </label>
                            <select
                                required
                                className={inputClasses}
                                name='type'
                                id='type'
                            >
                                <option>Article Writing</option>
                                <option>Marketing Strategy</option>
                                <option>Digital Advertisement Contests</option>
                                <option>Gaming Review</option>
                                <option>Book Review</option>
                                <option>Movie Review</option>
                                <option>Business Idea Contest</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor='date' className={labelClasses}>
                                Submission Deadline (select a future date)
                            </label>
                            <div className="rounded-btn bg-base-200 p-2 ring-1 ring-base-300 [&_.react-datepicker]:w-full [&_.react-datepicker]:border-none [&_.react-datepicker]:bg-transparent">
                                <DatePicker
                                    selected={startDate}
                                    onChange={date => setStartDate(date)}
                                    inline
                                    minDate={new Date()}
                                />
                            </div>
                        </div>
                    </div>
                    <div className='space-y-6'>
                        <div className='flex items-center justify-around gap-4 rounded-btn bg-base-200 p-4 ring-1 ring-base-300'>
                            <div className='relative rounded-btn border-4 border-dotted border-base-300 px-5 py-3'>
                                <div className='flex flex-col w-max mx-auto text-center'>
                                    <label htmlFor='image'>
                                        <input
                                            onChange={e => handleImageChange(e.target.files[0])}
                                            className='text-sm cursor-pointer w-36 hidden'
                                            type='file'
                                            name='image'
                                            id='image'
                                            accept='image/*'
                                            hidden
                                            required
                                        />
                                        <div className='max-w-[180px] truncate rounded-btn bg-primary px-3 py-1 font-semibold text-primary-content cursor-pointer hover:bg-secondary'>
                                            {imageText}
                                        </div>
                                    </label>
                                </div>
                            </div>
                            {imagePreview && <div>
                                <img className="w-24 h-20 object-cover rounded-btn ring-1 ring-base-300" src={imagePreview} alt="Contest image preview" />
                            </div>}
                        </div>
                        <div className='flex justify-between gap-4'>
                            <div className='flex-1'>
                                <label htmlFor='price' className={labelClasses}>
                                    Prize Amount ($)
                                </label>
                                <input
                                    min={1}
                                    step='0.01'
                                    className={inputClasses}
                                    name='price'
                                    id='price'
                                    type='number'
                                    placeholder='e.g. 100'
                                    required
                                />
                            </div>

                            <div className='flex-1'>
                                <label htmlFor='entryFee' className={labelClasses}>
                                    Entry Fee ($) — 0 is free
                                </label>
                                <input
                                    min={0}
                                    step='0.01'
                                    className={inputClasses}
                                    name='entryFee'
                                    id='entryFee'
                                    type='number'
                                    placeholder='e.g. 5'
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor='taskSubmitted' className={labelClasses}>
                                Task Submitted
                            </label>
                            <textarea
                                id='taskSubmitted'
                                name='taskSubmitted'
                                className={`${inputClasses} h-28`}
                                placeholder='Describe the task participants must complete'
                                required
                            ></textarea>
                        </div>

                        <div>
                            <label htmlFor='description' className={labelClasses}>
                                Description
                            </label>
                            <textarea
                                id='description'
                                name='description'
                                className={`${inputClasses} h-28`}
                                placeholder='Describe the contest rules and background'
                                required
                            ></textarea>
                        </div>
                    </div>
                </div>

                <button
                    disabled={loading}
                    type='submit'
                    className='btn btn-primary w-full mt-6 disabled:cursor-not-allowed'
                >
                    {loading ? <TbFidgetSpinner className='animate-spin' /> : "Save & Continue"}
                </button>
            </form>
        </div>
    );
};

export default AddContest;
