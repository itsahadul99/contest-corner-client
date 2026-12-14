import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useAuth from "./useAuth";
import useAxiosSecure from "./useAxiosSecure";

// Bookmarked contests for the signed-in user. One ids query feeds every
// bookmark button; toggling is optimistic and rolls back on failure.
const useSaved = () => {
    const { user } = useAuth()
    const axiosSecure = useAxiosSecure()
    const queryClient = useQueryClient()
    const navigate = useNavigate()
    const location = useLocation()
    const key = ['saved', 'ids', user?.email]

    const { data: ids = [] } = useQuery({
        queryKey: key,
        enabled: !!user?.email,
        staleTime: 60_000,
        queryFn: async () => (await axiosSecure.get('/saved/ids')).data,
    })

    const isSaved = id => ids.includes(String(id))

    const toggle = async id => {
        if (!user) {
            toast('Log in to save contests')
            return navigate('/login', { state: location.pathname })
        }
        const sid = String(id)
        const was = ids.includes(sid)
        queryClient.setQueryData(key, old => (was ? (old || []).filter(x => x !== sid) : [...(old || []), sid]))
        try {
            if (was) await axiosSecure.delete(`/saved/${sid}`)
            else await axiosSecure.put(`/saved/${sid}`)
            queryClient.invalidateQueries({ queryKey: ['saved', 'list'] })
            toast.success(was ? 'Removed from saved' : 'Saved for later')
        } catch {
            queryClient.setQueryData(key, ids)
            toast.error('Could not update saved contests')
        }
    }

    return { ids, isSaved, toggle }
}

export default useSaved
