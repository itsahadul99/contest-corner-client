import Container from "../../components/shared/Container";
import PageHero from "../../components/shared/PageHero";
import SectionTitle from "../../components/shared/SectionTitle";
import { studyPlans } from "../../utils";

const CATEGORIES = [
    { name: "Logo Design", key: "logoDesign", icon: "🎨" },
    { name: "Digital Marketing", key: "digitalMarketing", icon: "📣" },
    { name: "Book Review", key: "bookReview", icon: "📚" },
    { name: "Game Review", key: "gameReview", icon: "🎮" },
];

const RESOURCES = [
    {
        title: "Logo Design",
        links: [
            { label: "Canva", href: "https://www.canva.com" },
            { label: "Smashing Magazine", href: "https://www.smashingmagazine.com" },
            { label: "Logo Inspirations", href: "https://www.logoinspirations.com" },
        ],
    },
    {
        title: "Digital Marketing",
        links: [
            { label: "Neil Patel", href: "https://neilpatel.com" },
            { label: "Moz", href: "https://moz.com" },
            { label: "Buffer", href: "https://buffer.com" },
        ],
    },
    {
        title: "Game Review",
        links: [
            { label: "Polygon", href: "https://www.polygon.com" },
            { label: "Kotaku", href: "https://kotaku.com" },
            { label: "IGN", href: "https://www.ign.com" },
        ],
    },
];

const Preparation = () => {
    return (
        <div className="min-h-[calc(100vh-380px)] pb-16">
            <Container>
                <PageHero
                    eyebrow="Practice"
                    title="Practice Makes Perfect"
                    subtitle="Follow a 3-week study plan for each contest type, then sharpen your skills with hand-picked external resources."
                />

                <SectionTitle title="Structured Study Plans" subTitle="3-week roadmap" />
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6">
                    {CATEGORIES.map(({ name, key, icon }) => (
                        <article key={key} className="rounded-card bg-base-100 p-6 ring-1 ring-base-300 shadow-soft transition-shadow duration-300 hover:shadow-soft-lg">
                            <h2 className="flex items-center gap-3 font-display text-lg font-bold md:text-xl">
                                <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-xl">
                                    {icon}
                                </span>
                                {name}
                            </h2>
                            <ul className="mt-4 space-y-2.5">
                                {studyPlans
                                    .filter((plan) => plan.category === key)
                                    .map((plan, index) => (
                                        <li key={index} className="flex items-start gap-2.5 text-sm text-base-content/75">
                                            <svg aria-hidden="true" className="mt-0.5 h-4 w-4 flex-shrink-0 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                            <span>{plan.plan}</span>
                                        </li>
                                    ))}
                            </ul>
                        </article>
                    ))}
                </div>

                <div className="mt-16">
                    <SectionTitle title="Recommended Resources" subTitle="Learn more" />
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                        {RESOURCES.map((group) => (
                            <div key={group.title} className="rounded-card bg-base-100 p-6 ring-1 ring-base-300 shadow-soft">
                                <h3 className="font-display text-base font-bold text-primary">{group.title}</h3>
                                <div className="mt-4 flex flex-col gap-2.5">
                                    {group.links.map((link) => (
                                        <a
                                            key={link.label}
                                            href={link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group inline-flex items-center justify-between rounded-xl bg-base-200 px-4 py-2.5 text-sm font-medium text-base-content/80 transition-colors hover:bg-primary/10 hover:text-primary"
                                        >
                                            {link.label}
                                            <svg aria-hidden="true" className="h-4 w-4 opacity-40 transition-opacity group-hover:opacity-100" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                            </svg>
                                        </a>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </Container>
        </div>
    );
};

export default Preparation;
