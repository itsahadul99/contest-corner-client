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
        "flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm font-medium text-base-content data-[focus]:bg-base-content data-[focus]:text-base-100";

    return (
        <Menu>
            <MenuButton
                disabled={user?.role === "admin"}
                className="label-mono inline-flex items-center justify-center gap-2 border-[1.5px] border-base-content px-3 py-1.5 hover:bg-base-content hover:text-base-100 disabled:cursor-not-allowed disabled:border-base-content/30 disabled:text-base-content/30 disabled:hover:bg-transparent disabled:hover:text-base-content/30 data-[open]:bg-base-content data-[open]:text-base-100"
            >
                Actions
                <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </MenuButton>
            <Transition leave="transition ease-in duration-75" leaveFrom="opacity-100" leaveTo="opacity-0">
                <MenuItems
                    anchor="bottom end"
                    className="z-50 mt-1 w-52 border-[1.5px] border-base-content bg-base-100 p-1 text-sm shadow-hard focus:outline-none"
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
                    <div className="my-1 h-px bg-base-content/30" />
                    <MenuItem>
                        <button onClick={() => handleDelete(user)} className={`${itemClasses} text-error data-[focus]:bg-error data-[focus]:text-error-content`}>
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
