import Container from "../../components/shared/Container";
import SectionTitle from "../../components/shared/SectionTitle";

const STEPS = [
    { title: "Pick a contest", text: "Filter by tag, prize, fee and deadline. Save the ones you want to come back to." },
    { title: "Prepare", text: "Read the task brief, use the preparation guides, and plan your entry before the clock runs out." },
    { title: "Submit & win", text: "Send your work from your dashboard. The creator reviews every entry and declares one winner." },
];

const HowItWorks = () => {
    return (
        <Container>
            <SectionTitle index={4} subTitle="How it works" title="Three steps from idea to prize." />
            <ol className="grid border-y-[1.5px] border-base-content md:grid-cols-3 md:divide-x md:divide-base-content">
                {STEPS.map((s, i) => (
                    <li key={s.title} className="flex flex-col gap-3 border-b border-base-content py-8 last:border-b-0 md:border-b-0 md:px-8 md:first:pl-0 md:last:pr-0">
                        <span className="font-display text-8xl font-semibold leading-none text-primary">{i + 1}</span>
                        <h3 className="text-2xl font-semibold">{s.title}</h3>
                        <p className="max-w-xs text-base-content/70">{s.text}</p>
                    </li>
                ))}
            </ol>
        </Container>
    );
};

export default HowItWorks;
