import SectionTitle from "../../components/shared/SectionTitle";
import Container from "../../components/shared/Container";

const faqs = [
    {
        question: "How do I join a contest?",
        answer:
            "Simply sign up for an account, browse through the available contests, and register for the ones that match your skills and interests. It's fast and easy!",
    },
    {
        question: "Is there any cost to participate in the contests?",
        answer:
            "Some contests are free to enter, while others may have a small registration fee. The contest details page will clearly mention if there's a fee involved.",
    },
    {
        question: "How can I prepare for a contest?",
        answer:
            "We offer study materials, practice tests, and expert tips to help you prepare for contests. You can also join discussion forums to connect with other participants.",
    },
    {
        question: "What happens if I win a contest?",
        answer:
            "Winners receive exciting prizes, ranging from gift cards to cash rewards, and sometimes even career opportunities like internships. You'll also gain recognition in the contest community!",
    },
    {
        question: "Can I participate in multiple contests at the same time?",
        answer:
            "Yes, you can register for and participate in multiple contests simultaneously. Make sure to manage your time well to avoid any overlap in deadlines.",
    },
    {
        question: "How are the contest winners selected?",
        answer:
            "Winners are selected based on the quality of their submissions and performance in the contest. Each contest has its own evaluation criteria, which are clearly mentioned on the contest page.",
    },
];

const Faq = () => {
    return (
        <Container>
            <SectionTitle index={5} subTitle="Questions" title="Things people ask before they enter." />
            <div className="grid gap-x-12 lg:grid-cols-12">
                <p className="lg:col-span-4 max-w-sm text-base-content/70">
                    Still stuck? Every contest page lists its own fee, deadline and task, so you always know what you are signing up for.
                </p>
                <div className="mt-8 border-t-[1.5px] border-base-content lg:col-span-8 lg:mt-0">
                    {faqs.map((f, i) => (
                        <details key={f.question} className="group border-b border-base-content" open={i === 0}>
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                                <span className="font-display text-xl md:text-2xl font-semibold">{f.question}</span>
                                <span aria-hidden="true" className="label-mono grid h-8 w-8 shrink-0 place-items-center border-[1.5px] border-base-content text-base group-open:bg-base-content group-open:text-base-100">
                                    <span className="group-open:hidden">+</span><span className="hidden group-open:inline">−</span>
                                </span>
                            </summary>
                            <p className="max-w-2xl pb-6 text-base-content/75">{f.answer}</p>
                        </details>
                    ))}
                </div>
            </div>
        </Container>
    );
};

export default Faq;
