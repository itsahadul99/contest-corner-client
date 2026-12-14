import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useAuth from "./useAuth";
import useAxiosSecure from "./useAxiosSecure";
import { queryKeys } from "../utils/queryKeys";

// In-app notifications for the signed-in user. Polls once a minute (and on
// tab focus) so the bell stays fresh without websockets.
const useNotifications = ({ limit = 10, scope = 'recent' } = {}) => {
    const { user } = useAuth()
    const axiosSecure = useAxiosSecure()
    const queryClient = useQueryClient()
    const key = queryKeys.notifications(user?.email, `${scope}-${limit}`)

    const { data, isLoading } = useQuery({
        queryKey: key,
        enabled: !!user?.email,
        refetchInterval: 60_000,
        refetchOnWindowFocus: true,
        queryFn: async () => (await axiosSecure.get(`/notifications?limit=${limit}`)).data,
    })

    const refresh = () => queryClient.invalidateQueries({ queryKey: ['notifications'] })
    const markRead = useMutation({ mutationFn: id => axiosSecure.patch(`/notifications/${id}/read`), onSuccess: refresh })
    const markAllRead = useMutation({ mutationFn: () => axiosSecure.post('/notifications/read-all'), onSuccess: refresh })
    const remove = useMutation({ mutationFn: id => axiosSecure.delete(`/notifications/${id}`), onSuccess: refresh })

    return { items: data?.items || [], unread: data?.unread || 0, isLoading, markRead, markAllRead, remove }
}

export default useNotifications
