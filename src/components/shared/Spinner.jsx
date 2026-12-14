/* eslint-disable react/prop-types */

// Square "loading" block with a mono caption. fullScreen={false} embeds it.
const Spinner = ({ fullScreen = true }) => {
    return (
        <div className={`flex flex-col justify-center items-center gap-3 ${fullScreen ? 'min-h-screen' : 'min-h-40 py-8'}`} role="status">
            <div className="flex gap-1.5" aria-hidden="true">
                {[0, 1, 2].map(i => (
                    <span key={i} className="h-3 w-3 bg-primary animate-pulse" style={{ animationDelay: `${i * 150}ms` }} />
                ))}
            </div>
            <span className="label-mono text-base-content/60">Loading</span>
        </div>
    );
};

export default Spinner;
