/* eslint-disable react/prop-types */

// Centered dashed-ring loader.
//  - fullScreen (default true): used on its own for a whole page / route.
//  - fullScreen={false}: embed inside an existing container (tables, cards).
const Spinner = ({ fullScreen = true }) => {
    return (
        <div className={`flex justify-center items-center ${fullScreen ? 'min-h-screen' : 'min-h-40 py-8'}`}>
            <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-primary"></div>
        </div>
    );
};

export default Spinner;
