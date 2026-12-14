/* eslint-disable react/prop-types */

// Page header for dashboard screens: PageHero's little sibling.
const DashHeader = ({ eyebrow = "Dashboard", title, subtitle, aside }) => {
    return (
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-[1.5px] border-base-content pb-6">
            <div className="min-w-0">
                <p className="label-mono text-primary">{eyebrow}</p>
                <h1 className="mt-2 max-w-3xl text-4xl font-semibold">{title}</h1>
                {subtitle && <p className="mt-3 max-w-2xl text-base-content/70">{subtitle}</p>}
            </div>
            {aside && <div className="label-mono shrink-0 border-[1.5px] border-base-content px-3 py-1.5">{aside}</div>}
        </header>
    );
};

export default DashHeader;
