import toast from "react-hot-toast";
import { TbFidgetSpinner } from "react-icons/tb";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ContestFields from "../../../components/ContestFields";
import DashHeader from "../../../components/shared/DashHeader";
import { useEffect, useState } from "react";
import { imageUpload } from "../../../utils";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useRole from "../../../hooks/useRole";
import DashboardHelmet from "../../../components/DashboardHelmet";
import Spinner from "../../../components/shared/Spinner";
import { queryKeys } from "../../../utils/queryKeys";

const EditContest = () => {
    const { id } = useParams()
    const { role } = useRole()
    const axiosSecure = useAxiosSecure()
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [imagePreview, setImagePreview] = useState()
    const [imageText, setImageText] = useState('Current image kept')
    const [errors, setErrors] = useState({})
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
        const nextErrors = {}
        if (!(parseFloat(form.price.value) > 0)) nextErrors.price = 'Prize amount must be greater than 0'
        if (parseFloat(form.entryFee.value) < 0) nextErrors.entryFee = 'Entry fee cannot be negative'
        setErrors(nextErrors)
        if (Object.keys(nextErrors).length) {
            setLoading(false)
            return
        }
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
            if (data.matchedCount > 0) {
                // Edited content (name/task/prize/deadline) must refresh cached
                // listings, the details page and the edit form.
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.root })
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.details(id) })
                queryClient.invalidateQueries({ queryKey: queryKeys.contests.edit(id) })
                navigate(role === 'admin' ? '/dashboard/manageContest' : '/dashboard/myCreated')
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
            <div>
                <DashboardHelmet title="Edit Contest" />
                <Spinner fullScreen={false} />
            </div>
        )
    }

    return (
        <div>
            <DashboardHelmet title="Edit Contest" />
            <DashHeader eyebrow="Creator" title="Edit contest" subtitle="Update the details below. Changes save immediately." />

            <form onSubmit={handleSubmit}>
                <ContestFields
                    contest={contest}
                    startDate={startDate}
                    setStartDate={setStartDate}
                    imageText={imageText}
                    imagePreview={imagePreview}
                    onImageChange={handleImageChange}
                    errors={errors}
                />
                <div className="mt-8 flex justify-end border-t-[1.5px] border-base-content pt-6">
                    <button disabled={loading} type="submit" className="btn btn-primary min-w-48 disabled:cursor-not-allowed">
                        {loading ? <><TbFidgetSpinner className="animate-spin" /> Saving…</> : "Save changes"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditContest;
