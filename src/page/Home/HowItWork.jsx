import Container from "../../components/shared/Container";
import SectionTitle from "../../components/shared/SectionTitle";

const STEPS = [
    {
        icon: "🎯",
        title: "Join a Contest",
        text: "Browse through a wide selection of contests that match your skills, interests, and goals. Select one that suits you, and sign up to participate!",
    },
    {
        icon: "📚",
        title: "Prepare for Success",
        text: "Make use of our comprehensive resources, expert-curated study plans, and practice tests to fully prepare yourself. Build your skills and increase your chances of winning!",
    },
    {
        icon: "🏆",
        title: "Participate & Win",
        text: "Submit your entry and engage in friendly competition with other contestants. Perform your best and stand a chance to win amazing prizes, recognition, and more!",
    },
];

const HowItWorks = () => {
    return (
        <section className="bg-base-200 py-16 md:py-20">
            <SectionTitle title="How It Works" subTitle="Follow these steps to get started" />
            <Container>
                <div className="grid grid-cols-1 gap-6 pt-6 md:grid-cols-3 md:gap-8">
                    {STEPS.map((step, index) => (
                        <article
                            key={step.title}
                            className="relative rounded-card bg-base-100 p-8 pt-10 text-center shadow-soft ring-1 ring-base-300 transition-transform duration-300 hover:-translate-y-1"
                        >
                            <span className="absolute -top-4 left-1/2 grid h-8 w-8 -translate-x-1/2 place-items-center rounded-full bg-gradient-to-r from-primary to-secondary text-sm font-extrabold text-white shadow-soft">
                                {index + 1}
                            </span>
                            <div aria-hidden="true" className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-primary/10 text-3xl">
                                {step.icon}
                            </div>
                            <h3 className="mt-5 font-display text-lg font-bold md:text-xl">{`Step ${index + 1}: ${step.title}`}</h3>
                            <p className="mt-3 text-sm leading-relaxed text-base-content/70 md:text-base">{step.text}</p>
                        </article>
                    ))}
                </div>
            </Container>
        </section>
    );
};

export default HowItWorks;
