/* eslint-disable react/prop-types */
import { Helmet } from 'react-helmet-async';

const DEFAULT_DESCRIPTION =
    'Contest Corner — create and enter creative contests, submit your best work and win prizes across writing, marketing, gaming, book and movie reviews.';

const HelmetTitle = ({ title, description }) => {
    return (
        <Helmet>
            <title>Contest Corner | {title}</title>
            <meta name="description" content={description || DEFAULT_DESCRIPTION} />
        </Helmet>
    );
};

export default HelmetTitle;
