import { TypeAnimation } from "react-type-animation";

/* eslint-disable react/no-unescaped-entities */
// eslint-disable-next-line react/prop-types
const Banner = ({ handleSearch }) => {
    return (
        <section className="relative overflow-hidden border-b border-base-300">
            {/* Decorative theme-aware mesh (no stock photo, adapts to dark mode). */}
            <div aria-hidden="true" className="absolute inset-0">
                <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-primary/25 blur-3xl" />
                <div className="absolute top-8 right-[-7rem] h-96 w-96 rounded-full bg-secondary/25 blur-3xl" />
                <div className="absolute bottom-[-9rem] left-1/4 h-80 w-80 rounded-full bg-accent/20 blur-3xl" />
            </div>

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-4rem)] flex items-center">
                <div className="w-full py-16 md:py-24">
                    <span className="inline-block text-xs md:text-sm font-bold uppercase tracking-[0.2em] text-primary bg-primary/10 px-4 py-1.5 rounded-full">
                        Run contests · Enter contests · Win prizes
                    </span>

                    <h1 className="mt-5 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold font-display leading-tight text-transparent bg-clip-text bg-gradient-to-r from-primary via-primary to-secondary">
                        <TypeAnimation
                            sequence={[
                                'Join the Ultimate Article Writing Contest!',
                                1200,
                                'Join the Ultimate Marketing Strategy Contest!',
                                1200,
                                'Join the Ultimate Digital Advertisement Contest!',
                                1200,
                                'Join the Ultimate Gaming Review Contest!',
                                1200,
                                'Join the Ultimate Book Review Contest!',
                                1200,
                                'Join the Ultimate Business Idea Contest!',
                                1200,
                            ]}
                            speed={40}
                            repeat={Infinity}
                            cursor
                        />
                    </h1>

                    <p className="mt-6 max-w-2xl text-base md:text-lg font-medium text-base-content/75">
                        Discover, participate and win big in creative contests from around the world.
                        Whether you're a writer, marketer, gamer or reviewer, Contest Corner connects you
                        to competitions that match your skills — jump in and start competing today.
                    </p>

                    {/* Search */}
                    <form onSubmit={handleSearch} className="mt-8 flex w-full max-w-xl items-center gap-1 rounded-full bg-base-100/80 backdrop-blur p-1.5 shadow-lg ring-1 ring-base-300">
                        <label htmlFor="banner-search" className="sr-only">Search contests by tag</label>
                        <input
                            id="banner-search"
                            type="text"
                            className="flex-1 min-w-0 bg-transparent px-4 py-3 text-base outline-none placeholder:text-base-content/45"
                            name="value"
                            placeholder="Find a contest by its tag — try gaming or book"
                        />
                        <button
                            type="submit"
                            className="shrink-0 rounded-full px-6 py-3 bg-primary text-primary-content font-bold hover:bg-secondary transition-colors duration-200"
                        >
                            Search
                        </button>
                    </form>

                    <p className="mt-4 text-xs md:text-sm font-medium text-base-content/55">
                        Popular tags: article · marketing · advertisement · gaming · book · movie · business
                    </p>
                </div>
            </div>
        </section>
    );
};

export default Banner;
