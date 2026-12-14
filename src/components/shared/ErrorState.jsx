/* eslint-disable react/prop-types */

// Shown when a list fails to load. Stays quiet but unmistakable.
const ErrorState = ({ message = "Something went wrong. Please refresh and try again." }) => {
    return (
        <div className="my-8 border-[1.5px] border-error border-l-4 px-5 py-4" role="alert">
            <p className="label-mono text-error">Error</p>
            <p className="mt-1 font-medium">{message}</p>
        </div>
    );
};

export default ErrorState;
