/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";
import BookmarkButton from "./BookmarkButton";
import { formatDate, isEnded, isFree, money, timeLeft } from "../utils/contest";

// Editorial card: cover image in a ruled frame, giant prize figure, mono meta.
const ContestCard = ({ contest }) => {
    const { contestName, deadline, description, entryFee, img, participation, prize, tags, _id } = contest
    const ended = isEnded(contest)

    return (
        <article className="group relative flex h-full flex-col border-[1.5px] border-base-content bg-base-100 transition-[transform,box-shadow] duration-150 hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard">
            <Link to={`/contestDetails/${_id}`} className="relative block aspect-[4/3] overflow-hidden border-b-[1.5px] border-base-content bg-base-200" aria-label={`View ${contestName}`}>
                {img
                    ? <img src={img} alt="" loading="lazy" className={`h-full w-full object-fill object-center ${ended ? 'grayscale' : ''}`} />
                    : <div className="grid h-full w-full place-items-center font-display text-7xl text-base-content/20">{contestName?.[0]}</div>}
            </Link>

            <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-center gap-2">
                    <span className="label-mono border-[1.5px] border-base-content px-2 py-1 capitalize">{tags || 'General'}</span>
                    {ended && <span className="label-mono bg-base-content px-2 py-1 text-base-100">Closed</span>}
                </div>
                <div className="flex items-start justify-between gap-3">
                    <div>
                        <p className="label-mono text-base-content/75">Prize pool</p>
                        <p className="font-display text-5xl font-semibold leading-none text-primary">{money(prize)}</p>
                    </div>
                    <BookmarkButton contestId={_id} />
                </div>

                <h3 className="mt-4 text-2xl font-semibold leading-tight line-clamp-2">
                    <Link to={`/contestDetails/${_id}`} className="hover:underline underline-offset-4 decoration-2">{contestName}</Link>
                </h3>
                {description && <p className="mt-2 text-sm text-base-content/80 line-clamp-2">{description}</p>}

                <dl className="label-mono mt-auto grid grid-cols-3 border-t border-base-content pt-3 mt-5">
                    <div><dt className="text-base-content/70">Entry</dt><dd className="mt-1 text-[0.8rem] text-base-content">{isFree(contest) ? 'Free' : money(entryFee)}</dd></div>
                    <div><dt className="text-base-content/70">Entries</dt><dd className="mt-1 text-[0.8rem] text-base-content">{participation ?? 0}</dd></div>
                    <div title={formatDate(deadline)}><dt className="text-base-content/70">{ended ? 'Ended' : 'Left'}</dt><dd className="mt-1 text-[0.8rem] text-base-content">{ended ? formatDate(deadline, { month: 'short', day: 'numeric' }) : timeLeft(deadline) || '—'}</dd></div>
                </dl>
            </div>
        </article>
    );
};

export default ContestCard;
