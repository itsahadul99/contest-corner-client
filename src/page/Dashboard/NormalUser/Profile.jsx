import useAuth from "../../../hooks/useAuth";
import { FaSpinner } from "react-icons/fa";
import toast from "react-hot-toast";
import { imageUpload } from "../../../utils";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardHelmet from "../../../components/DashboardHelmet";
import { queryKeys } from "../../../utils/queryKeys";

const inputClasses =
    "w-full rounded-btn border border-base-300 bg-base-200 px-4 py-2 text-base-content placeholder:text-base-content/40 focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";
const labelClasses = "mb-1.5 block text-sm font-medium text-base-content/70";

const Profile = () => {
    const { user, updateUserProfile } = useAuth();
    const [imagePreview, setImagePreview] = useState();
    const [imageText, setImageText] = useState("Upload Image");
    const [saving, setSaving] = useState(false);
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();

    const handleUpdate = async (e) => {
        e.preventDefault();
        const form = e.target;
        const name = form.name.value.trim();
        const address = form.address.value.trim();
        const image = form.image.files[0];
        if (!name) {
            toast.error("Name cannot be empty");
            return;
        }
        setSaving(true);
        try {
            // Image is optional — without a new upload we keep the current one.
            const img_url = image ? await imageUpload(image) : user?.photoURL || "";
            await updateUserProfile(name, img_url);
            const updateInfo = { address, name, img_url };
            const { data } = await axiosSecure.put(`/user/update/${encodeURIComponent(user?.email)}`, updateInfo);
            if (data.modifiedCount > 0) {
                queryClient.invalidateQueries({ queryKey: queryKeys.user(user?.email) });
                form.reset();
                setImageText("Upload Image");
                setImagePreview(undefined);
                toast.success("Successfully updated !!");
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
        <div className="py-6">
            <DashboardHelmet title="Profile" />
            <div className="mx-auto max-w-3xl overflow-hidden rounded-card bg-base-100 ring-1 ring-base-300 shadow-soft">
                {/* Cover */}
                <div aria-hidden="true" className="relative h-32 bg-gradient-to-r from-primary via-primary to-secondary md:h-36">
                    <div className="absolute -top-8 right-8 h-28 w-28 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute -bottom-10 left-16 h-28 w-28 rounded-full bg-black/10 blur-2xl" />
                </div>

                <div className="px-6 pb-6">
                    {/* Identity */}
                    <div className="-mt-12 flex flex-col items-center text-center">
                        <img
                            alt={`${user?.displayName || "User"} avatar`}
                            src={user?.photoURL}
                            className="h-24 w-24 rounded-full object-cover ring-4 ring-base-100"
                        />
                        <h1 className="mt-3 font-display text-2xl font-extrabold">{user?.displayName}</h1>
                        <p className="text-sm text-base-content/60">{user?.email}</p>
                        <p className="mt-1 text-sm">
                            <span className="font-medium text-base-content/50">Address: </span>
                            <span className="font-semibold">{userDb?.address ? userDb?.address : "Not Provided"}</span>
                        </p>
                        <button
                            className="btn btn-primary btn-sm mt-4"
                            onClick={() => document.getElementById("my_modal_3").showModal()}
                        >
                            Update Profile
                        </button>
                    </div>

                    {/* Activity stats */}
                    <div className="mt-8 rounded-card bg-base-200 p-6">
                        <h2 className="text-center font-display text-lg font-bold">Your Current Activity Status</h2>
                        <div className="mt-5 flex flex-col items-center gap-6 sm:flex-row sm:justify-center">
                            <div className="space-y-1.5 text-center text-sm font-semibold sm:text-left md:text-base">
                                <p>
                                    Registration Contest: <span className="text-primary">{attemptedCount}</span> times
                                </p>
                                <p>
                                    Won the Contest: <span className="text-secondary">{completedCount}</span> times
                                </p>
                            </div>
                            <div className="text-center">
                                <div
                                    className={`radial-progress ${winRate > 0 ? "text-primary" : "text-base-content/30"}`}
                                    style={{ "--value": winRateDisplay }}
                                    role="progressbar"
                                    aria-valuenow={Math.round(winRate)}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                >
                                    {winRateDisplay}%
                                </div>
                                <p className="mt-1 text-xs font-semibold italic text-base-content/60">Win rate</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Update profile dialog */}
            <dialog id="my_modal_3" className="modal">
                <div className="modal-box rounded-card bg-base-100">
                    <form method="dialog">
                        <button className="btn btn-circle btn-ghost btn-sm absolute right-2 top-2 text-base-content/60">✕</button>
                    </form>
                    <form onSubmit={handleUpdate} className="space-y-4">
                        <h3 className="text-center font-display text-lg font-bold">Update Profile</h3>

                        <div>
                            <label className={labelClasses} htmlFor="name">
                                Update Name:
                            </label>
                            <input id="name" autoComplete="name" name="name" className={inputClasses} type="text" />
                        </div>

                        {/* Optional photo upload */}
                        <div className="rounded-btn bg-base-200 p-4">
                            <div className="flex flex-wrap items-center justify-center gap-4">
                                <label htmlFor="image" className="cursor-pointer">
                                    <span className="inline-block max-w-[180px] truncate rounded-full bg-secondary px-4 py-1.5 text-sm font-semibold text-secondary-content hover:bg-primary">
                                        {imageText}
                                    </span>
                                    <input
                                        onChange={(e) => handleImageChange(e.target.files[0])}
                                        className="sr-only"
                                        type="file"
                                        name="image"
                                        id="image"
                                        accept="image/*"
                                    />
                                </label>
                                {imagePreview && <img className="h-20 w-24 rounded-btn object-cover ring-1 ring-base-300" src={imagePreview} alt="New profile preview" />}
                            </div>
                            {!imagePreview && <p className="mt-2 text-center text-xs text-base-content/50">Optional — a square photo looks best.</p>}
                        </div>

                        <div>
                            <label className={labelClasses} htmlFor="address">
                                Address:
                            </label>
                            <input name="address" id="address" className={inputClasses} type="text" />
                        </div>

                        <button
                            disabled={saving}
                            type="submit"
                            className="btn btn-primary w-full disabled:cursor-not-allowed"
                        >
                            {saving ? (
                                <>
                                    <FaSpinner className="animate-spin" /> Saving…
                                </>
                            ) : (
                                "Update"
                            )}
                        </button>
                    </form>
                </div>
            </dialog>
        </div>
    );
};

export default Profile;
