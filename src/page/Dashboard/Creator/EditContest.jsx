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
import { phaseOf } from "../../../utils/contest";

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
        const sendForReview = e.nativeEvent.submitter?.value === 'review'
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
            ...(sendForReview ? { submitForReview: true } : {}),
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

    const phase = phaseOf(contest)
    const locked = (contest?.participation || 0) > 0

    return (
        <div>
            <DashboardHelmet title="Edit Contest" />
            <DashHeader eyebrow="Creator" title="Edit contest" subtitle={phase === 'rejected' ? "Fix the points below, then resubmit for review." : phase === 'draft' ? "Finish the details, then submit it for review." : "Update the details below. Changes save immediately."} />

            {phase === 'rejected' && (
                <div className="mb-8 border-[1.5px] border-error border-l-8 p-5" role="alert">
                    <p className="label-mono text-error">Rejected by admin</p>
                    <p className="mt-1 font-medium">{contest.rejectionReason || 'No reason was given.'}</p>
                    <p className="mt-2 text-sm text-base-content/80">Saving your changes sends the contest back to review.</p>
                </div>
            )}
            {locked && (
                <p className="mb-8 border-[1.5px] border-base-content p-4 text-sm">
                    <span className="label-mono mr-2 text-primary">Locked terms</span>
                    {contest.participation} {contest.participation === 1 ? 'person has' : 'people have'} entered, so the prize and entry fee can&rsquo;t change and the deadline can only move later.
                </p>
            )}

            <form onSubmit={handleSubmit}>
                <ContestFields
                    contest={contest}
                    startDate={startDate}
                    setStartDate={setStartDate}
                    imageText={imageText}
                    imagePreview={imagePreview}
                    onImageChange={handleImageChange}
                    errors={errors}
                    lockTerms={locked}
                />
                <div className="mt-8 flex flex-wrap justify-end gap-3 border-t-[1.5px] border-base-content pt-6">
                    {phase === 'draft' && (
                        <button disabled={loading} type="submit" value="review" className="btn btn-outline min-w-48 disabled:cursor-not-allowed">Save &amp; submit for review</button>
                    )}
                    <button disabled={loading} type="submit" value="save" className="btn btn-primary min-w-48 disabled:cursor-not-allowed">
                        {loading ? <><TbFidgetSpinner className="animate-spin" /> Saving…</> : phase === 'rejected' ? "Save & resubmit" : phase === 'draft' ? "Save draft" : "Save changes"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default EditContest;
