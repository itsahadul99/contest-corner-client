/* eslint-disable react/prop-types */
import { Link } from "react-router-dom";

const ContestCard = ({ contest }) => {
    const {
        contestName,
        deadline,
        description,
        entryFee,
        img,
        participation,
        prize,
        tags,
        _id,
    } = contest;

    const isFree = !entryFee || Number(entryFee) <= 0
    const deadlineLabel = deadline ? new Date(deadline).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : ''
    const ended = deadline && new Date(deadline) < new Date()

    return (
        <article className="group w-full max-w-sm mx-auto flex flex-col overflow-hidden rounded-card bg-base-100 shadow-soft ring-1 ring-base-300 hover:shadow-soft-lg hover:-translate-y-1 transition-all duration-300">
            {/* Image */}
            <div className="relative h-48 overflow-hidden bg-base-200">
                {img ? (
                    <img
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        src={img}
                        alt={`${contestName || 'Contest'} thumbnail`}
                        loading="lazy"
                    />
                ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/40 to-secondary/40" />
                )}
                {/* Tag badge */}
                <span className="absolute top-3 right-3 rounded-full bg-base-100/90 px-3 py-1 text-xs font-bold text-base-content shadow-sm capitalize">
                    {tags || 'General'}
                </span>
                {isFree && (
                    <span className="absolute top-3 left-3 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-content shadow-sm">
                        Free
                    </span>
                )}
                {ended && (
                    <div className="absolute inset-x-0 bottom-0 bg-base-content/70 text-base-100 text-center text-xs font-semibold py-1 backdrop-blur-sm">
                        Deadline passed
                    </div>
                )}
            </div>

            {/* Body */}
            <div className="flex flex-1 flex-col p-5">
                <h3 className="text-lg font-bold font-display text-base-content line-clamp-1">{contestName}</h3>
                {description && (
                    <p className="mt-1 text-sm font-medium text-base-content/65 line-clamp-2">{description}</p>
                )}

                <dl className="mt-4 space-y-2 text-sm font-semibold text-base-content/80">
                    <div className="flex items-center justify-between">
                        <dt className="text-base-content/55 font-medium">Prize</dt>
                        <dd className="text-primary">${prize}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                        <dt className="text-base-content/55 font-medium">Entry fee</dt>
                        <dd>{isFree ? 'Free' : `$${entryFee}`}</dd>
                    </div>
                    <div className="flex items-center justify-between">
                        <dt className="text-base-content/55 font-medium">Participants</dt>
                        <dd>{participation ?? 0}</dd>
                    </div>
                    {deadlineLabel && (
                        <div className="flex items-center justify-between">
                            <dt className="text-base-content/55 font-medium">Deadline</dt>
                            <dd>{deadlineLabel}</dd>
                        </div>
                    )}
                </dl>

                <Link
                    to={`/contestDetails/${_id}`}
                    className="mt-5 inline-flex items-center justify-center rounded-btn bg-primary py-2.5 text-sm font-bold text-primary-content hover:bg-secondary transition-colors duration-200"
                >
                    See Details
                </Link>
            </div>
        </article>
    );
};

export default ContestCard;
