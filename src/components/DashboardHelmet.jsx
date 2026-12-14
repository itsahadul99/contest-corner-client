/* eslint-disable react/prop-types */
import { Helmet } from 'react-helmet-async';

const DEFAULT_DESCRIPTION =
    'Your Contest Corner dashboard — manage your contests, participants, submissions and wins in one place.';

const DashboardHelmet = ({ title, description }) => {
    return (
        <Helmet>
            <title>Dashboard | {title}</title>
            <meta name="description" content={description || DEFAULT_DESCRIPTION} />
        </Helmet>
    );
};

export default DashboardHelmet;
