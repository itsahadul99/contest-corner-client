import { useQuery } from "@tanstack/react-query";
import DropdownMenu from "../../../components/DropdownMenu";
import Spinner from "../../../components/shared/Spinner";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardHelmet from "../../../components/DashboardHelmet";
import ErrorState from "../../../components/shared/ErrorState";
import { queryKeys } from "../../../utils/queryKeys";

const ROLE_BADGE = {
    admin: "bg-primary/10 text-primary",
    creator: "bg-secondary/10 text-secondary",
    user: "bg-base-300 text-base-content/70",
};

const ManageUsers = () => {
    const axiosSecure = useAxiosSecure();
    const { data: users = [], refetch, isLoading, isError } = useQuery({
        queryKey: queryKeys.users(),
        queryFn: async () => {
            const { data } = await axiosSecure.get("/users");
            return data;
        },
    });

    const handleDelete = async (user) => {
        if (user?.role === "admin") {
            toast.warning("Admins cannot be deleted");
            return;
        }
        const { isConfirmed } = await Swal.fire({
            title: "Are you sure?",
            text: `Delete "${user?.name || user?.email}"? This cannot be undone.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
            confirmButtonText: "Yes, delete",
        });
        if (!isConfirmed) return;
        try {
            const { data } = await axiosSecure.delete(`/user/delete/${user?._id}`);
            if (data.deletedCount > 0) {
                refetch();
                toast.success("Successfully deleted the user");
            } else {
                toast.error("User not found");
            }
        } catch (err) {
            toast.error(err?.response?.data?.message || err?.message || "Could not delete the user");
        }
    };

    return (
        <div className="py-6">
            <DashboardHelmet title="Manage Users" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-extrabold">Manage Users</h1>
                    <p className="text-sm text-base-content/60">Change roles, block accounts, or remove users.</p>
                </div>
                <span className="rounded-full bg-primary/10 px-4 py-1.5 text-sm font-bold text-primary">
                    Total users: {isLoading ? "…" : users.length}
                </span>
            </div>

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : users.length === 0 ? (
                <p className="py-14 text-center font-medium text-base-content/60">No users yet — they appear as they sign up.</p>
            ) : (
                <div className="overflow-hidden rounded-card bg-base-100 ring-1 ring-base-300 shadow-soft">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="bg-base-200 text-left text-xs uppercase tracking-wide text-base-content/60">
                                    <th className="px-5 py-3.5 font-semibold md:px-6">#</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Name</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Email</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Status</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Role</th>
                                    <th className="px-5 py-3.5 font-semibold md:px-6">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((user, idx) => (
                                    <tr key={user?._id} className={`border-t border-base-300 transition-colors hover:bg-base-200/60 ${idx % 2 ? "bg-base-100" : "bg-base-100"}`}>
                                        <td className="px-5 py-3 text-base-content/50 md:px-6">{idx + 1}</td>
                                        <td className="px-5 py-3 font-semibold md:px-6">{user?.name || "Not Found"}</td>
                                        <td className="px-5 py-3 text-base-content/70 md:px-6">{user?.email}</td>
                                        <td className="px-5 py-3 md:px-6">
                                            {user?.status === "blocked" ? (
                                                <span className="rounded-full bg-error/10 px-3 py-1 text-xs font-semibold capitalize text-error">Blocked</span>
                                            ) : (
                                                <span className="rounded-full bg-success/10 px-3 py-1 text-xs font-semibold capitalize text-success">Active</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3 md:px-6">
                                            <span className={`inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${ROLE_BADGE[user?.role] || ROLE_BADGE.user}`}>
                                                {user?.role}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3 md:px-6">
                                            <DropdownMenu user={user} handleDelete={handleDelete} refetch={refetch} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageUsers;
