/* eslint-disable react/prop-types */
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import useSaved from "../hooks/useSaved";
import useAuth from "../hooks/useAuth";

// Square bookmark toggle; works anywhere a contest id is known.
const BookmarkButton = ({ contestId, className = '', label = false }) => {
    const { isSaved, toggle } = useSaved()
    const { user } = useAuth()
    const navigate = useNavigate()
    const saved = isSaved(contestId)
    return (
        <button
            type="button"
            onClick={e => { e.preventDefault(); e.stopPropagation(); if (!user) return navigate('/login', { state: window.location.pathname }); toggle(contestId) }}
            aria-pressed={saved}
            aria-label={saved ? 'Remove from saved contests' : 'Save contest'}
            className={`inline-flex items-center gap-2 border-[1.5px] border-base-content px-2.5 py-2 text-sm font-semibold transition-colors ${saved ? 'bg-base-content text-base-100' : 'bg-base-100 hover:bg-base-200'} ${className}`}
        >
            {saved ? <FaBookmark size={13} /> : <FaRegBookmark size={13} />}
            {label && <span>{saved ? 'Saved' : 'Save'}</span>}
        </button>
    )
}

export default BookmarkButton
