import { useQuery, useQueryClient } from "@tanstack/react-query";
import DropdownMenu from "../../../components/DropdownMenu";
import Spinner from "../../../components/shared/Spinner";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import DashboardHelmet from "../../../components/DashboardHelmet";
import ErrorState from "../../../components/shared/ErrorState";
import { queryKeys } from "../../../utils/queryKeys";
import DashHeader from "../../../components/shared/DashHeader";
import StatusTag from "../../../components/shared/StatusTag";
import { useState } from "react";

const ROLE_TONE = { admin: "solid", creator: "outline", user: "muted" };
const ROLES = ["all", "admin", "creator", "user"];

const ManageUsers = () => {
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const { data: users = [], refetch, isLoading, isError } = useQuery({
        queryKey: queryKeys.users(),
        queryFn: async () => {
            const { data } = await axiosSecure.get("/users");
            return data;
        },
    });

    const handleDelete = async (user) => {
        if (user?.role === "admin") {
            toast.error("Admins cannot be deleted");
            return;
        }
        const { isConfirmed } = await Swal.fire({
            title: "Are you sure?",
            text: `Delete "${user?.name || user?.email}"? This cannot be undone.`,
            icon: "warning",
            showCancelButton: true,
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

    const applications = users.filter((u) => u?.creatorRequest?.status === "pending");

    const decide = async (user, approve) => {
        try {
            if (approve) await axiosSecure.patch(`/user/update/${encodeURIComponent(user.email)}`, { role: "creator" });
            else await axiosSecure.patch(`/creator-request/${encodeURIComponent(user.email)}/reject`);
            toast.success(approve ? `${user.name || user.email} is now a creator` : "Application declined");
            refetch();
            queryClient.invalidateQueries({ queryKey: queryKeys.role() });
            queryClient.invalidateQueries({ queryKey: ["stats"] });
        } catch (err) {
            toast.error(err?.response?.data?.message || "Could not update the application");
        }
    };

    const q = search.trim().toLowerCase();
    const visible = users.filter((u) =>
        (roleFilter === "all" || (u?.role || "user") === roleFilter) &&
        (!q || `${u?.name || ""} ${u?.email || ""}`.toLowerCase().includes(q))
    );

    return (
        <div>
            <DashboardHelmet title="Manage Users" />
            <DashHeader
                eyebrow="Admin"
                title="Manage users"
                subtitle="Change roles, block accounts, or remove users."
                aside={`${isLoading ? "…" : users.length} users`}
            />

            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : users.length === 0 ? (
                <p className="border-[1.5px] border-dashed border-base-content/50 p-10 font-medium text-base-content/80">
                    No users yet. They appear here as people sign up.
                </p>
            ) : (
                <>
                    {applications.length > 0 && (
                        <section className="mb-8 border-[1.5px] border-base-content" aria-label="Creator applications">
                            <p className="label-mono border-b-[1.5px] border-base-content bg-primary px-4 py-2 text-primary-content">
                                {applications.length} creator application{applications.length > 1 ? "s" : ""} waiting
                            </p>
                            <ul>
                                {applications.map((u) => (
                                    <li key={u._id} className="flex flex-wrap items-center justify-between gap-3 border-b border-base-content px-4 py-3 last:border-b-0">
                                        <div className="min-w-0">
                                            <p className="font-semibold">{u.name || u.email} <span className="text-base-content/70 font-normal">· {u.email}</span></p>
                                            {u.creatorRequest?.note && <p className="mt-0.5 text-sm text-base-content/80">“{u.creatorRequest.note}”</p>}
                                        </div>
                                        <div className="flex gap-2">
                                            <button onClick={() => decide(u, true)} className="btn btn-primary btn-xs">Approve</button>
                                            <button onClick={() => decide(u, false)} className="btn btn-outline btn-xs">Decline</button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                        <div className="w-full sm:max-w-xs">
                            <label htmlFor="user-search" className="label-mono mb-1.5 block text-base-content/80">Search</label>
                            <input
                                id="user-search"
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Name or email"
                                className="input w-full"
                            />
                        </div>
                        <div role="group" aria-label="Filter by role" className="flex flex-wrap gap-2">
                            {ROLES.map((r) => (
                                <button
                                    key={r}
                                    type="button"
                                    aria-pressed={roleFilter === r}
                                    onClick={() => setRoleFilter(r)}
                                    className={`label-mono border-[1.5px] border-base-content px-3 py-2 ${roleFilter === r ? "bg-base-content text-base-100" : "hover:bg-base-200"}`}
                                >
                                    {r}
                                </button>
                            ))}
                        </div>
                    </div>

                    {visible.length === 0 ? (
                        <p className="border-[1.5px] border-dashed border-base-content/50 p-10 font-medium text-base-content/80">
                            No users match that filter.{" "}
                            <button type="button" className="text-primary underline" onClick={() => { setSearch(""); setRoleFilter("all"); }}>
                                Clear filters
                            </button>
                        </p>
                    ) : (
                        <div className="overflow-x-auto border-[1.5px] border-base-content">
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Status</th>
                                        <th>Role</th>
                                        <th><span className="sr-only">Actions</span></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {visible.map((user, idx) => (
                                        <tr key={user?._id} className="hover:bg-base-200/60">
                                            <td className="label-mono text-base-content/75">{idx + 1}</td>
                                            <td className="font-semibold">{user?.name || "Not found"}</td>
                                            <td className="text-base-content/80">{user?.email}</td>
                                            <td>
                                                {user?.status === "blocked" ? <StatusTag tone="error">Blocked</StatusTag> : <StatusTag tone="success">Active</StatusTag>}
                                            </td>
                                            <td><StatusTag tone={ROLE_TONE[user?.role] || "muted"}>{user?.role || "user"}</StatusTag></td>
                                            <td className="text-right">
                                                <DropdownMenu user={user} handleDelete={handleDelete} refetch={refetch} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default ManageUsers;
