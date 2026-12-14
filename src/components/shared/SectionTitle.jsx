/* eslint-disable react/prop-types */

// Editorial section header: ruled top, mono eyebrow (with optional issue
// number), large serif headline, optional action link on the right.
const SectionTitle = ({ title, subTitle, index, action }) => {
    return (
        <div className="mt-14 mb-8 lg:mt-20 lg:mb-10 border-t-[1.5px] border-base-content pt-3">
            <div className="flex items-baseline justify-between gap-4">
                <p className="label-mono text-base-content/80">
                    {index !== undefined && <span className="text-primary mr-2">{String(index).padStart(2, '0')}</span>}
                    {subTitle}
                </p>
                {action}
            </div>
            <h2 className="mt-3 max-w-3xl text-4xl md:text-5xl lg:text-6xl font-semibold">{title}</h2>
        </div>
    );
};

export default SectionTitle;
