import useAuth from "../../../hooks/useAuth";
import { FaSpinner } from "react-icons/fa";
import toast from "react-hot-toast";
import { imageUpload } from "../../../utils";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardHelmet from "../../../components/DashboardHelmet";
import { queryKeys } from "../../../utils/queryKeys";
import DashHeader from "../../../components/shared/DashHeader";

const Profile = () => {
    const { user, updateUserProfile } = useAuth();
    const [imagePreview, setImagePreview] = useState();
    const [imageText, setImageText] = useState("Upload Image");
    const [saving, setSaving] = useState(false);
    const [nameError, setNameError] = useState("");
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();

    const handleUpdate = async (e) => {
        e.preventDefault();
        const form = e.target;
        const name = form.name.value.trim();
        const address = form.address.value.trim();
        const image = form.image.files[0];
        if (!name) {
            setNameError("Name cannot be empty");
            return;
        }
        setNameError("");
        setSaving(true);
        try {
            // Image is optional — without a new upload we keep the current one.
            const img_url = image ? await imageUpload(image) : user?.photoURL || "";
            await updateUserProfile(name, img_url);
            const updateInfo = { address, name, img_url };
            const { data } = await axiosSecure.put(`/user/update/${encodeURIComponent(user?.email)}`, updateInfo);
            // matchedCount: the row was found and saved, even if values were unchanged.
            if (data.matchedCount > 0) {
                queryClient.invalidateQueries({ queryKey: queryKeys.user(user?.email) });
                form.reset();
                setImageText("Upload Image");
                setImagePreview(undefined);
                toast.success("Profile updated");
            } else {
                toast.error("Could not find your account to update");
            }
        } catch (error) {
            toast.error(error?.response?.data?.message || error?.message);
        } finally {
            setSaving(false);
        }
    };

    const handleImageChange = (image) => {
        setImagePreview(URL.createObjectURL(image));
        setImageText(image.name);
    };

    const { data: userDb = {} } = useQuery({
        queryKey: queryKeys.user(user?.email),
        enabled: !!user?.email,
        queryFn: async () => {
            const { data } = await axiosSecure.get(`/user/${encodeURIComponent(user?.email)}`);
            return data;
        },
    });

    const { data: userStatistics = {} } = useQuery({
        queryKey: queryKeys.winRate(user?.email),
        enabled: !!user?.email,
        queryFn: async () => {
            const { data } = await axiosSecure.get(`/userWin/${encodeURIComponent(user?.email)}`);
            return data;
        },
    });

    const attemptedCount = Number(userStatistics.attemptedCount) || 0;
    const completedCount = Number(userStatistics.completedCount) || 0;
    const winRate = attemptedCount > 0 ? (completedCount * 100) / attemptedCount : 0;
    const winRateDisplay = winRate > 0 ? winRate.toFixed(2) : "0";

    return (
        <div>
            <DashboardHelmet title="Profile" />
            <DashHeader eyebrow="Account" title="My profile" subtitle="Your details and contest record." />

            <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
                {/* Identity */}
                <section className="border-[1.5px] border-base-content p-5 lg:self-start">
                    <img
                        alt={`${user?.displayName || "User"} avatar`}
                        src={user?.photoURL}
                        className="h-28 w-28 rounded-full border-[1.5px] border-base-content object-cover"
                    />
                    <h2 className="mt-4 text-2xl font-semibold">{user?.displayName}</h2>
                    <dl className="mt-3 space-y-3 text-sm">
                        <div>
                            <dt className="label-mono text-base-content/75">Email</dt>
                            <dd className="break-all">{user?.email}</dd>
                        </div>
                        <div>
                            <dt className="label-mono text-base-content/75">Address</dt>
                            <dd>{userDb?.address ? userDb?.address : "Not provided"}</dd>
                        </div>
                    </dl>
                    <button className="btn btn-primary btn-sm mt-5" onClick={() => document.getElementById("my_modal_3").showModal()}>
                        Update profile
                    </button>
                </section>

                {/* Activity stats */}
                <section aria-labelledby="activity-heading">
                    <h2 id="activity-heading" className="label-mono border-b-[1.5px] border-base-content pb-2 text-base-content/80">Activity</h2>
                    <dl className="grid grid-cols-3 border-b border-base-content/40">
                        <div className="border-r border-base-content/40 py-5 pr-4">
                            <dt className="label-mono text-base-content/75">Entered</dt>
                            <dd className="mt-2 font-display text-5xl font-semibold">{attemptedCount}</dd>
                        </div>
                        <div className="border-r border-base-content/40 px-4 py-5">
                            <dt className="label-mono text-base-content/75">Won</dt>
                            <dd className="mt-2 font-display text-5xl font-semibold">{completedCount}</dd>
                        </div>
                        <div className="py-5 pl-4">
                            <dt className="label-mono text-base-content/75">Win rate</dt>
                            <dd className="mt-2 font-display text-5xl font-semibold text-primary" aria-label={`${winRateDisplay} percent`}>
                                {winRateDisplay}<span className="text-2xl">%</span>
                            </dd>
                        </div>
                    </dl>
                    <div
                        className="mt-5 h-2 border-[1.5px] border-base-content"
                        role="progressbar"
                        aria-label="Win rate"
                        aria-valuenow={Math.round(winRate)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                    >
                        <div className="h-full bg-primary" style={{ width: `${Math.min(100, winRate)}%` }} />
                    </div>
                    {attemptedCount === 0 && (
                        <p className="mt-5 text-base-content/80">No entries yet. Join a contest to start your record.</p>
                    )}
                </section>
            </div>

            {/* Update profile dialog */}
            <dialog id="my_modal_3" className="modal">
                <div className="modal-box border-[1.5px] border-base-content bg-base-100 shadow-hard">
                    <form method="dialog">
                        <button className="btn btn-ghost btn-sm absolute right-2 top-2" aria-label="Close">✕</button>
                    </form>
                    <form onSubmit={handleUpdate} className="space-y-5" noValidate>
                        <h3 className="text-2xl font-semibold">Update profile</h3>

                        <div>
                            <label className="label-mono mb-1.5 block text-base-content/80" htmlFor="name">Name</label>
                            <input
                                id="name"
                                autoComplete="name"
                                name="name"
                                className="input w-full"
                                type="text"
                                defaultValue={user?.displayName || ""}
                                aria-invalid={!!nameError}
                                aria-describedby="name-err"
                            />
                            {nameError && <p id="name-err" role="alert" className="mt-1 text-sm font-medium text-error">{nameError}</p>}
                        </div>

                        <div>
                            <label className="label-mono mb-1.5 block text-base-content/80" htmlFor="image">Photo (optional)</label>
                            <div className="flex items-center gap-4 border-[1.5px] border-dashed border-base-content p-3">
                                {imagePreview && <img className="h-16 w-16 shrink-0 rounded-full border-[1.5px] border-base-content object-cover" src={imagePreview} alt="New profile preview" />}
                                <div className="min-w-0 flex-1">
                                    <input
                                        onChange={(e) => e.target.files[0] && handleImageChange(e.target.files[0])}
                                        className="file-input file-input-sm w-full"
                                        type="file"
                                        name="image"
                                        id="image"
                                        accept="image/*"
                                    />
                                    <p className="mt-1.5 truncate text-sm text-base-content/75">{imageText === "Upload Image" ? "A square photo looks best." : imageText}</p>
                                </div>
                            </div>
                        </div>

                        <div>
                            <label className="label-mono mb-1.5 block text-base-content/80" htmlFor="address">Address</label>
                            <input name="address" id="address" className="input w-full" type="text" defaultValue={userDb?.address || ""} />
                        </div>

                        <button disabled={saving} type="submit" className="btn btn-primary w-full disabled:cursor-not-allowed">
                            {saving ? (<><FaSpinner className="animate-spin" /> Saving…</>) : "Save changes"}
                        </button>
                    </form>
                </div>
                <form method="dialog" className="modal-backdrop">
                    <button aria-label="Close dialog">close</button>
                </form>
            </dialog>
        </div>
    );
};

export default Profile;
