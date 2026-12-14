/* eslint-disable react/prop-types */

// Fallback shown when a React Query list fails to load.
const ErrorState = ({ message = "Something went wrong. Please refresh and try again." }) => {
    return (
        <div className="flex items-center justify-center py-12 px-4 text-center" role="alert">
            <p className="font-medium text-red-500">{message}</p>
        </div>
    );
};

export default ErrorState;
