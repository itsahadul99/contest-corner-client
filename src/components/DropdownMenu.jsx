/* eslint-disable react/prop-types */
import { Menu, MenuButton, MenuItem, MenuItems, Transition } from "@headlessui/react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import useAxiosSecure from "../hooks/useAxiosSecure";
import { queryKeys } from "../utils/queryKeys";

const DropdownMenu = ({ user, handleDelete, refetch }) => {
    const axiosSecure = useAxiosSecure();
    const queryClient = useQueryClient();

    const { mutateAsync } = useMutation({
        mutationFn: async (updateInfo) => {
            const { data } = await axiosSecure.patch(`/user/update/${user?.email}`, updateInfo);
            return data;
        },
        onSuccess: () => {
            // Keep the users table AND the affected user's cached role/status in sync.
            queryClient.invalidateQueries({ queryKey: queryKeys.users() });
            queryClient.invalidateQueries({ queryKey: queryKeys.role() });
            refetch();
            toast.success("Successfully updated user");
        },
    });

    const handleRole = async (selected) => {
        try {
            await mutateAsync({ role: selected });
        } catch (error) {
            toast.error(error?.message);
        }
    };

    const handleBlock = async (status) => {
        try {
            await mutateAsync({ status });
        } catch (error) {
            toast.error(error?.message);
        }
    };

    const itemClasses =
        "group flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm text-base-content/80 transition-colors data-[focus]:bg-primary/10 data-[focus]:text-primary";

    return (
        <Menu>
            <MenuButton
                disabled={user?.role === "admin"}
                className="inline-flex w-full items-center justify-center gap-2 rounded-btn bg-primary px-3 py-1.5 text-sm font-semibold text-primary-content shadow-soft transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:bg-base-300 disabled:text-base-content/40 data-[open]:bg-secondary"
            >
                Actions
                <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </MenuButton>
            <Transition
                enter="transition ease-out duration-75"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="transition ease-in duration-100"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
            >
                <MenuItems
                    anchor="bottom end"
                    className="z-50 mt-1 w-52 origin-top-right rounded-card bg-base-100 p-1.5 text-sm shadow-soft-lg ring-1 ring-base-300 focus:outline-none"
                >
                    <MenuItem>
                        <button onClick={() => handleRole("admin")} className={itemClasses}>
                            Make Admin
                        </button>
                    </MenuItem>
                    <MenuItem>
                        <button onClick={() => handleRole("creator")} className={itemClasses}>
                            Make Creator
                        </button>
                    </MenuItem>
                    <MenuItem>
                        <button onClick={() => handleRole("user")} className={itemClasses}>
                            Make User
                        </button>
                    </MenuItem>
                    <div className="my-1 h-px bg-base-300" />
                    <MenuItem>
                        <button onClick={() => handleDelete(user?._id)} className={`${itemClasses} data-[focus]:bg-error/10 data-[focus]:text-error`}>
                            Delete
                        </button>
                    </MenuItem>
                    <MenuItem>
                        <button
                            onClick={() => handleBlock(user?.status === "unblocked" ? "blocked" : "unblocked")}
                            className={`${itemClasses} ${user?.status === "unblocked" ? "text-warning" : "text-success"}`}
                        >
                            {user?.status === "unblocked" ? "Block" : "Unblock"}
                        </button>
                    </MenuItem>
                </MenuItems>
            </Transition>
        </Menu>
    );
};

export default DropdownMenu;
