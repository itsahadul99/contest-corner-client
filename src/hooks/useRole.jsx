import { useQuery } from "@tanstack/react-query";
import useAuth from "./useAuth";
import useAxiosSecure from "./useAxiosSecure";
import { queryKeys } from "../utils/queryKeys";

// Returns the current user's role, account status and load state.
// Shape: { role, status, isLoading }
const useRole = () => {
    const axiosSecure = useAxiosSecure()
    const { user, loading } = useAuth()
    const { data = {}, isLoading } = useQuery({
        queryKey: user?.email ? queryKeys.role(user.email) : ['role', 'idle'],
        enabled: !loading && !!user?.email,
        queryFn: async () => {
            const { data } = await axiosSecure.get(`/user/${user?.email}`)
            return data
        }
    })
    const role = data?.role
    const status = data?.status
    const creatorRequest = data?.creatorRequest
    return { role, status, creatorRequest, isLoading }
};

export default useRole;