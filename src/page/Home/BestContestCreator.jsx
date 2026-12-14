import { useQuery } from "@tanstack/react-query";
import Container from "../../components/shared/Container";
import SectionTitle from "../../components/shared/SectionTitle";
import Spinner from "../../components/shared/Spinner";
import ErrorState from "../../components/shared/ErrorState";
import useAxiosCommon from "../../hooks/useAxiosCommon";
import { queryKeys } from "../../utils/queryKeys";

// Import Swiper styles
import "swiper/css";
import "swiper/css/pagination";

// Import required modules
import { Autoplay } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { Link } from "react-router-dom";

const BestContestCreator = () => {
    const axiosCommon = useAxiosCommon();
    const { data: topCreators = [], isLoading, isError } = useQuery({
        queryKey: queryKeys.topCreators(),
        queryFn: async () => {
            const { data } = await axiosCommon.get("/topCreators");
            return data;
        },
    });

    return (
        <section className="bg-base-100 py-16 md:py-20">
            <SectionTitle title="Best Contest Creators" subTitle={`Top #${topCreators.length} creators`} />
            <Container>
                {isLoading ? (
                    <Spinner fullScreen={false} />
                ) : isError ? (
                    <ErrorState />
                ) : topCreators.length === 0 ? (
                    <p className="py-16 text-center font-medium text-base-content/60">
                        No creators with participants yet — the leaderboard fills up as contests run.
                    </p>
                ) : (
                    <Swiper
                        slidesPerView={1}
                        spaceBetween={30}
                        breakpoints={{
                            640: { slidesPerView: 2, spaceBetween: 20 },
                            1024: { slidesPerView: 3, spaceBetween: 30 },
                        }}
                        modules={[Autoplay]}
                        loop={topCreators.length > 3}
                        autoplay={{ delay: 3000, disableOnInteraction: false }}
                        className="py-2"
                    >
                        {topCreators.map((creator) => (
                            <SwiperSlide key={creator._id} className="pb-2">
                                <div className="group relative overflow-hidden rounded-card bg-base-100 shadow-soft ring-1 ring-base-300 transition-shadow duration-300 hover:shadow-soft-lg">
                                    <div
                                        style={creator?.creatorImg ? { backgroundImage: `url(${creator?.creatorImg})` } : undefined}
                                        className={`h-[230px] w-full bg-cover bg-center transition-transform duration-500 group-hover:scale-110 ${
                                            creator?.creatorImg ? "" : "bg-gradient-to-br from-primary/30 to-secondary/30"
                                        }`}
                                        role="img"
                                        aria-label={`${creator?.creatorName || "Creator"} avatar`}
                                    >
                                        <div aria-hidden="true" className="absolute inset-0 bg-black/30 opacity-70 transition-opacity duration-300 group-hover:opacity-40" />
                                    </div>

                                    <div className="space-y-1 p-6 pb-8 text-center">
                                        <h2 className="font-display text-xl font-bold transition-colors duration-300 group-hover:text-primary">
                                            {creator?.creatorName}
                                        </h2>
                                        <p className="text-sm text-base-content/60">
                                            Participants: <span className="font-bold text-primary">{creator?.participation}</span>
                                        </p>
                                    </div>

                                    <Link
                                        to="/allContest"
                                        className="absolute inset-x-0 bottom-0 block translate-y-full bg-primary py-3 text-center text-sm font-semibold text-primary-content transition-transform duration-300 group-hover:translate-y-0"
                                    >
                                        Join Their Contests Now
                                    </Link>
                                </div>
                            </SwiperSlide>
                        ))}
                    </Swiper>
                )}
            </Container>
        </section>
    );
};

export default BestContestCreator;
