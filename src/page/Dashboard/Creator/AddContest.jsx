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
        const prize = parseFloat(form.price.value) || 0
        const entryFee = parseFloat(form.entryFee.value) || 0
        const nextErrors = {}
        if (prize <= 0) nextErrors.price = 'Prize amount must be greater than 0'
        if (entryFee < 0) nextErrors.entryFee = 'Entry fee cannot be negative'
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) return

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
                navigate(role === 'admin' ? '/dashboard/manageContest' : '/dashboard/myCreated')
                Swal.fire({
                    title: "Success!",
                    text: role === 'admin' ? "Contest added and published." : "You added the contest. Wait for admin approval",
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
            <DashHeader eyebrow="Creator" title="Add a contest" subtitle="Fill in the details below. It goes live once an admin approves it." />

            <form onSubmit={handleSubmit}>
                <ContestFields
                    startDate={startDate}
                    setStartDate={setStartDate}
                    imageText={imageText}
                    imagePreview={imagePreview}
                    onImageChange={handleImageChange}
                    imageRequired
                    errors={errors}
                />
                <div className="mt-8 flex justify-end border-t-[1.5px] border-base-content pt-6">
                    <button disabled={loading} type="submit" className="btn btn-primary min-w-48 disabled:cursor-not-allowed">
                        {loading ? <><TbFidgetSpinner className="animate-spin" /> Saving…</> : "Submit for review"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddContest;
