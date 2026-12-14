import Container from "../../components/shared/Container";
import PageHero from "../../components/shared/PageHero";
import SectionTitle from "../../components/shared/SectionTitle";
import { studyPlans } from "../../utils";

const CATEGORIES = [
    { name: "Logo Design", key: "logoDesign" },
    { name: "Digital Marketing", key: "digitalMarketing" },
    { name: "Book Review", key: "bookReview" },
    { name: "Game Review", key: "gameReview" },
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
                <div className="grid grid-cols-1 border-[1.5px] border-base-content md:grid-cols-2">
                    {CATEGORIES.map(({ name, key }, i) => (
                        <article key={key} className={`p-6 md:p-8 ${i % 2 === 0 ? "md:border-r-[1.5px]" : ""} ${i > 0 ? "border-t-[1.5px]" : ""} ${i === 1 ? "md:border-t-0" : ""} border-base-content`}>
                            <p className="label-mono text-primary">Track {String(i + 1).padStart(2, "0")}</p>
                            <h2 className="mt-2 text-3xl font-semibold">{name}</h2>
                            <ol className="mt-5">
                                {studyPlans
                                    .filter((plan) => plan.category === key)
                                    .map((plan, index) => (
                                        <li key={index} className="grid grid-cols-[2.5rem_1fr] gap-2 border-t border-base-content/40 py-3 text-base-content/80">
                                            <span className="label-mono pt-0.5 text-primary">W{index + 1}</span>
                                            <span>{plan.plan}</span>
                                        </li>
                                    ))}
                            </ol>
                        </article>
                    ))}
                </div>

                <SectionTitle title="Recommended Resources" subTitle="Learn more" />
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    {RESOURCES.map((group) => (
                        <div key={group.title}>
                            <h3 className="border-b-[1.5px] border-base-content pb-2 text-2xl font-semibold">{group.title}</h3>
                            <ul>
                                {group.links.map((link) => (
                                    <li key={link.label}>
                                        <a
                                            href={link.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="group flex items-center justify-between border-b border-base-content/40 py-3 font-medium hover:text-primary"
                                        >
                                            <span className="underline-offset-4 group-hover:underline">{link.label}</span>
                                            <span className="label-mono" aria-hidden="true">&nearr;</span>
                                            <span className="sr-only">(opens in new tab)</span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </Container>
        </div>
    );
};

export default Preparation;
