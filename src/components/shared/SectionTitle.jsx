/* eslint-disable react/prop-types */
const SectionTitle = ({ title, subTitle }) => {
    return (
        <div className="text-center my-8 lg:my-10 px-4">
            {subTitle && (
                <span className="inline-block text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-secondary bg-secondary/10 px-4 py-1.5 rounded-full">
                    {subTitle}
                </span>
            )}
            <h2 className="mt-3 text-2xl md:text-3xl lg:text-4xl font-bold text-base-content font-display">
                {title}
            </h2>
            <div className="mx-auto mt-4 h-1 w-16 rounded-full bg-gradient-to-r from-primary to-secondary" />
        </div>
    );
};

export default SectionTitle;
