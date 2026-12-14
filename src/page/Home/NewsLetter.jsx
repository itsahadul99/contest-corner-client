import { useState } from "react";
import toast from "react-hot-toast";
import Container from "../../components/shared/Container";
import useAxiosCommon from "../../hooks/useAxiosCommon";

const NewsLetter = () => {
    const axiosCommon = useAxiosCommon();
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [done, setDone] = useState(false);

    const submit = async e => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);
        try {
            await axiosCommon.post('/subscribe', { email });
            setDone(true);
            setEmail('');
            toast.success("You're on the list");
        } catch (err) {
            toast.error(err?.response?.data?.message || 'Could not subscribe. Try again.');
        } finally {
            setBusy(false);
        }
    };

    return (
        <Container>
            <section className="mt-16 grid gap-8 border-[1.5px] border-base-content bg-primary p-6 text-primary-content shadow-hard md:grid-cols-12 md:p-12">
                <div className="md:col-span-7">
                    <p className="label-mono opacity-80">The Friday brief</p>
                    <h2 className="mt-3 text-5xl font-semibold md:text-7xl">New contests, in your inbox.</h2>
                </div>
                <div className="flex flex-col justify-end md:col-span-5">
                    <p className="mb-4 opacity-90">One short email a week: fresh contests, closing deadlines, and a prep tip. No spam.</p>
                    {done ? (
                        <p className="border-[1.5px] border-primary-content p-4 font-semibold" role="status">Thanks. Check your inbox on Friday.</p>
                    ) : (
                        <form onSubmit={submit} className="flex border-[1.5px] border-primary-content bg-base-100 text-base-content">
                            <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                            <input
                                id="newsletter-email" type="email" required value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="you@email.com"
                                className="min-w-0 flex-1 bg-transparent px-4 py-3.5 outline-none"
                            />
                            <button type="submit" disabled={busy} className="bg-base-content px-5 font-semibold text-base-100 hover:bg-secondary disabled:opacity-60">
                                {busy ? 'Sending…' : 'Subscribe'}
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </Container>
    );
};

export default NewsLetter;
