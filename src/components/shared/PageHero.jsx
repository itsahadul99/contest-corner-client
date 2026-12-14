/* eslint-disable react/prop-types */

const PageHero = ({ eyebrow = "Explore", title, subtitle }) => {
    return (
        <section className="relative overflow-hidden rounded-card bg-gradient-to-r from-primary via-primary to-secondary mt-6 mb-10 px-6 py-10 md:px-10 md:py-14 text-white shadow-soft">
            {/* Decorative mesh blobs — theme agnostic, they sit on the brand gradient */}
            <div aria-hidden="true" className="absolute -top-16 -right-16 h-52 w-52 rounded-full bg-white/15 blur-3xl" />
            <div aria-hidden="true" className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-black/10 blur-3xl" />
            <div aria-hidden="true" className="absolute top-1/2 right-1/3 h-10 w-10 rounded-full bg-white/20 blur-sm" />

            <div className="relative max-w-3xl">
                <span className="inline-flex items-center rounded-full bg-white/20 px-4 py-1 text-xs font-semibold uppercase tracking-[0.2em] backdrop-blur">
                    {eyebrow}
                </span>
                <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-4xl">{title}</h1>
                {subtitle && <p className="mt-3 max-w-2xl text-sm text-white/85 md:text-base">{subtitle}</p>}
            </div>
        </section>
    );
};

export default PageHero;
