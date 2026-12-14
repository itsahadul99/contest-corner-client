import { useState } from "react";
import { TbFidgetSpinner } from "react-icons/tb";
import useAuth from "../../../hooks/useAuth";
import ContestFields from "../../../components/ContestFields";
import DashHeader from "../../../components/shared/DashHeader";
import { imageUpload } from "../../../utils";
import Swal from "sweetalert2";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useRole from "../../../hooks/useRole";
import DashboardHelmet from "../../../components/DashboardHelmet";
import { queryKeys } from "../../../utils/queryKeys";

const AddContest = () => {
    const [loading, setLoading] = useState(false)
    const [imagePreview, setImagePreview] = useState()
    const [imageText, setImageText] = useState('No file chosen')
    const [errors, setErrors] = useState({})
    const [startDate, setStartDate] = useState(new Date())
    const axiosSecure = useAxiosSecure()
    const { status, role } = useRole()
    const { user } = useAuth()
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const handleSubmit = async e => {
        e.preventDefault()
        if (status === 'blocked') {
            return toast.error("You are blocked. Can't add any contest")
        }
        const form = e.target
        // Which button was pressed: save a draft, or send it for review / publish.
        const draft = e.nativeEvent.submitter?.value === 'draft'
        const prize = parseFloat(form.price.value) || 0
        const entryFee = parseFloat(form.entryFee.value) || 0
        const contestName = form.name.value.trim()
        const description = form.description.value.trim()
        const taskSubmitted = form.taskSubmitted.value.trim()
        const image = form.image.files[0]

        const nextErrors = {}
        if (!contestName) return toast.error('Give the contest a name first')
        if (!draft) {
            if (prize <= 0) nextErrors.price = 'Prize amount must be greater than 0'
            if (!description) return toast.error('Add a description')
            if (!taskSubmitted) return toast.error('Describe the task participants must complete')
            if (!image) return toast.error('Add a cover image')
        }
        if (entryFee < 0) nextErrors.entryFee = 'Entry fee cannot be negative'
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return

        setLoading(true)
        try {
            const contestData = {
                contestName,
                tags: form.type.value,
                prize,
                entryFee,
                img: image ? await imageUpload(image) : '',
                description,
                deadline: startDate,
                taskSubmited: taskSubmitted,
                draft,
            }
            const { data } = await axiosSecure.post('/addContest', contestData)
            if (data.insertedId) {
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.root })
                queryClient.invalidateQueries({ queryKey: queryKeys.myCreated(user?.email) })
                queryClient.invalidateQueries({ queryKey: ['stats'] })
                navigate(role === 'admin' ? '/dashboard/manageContest' : '/dashboard/myCreated')
                Swal.fire({
                    title: draft ? "Draft saved" : role === 'admin' ? "Published" : "Sent for review",
                    text: draft
                        ? "Only you can see it. Submit it for review from My Contests when it's ready."
                        : role === 'admin' ? "The contest is live." : "An admin will review it. You'll see the outcome in My Contests.",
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
        <div>
            <DashboardHelmet title="Add Contest" />
            <DashHeader eyebrow="Creator" title="Add a contest" subtitle={role === 'admin' ? "Contests you add go live immediately." : "Save a draft while you work, then send it for review. It goes live once an admin approves it."} />

            <form onSubmit={handleSubmit} noValidate>
                <ContestFields
                    startDate={startDate}
                    setStartDate={setStartDate}
                    imageText={imageText}
                    imagePreview={imagePreview}
                    onImageChange={handleImageChange}
                    requireAll={false}
                    errors={errors}
                />
                <div className="mt-8 flex flex-wrap justify-end gap-3 border-t-[1.5px] border-base-content pt-6">
                    <button disabled={loading} type="submit" value="draft" className="btn btn-outline min-w-40 disabled:cursor-not-allowed">Save draft</button>
                    <button disabled={loading} type="submit" value="review" className="btn btn-primary min-w-48 disabled:cursor-not-allowed">
                        {loading ? <><TbFidgetSpinner className="animate-spin" /> Saving…</> : role === 'admin' ? "Publish" : "Submit for review"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddContest;
