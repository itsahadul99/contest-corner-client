import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Container from "../../components/shared/Container";
import SectionTitle from "../../components/shared/SectionTitle";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAxiosCommon from "../../hooks/useAxiosCommon";
import { queryKeys } from "../../utils/queryKeys";

const BestContestCreator = () => {
    const axiosCommon = useAxiosCommon();
    const { data: creators = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.topCreators(),
        queryFn: async () => (await axiosCommon.get("/topCreators")).data,
    });
    const max = Math.max(1, ...creators.map(c => Number(c.participation) || 0));

    return (
        <Container>
            <SectionTitle index={3} subTitle="Top creators" title="The people running the best rooms." />
            {isLoading ? (
                <Spinner fullScreen={false} />
            ) : isError ? (
                <ErrorState />
            ) : creators.length === 0 ? (
                <p className="border-[1.5px] border-base-content p-10 text-center text-base-content/60">Rankings appear once contests collect entries.</p>
            ) : (
                <ol className="border-t-[1.5px] border-base-content">
                    {creators.slice(0, 6).map((c, i) => (
                        <li key={c._id} className="grid grid-cols-[3rem_3.5rem_1fr] items-center gap-x-4 gap-y-2 border-b border-base-content py-4 md:grid-cols-[4.5rem_4rem_1fr_minmax(8rem,18rem)_auto] md:gap-x-6">
                            <span className="font-display text-4xl font-semibold text-primary md:text-5xl">{String(i + 1).padStart(2, '0')}</span>
                            <span className="h-14 w-14 overflow-hidden border-[1.5px] border-base-content bg-base-200 md:h-16 md:w-16">
                                {c.creatorImg && <img src={c.creatorImg} alt="" className="h-full w-full object-cover" />}
                            </span>
                            <span className="font-display text-xl font-semibold md:text-3xl">{c.creatorName}</span>
                            <span className="col-span-3 h-2 bg-base-300 md:col-span-1 md:col-start-4" aria-hidden="true">
                                <span className="block h-full bg-base-content" style={{ width: `${Math.max(6, ((Number(c.participation) || 0) / max) * 100)}%` }} />
                            </span>
                            <span className="label-mono col-span-3 text-base-content/70 md:col-span-1">{c.participation} entries</span>
                        </li>
                    ))}
                </ol>
            )}
            <div className="mt-6"><Link to="/allContest" className="label-mono underline underline-offset-4 hover:text-primary">Browse their contests →</Link></div>
        </Container>
    );
};

export default BestContestCreator;
