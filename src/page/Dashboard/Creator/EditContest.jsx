import toast from "react-hot-toast";
import { TbFidgetSpinner } from "react-icons/tb";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import DatePicker from "react-datepicker";
import { useEffect, useState } from "react";
import { imageUpload } from "../../../utils";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import { queryKeys } from "../../../utils/queryKeys";

const inputClasses =
    "w-full rounded-btn border border-base-300 bg-base-200 px-4 py-3 text-base-content placeholder:text-base-content/40 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const labelClasses = "mb-1.5 block text-sm font-medium text-base-content/70";

const EditContest = () => {
    const { id } = useParams()
    const axiosSecure = useAxiosSecure()
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [imagePreview, setImagePreview] = useState()
    const [imageText, setImageText] = useState('Upload Image')
    const [startDate, setStartDate] = useState(new Date())

    // Loaded through the authenticated axios instance (plain fetches in route
    // loaders never carried the token, so this used to 500 for every creator).
    const { data: contest, isLoading } = useQuery({
        queryKey: queryKeys.contests.edit(id),
        enabled: !!id,
        queryFn: async () => {
            const { data } = await axiosSecure.get(`/editContest/${id}`)
            return data
        },
    })

    useEffect(() => {
        if (contest?.deadline) {
            const d = new Date(contest.deadline)
            if (!isNaN(d)) setStartDate(d)
        }
    }, [contest])

    const handleSubmit = async e => {
        e.preventDefault()
        setLoading(true)
        const form = e.target;
        const contestData = {
            contestName: form.name.value.trim(),
            tags: form.type.value,
            prize: parseFloat(form.price.value),
            entryFee: parseFloat(form.entryFee.value),
            description: form.description.value.trim(),
            deadline: startDate.toISOString(),
            taskSubmited: form.taskSubmitted.value.trim(),
            // Status is owned by the admin (server ignores creator status
            // changes): an approved contest stays live after an edit.
        }
        try {
            const file = form.image.files?.[0]
            contestData.img = file ? await imageUpload(file) : contest?.img
            const { data } = await axiosSecure.patch(`/contests/update/${id}`, contestData)
            if (data.modifiedCount > 0) {
                // Edited content (name/task/prize/deadline) must refresh cached
                // listings, the details page and the edit form.
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.root })
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.details(id) })
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.edit(id) })
                navigate('/dashboard/myCreated')
                const wasLive = contest?.status === 'Accepted'
                Swal.fire({
                    title: 'Updated!',
                    text: wasLive
                        ? 'Your contest was updated and stays live for participants.'
                        : 'Your contest was updated and remains under admin review.',
                    icon: 'success',
                })
            } else {
                toast.error('No changes were saved. Please try again.')
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Something went wrong. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const handleImageChange = image => {
        setImagePreview(URL.createObjectURL(image))
        setImageText(image.name)
    }

    if (isLoading || !contest) {
        return (
            <div className='flex min-h-[70vh] w-full items-center justify-center'>
                <DashboardHelmet title="Edit Contest" />
                <Spinner fullScreen={false} />
            </div>
        )
    }

    return (
        <div className='py-6'>
            <DashboardHelmet title="Edit Contest" />
            <div className="mb-6">
                <h1 className="font-display text-2xl font-extrabold">Edit Contest</h1>
                <p className="text-sm text-base-content/60">Update the details below — changes save immediately.</p>
            </div>

            <form onSubmit={handleSubmit} className="rounded-card bg-base-100 p-6 ring-1 ring-base-300 shadow-soft">
                <div className='grid grid-cols-1 lg:grid-cols-2 gap-10'>
                    <div className='space-y-6'>
                        <div>
                            <label htmlFor='name' className={labelClasses}>Contest Name</label>
                            <input
                                className={inputClasses}
                                name='name'
                                id='name'
                                type='text'
                                defaultValue={contest?.contestName}
                                placeholder='Contest Name'
                                required
                            />
                        </div>

                        <div>
                            <label htmlFor='category' className={labelClasses}>Contest Type</label>
                            <select
                                required
                                className={inputClasses}
                                name='type'
                                defaultValue={contest?.tags}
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
                            <label htmlFor='date' className={labelClasses}>Select Deadline</label>
                            <div className="rounded-btn bg-base-200 p-2 ring-1 ring-base-300 [&_.react-datepicker]:w-full [&_.react-datepicker]:border-none [&_.react-datepicker]:bg-transparent">
                                <DatePicker
                                    selected={startDate}
                                    onChange={setStartDate}
                                    minDate={new Date()}
                                    inline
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
                                        />
                                        <div className='max-w-[180px] truncate rounded-btn bg-primary px-3 py-1 font-semibold text-primary-content cursor-pointer hover:bg-secondary'>
                                            {imagePreview ? imageText : 'Replace Image'}
                                        </div>
                                    </label>
                                </div>
                            </div>
                            <div>
                                <img className="w-24 h-20 object-cover rounded-btn ring-1 ring-base-300" src={imagePreview || contest?.img} alt="Contest preview" />
                            </div>
                        </div>
                        <div className='flex justify-between gap-4'>
                            <div className='flex-1'>
                                <label htmlFor='price' className={labelClasses}>Prize</label>
                                <input
                                    min={0.5} step='0.01'
                                    className={inputClasses}
                                    name='price'
                                    id='price'
                                    type='number'
                                    placeholder='Price'
                                    defaultValue={contest?.prize}
                                    required
                                />
                            </div>
                            <div className='flex-1'>
                                <label htmlFor='entryFee' className={labelClasses}>Entry Fee</label>
                                <input
                                    min={0} step='0.01'
                                    className={inputClasses}
                                    name='entryFee'
                                    type='number'
                                    placeholder='Entry Fee'
                                    defaultValue={contest?.entryFee}
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor='taskSubmitted' className={labelClasses}>Task Submitted</label>
                            <textarea
                                className={`${inputClasses} h-28`}
                                name='taskSubmitted'
                                defaultValue={contest?.taskSubmited}
                                required
                            ></textarea>
                        </div>

                        <div>
                            <label htmlFor='description' className={labelClasses}>Description</label>
                            <textarea
                                id='description'
                                className={`${inputClasses} h-28`}
                                name='description'
                                defaultValue={contest?.description}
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
                    {loading ? <TbFidgetSpinner className='animate-spin' /> : 'Update & Continue'}
                </button>
            </form>
        </div>
    );
};

export default EditContest;
