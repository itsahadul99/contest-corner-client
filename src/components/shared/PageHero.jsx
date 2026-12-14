/* eslint-disable react/prop-types */

// Page masthead for inner pages: no fills, just type and a heavy rule.
const PageHero = ({ eyebrow = "Explore", title, subtitle, children }) => {
    return (
        <section className="mt-8 mb-10 border-b-[1.5px] border-base-content pb-8">
            <p className="label-mono text-primary">{eyebrow}</p>
            <h1 className="mt-3 max-w-4xl text-5xl md:text-6xl lg:text-7xl font-semibold">{title}</h1>
            {subtitle && <p className="mt-4 max-w-2xl text-lg text-base-content/80">{subtitle}</p>}
            {children && <div className="mt-6">{children}</div>}
        </section>
    );
};

export default PageHero;
