import { Outlet } from "react-router-dom";
import Sidebar from "../page/Dashboard/Sidebar/Sidebar";
import Container from "../components/shared/Container";

const Dashboard = () => {
    return (
        <div className='min-h-screen lg:pl-64 bg-base-100'>
            <Sidebar />
            <main className='min-h-screen'>
                <Container>
                    <Outlet />
                </Container>
            </main>
        </div>
    );
};

export default Dashboard;
