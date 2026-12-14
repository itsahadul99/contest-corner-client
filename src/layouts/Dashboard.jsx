import { Outlet } from "react-router-dom";
import Sidebar from "../page/Dashboard/Sidebar/Sidebar";

const Dashboard = () => {
    return (
        <div className='min-h-screen lg:pl-64 bg-base-100'>
            <Sidebar />
            <main id="dashboard-main" className='min-h-screen'>
                <div className='mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-12'>
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Dashboard;
