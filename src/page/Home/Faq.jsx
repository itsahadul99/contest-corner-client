import { useState } from "react";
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

// eslint-disable-next-line react/prop-types
function FAQItem({ question, answer, isOpen, onClick, index }) {
    return (
        <div className={`overflow-hidden rounded-card ring-1 transition-colors duration-300 ${isOpen ? "bg-base-200 ring-base-300" : "bg-base-100 ring-base-300/70 hover:ring-base-300"}`}>
            <h3>
                <button
                    onClick={onClick}
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${index}`}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left md:px-6"
                >
                    <span className="font-display text-base font-bold md:text-lg">{question}</span>
                    <span className={`grid h-7 w-7 flex-shrink-0 place-items-center rounded-full transition-all duration-300 ${isOpen ? "rotate-180 bg-primary text-primary-content" : "bg-base-300 text-base-content/70"}`}>
                        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                        </svg>
                    </span>
                </button>
            </h3>
            <div id={`faq-panel-${index}`} className={`grid transition-all duration-300 ease-in-out ${isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                <div className="overflow-hidden">
                    <p className="px-5 pb-5 text-sm leading-relaxed text-base-content/70 md:px-6 md:text-base">{answer}</p>
                </div>
            </div>
        </div>
    );
}

export default function Faq() {
    const [openIndex, setOpenIndex] = useState(0);

    const toggleFAQ = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section className="bg-base-100 py-16 md:py-20">
            <SectionTitle title="Frequently Asked Questions" subTitle="Remove confusion" />
            <Container>
                <div className="mx-auto max-w-3xl space-y-3 pt-2">
                    {faqs.map((faq, index) => (
                        <FAQItem
                            key={index}
                            index={index}
                            question={faq.question}
                            answer={faq.answer}
                            isOpen={openIndex === index}
                            onClick={() => toggleFAQ(index)}
                        />
                    ))}
                </div>
            </Container>
        </section>
    );
}
