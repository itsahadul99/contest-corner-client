/* eslint-disable react/no-unescaped-entities */
import Container from "../../components/shared/Container";

const NewsLetter = () => {
    return (
        <section className="bg-base-100 pb-16 md:pb-24">
            <Container>
                <div className="relative overflow-hidden rounded-card bg-gradient-to-r from-primary to-secondary px-6 py-12 text-center text-white shadow-soft md:px-10 md:py-16">
                    <div aria-hidden="true" className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                    <div aria-hidden="true" className="absolute -bottom-12 -right-8 h-44 w-44 rounded-full bg-black/10 blur-2xl" />

                    <div className="relative mx-auto max-w-xl">
                        <div aria-hidden="true" className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-white/20 text-3xl backdrop-blur">
                            📬
                        </div>
                        <h2 className="mt-4 font-display text-2xl font-extrabold md:text-3xl">Stay Updated with Contest Corner!</h2>
                        <p className="mt-3 text-sm text-white/85 md:text-base">
                            Subscribe to our newsletter to get the latest updates on upcoming contests, exclusive preparation tips, and
                            much more. Don't miss out on the excitement!
                        </p>

                        <form
                            className="mx-auto mt-6 flex max-w-md items-center gap-2 rounded-full bg-white/95 p-1.5 pl-5 shadow-soft"
                            onSubmit={(e) => e.preventDefault()}
                        >
                            <label htmlFor="newsletter-email" className="sr-only">
                                Email address
                            </label>
                            <input
                                id="newsletter-email"
                                type="email"
                                required
                                placeholder="Enter your email"
                                className="w-full bg-transparent text-sm text-base-content outline-none placeholder:text-base-content/40"
                            />
                            <button type="submit" className="rounded-full bg-secondary px-5 py-2.5 text-sm font-bold text-secondary-content transition-colors hover:bg-primary">
                                Subscribe
                            </button>
                        </form>
                    </div>
                </div>
            </Container>
        </section>
    );
};

export default NewsLetter;
