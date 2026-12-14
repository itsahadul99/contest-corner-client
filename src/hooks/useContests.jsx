import { useQuery } from "@tanstack/react-query";
import useAxiosSecure from "./useAxiosSecure";
import { queryKeys } from "../utils/queryKeys";

// Admin-only: all contests regardless of status (for approval/rejection).
// Returns a plain array — used by the admin "Manage Contests" page.
const useContests = () => {
    const axiosSecure = useAxiosSecure()
    const { data: contests = [], isLoading, isError, refetch } = useQuery({
        queryKey: queryKeys.contests.all,
        queryFn: async () => {
            const { data } = await axiosSecure.get('/contests/all')
            return data
        }
    })
    return [contests, isLoading, refetch, isError]
};

export default useContests;
