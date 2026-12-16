import { createBrowserRouter } from "react-router-dom";
import Main from "../layouts/Main";
import Home from "../page/Home/Home";
import Login from "../page/Authentication/Login";
import SignUp from "../page/Authentication/SignUp";
import AllContest from "../page/AllContest";
import ContestDetails from "../page/ContestDetails";
import PrivateRoute from "./PrivateRoute";
import Dashboard from "../layouts/Dashboard";
import Welcome from "../page/Dashboard/Welcome";
import ErrorPage from "../page/ErrorPage";
import ManageUsers from "../page/Dashboard/Admin/ManageUsers";
import ManageContests from "../page/Dashboard/Admin/ManageContests";
import MyCreatorContest from "../page/Dashboard/Creator/MyCreatorContest";
import AddContest from "../page/Dashboard/Creator/AddContest";
import Profile from "../page/Dashboard/NormalUser/Profile";
import Payment from "../page/Payment/Payment";
import MyParticipantContest from "../page/Dashboard/NormalUser/MyParticipantContest";
import EditContest from "../page/Dashboard/Creator/EditContest";
import AdminRoute from "./AdminRoute";
import CreatorRoute from "./CreatorRoute";
import ContestSubmitted from "../page/Dashboard/Creator/ContestSubmitted";
import ContestSubmitDetails from "../page/Dashboard/Creator/ContestSubmitDetails";
import MyWinningContext from "../page/Dashboard/NormalUser/MyWinningContext";
import LeaderBoard from "../page/LeaderBoard";
import SavedContests from "../page/Dashboard/SavedContests";
import Payments from "../page/Dashboard/Payments";
import Notifications from "../page/Dashboard/Notifications";
import Payouts from "../page/Dashboard/Admin/Payouts";
import Preparation from "../page/Preparation/Preparation";
import BecomeCreator from "../page/BecomeCreator";

const router = createBrowserRouter([
    {
        path: '/',
        element: <Main />,
        errorElement: <ErrorPage />,
        children: [
            {
                path: '/',
                element: <Home />
            },
            {
                path: '/allContest',
                element: <AllContest />,
            },
            {
                path: '/contestDetails/:id',
                loader: ({ params }) => fetch(`${import.meta.env.VITE_API_URL}/contestDetails/${params.id}`),
                element: <ContestDetails />
            },
            {
                path: '/payment/:id',
                loader: ({ params }) => fetch(`${import.meta.env.VITE_API_URL}/payment/${params.id}`),
                element: <PrivateRoute><Payment /></PrivateRoute>
            },
            {
                path: '/leaderBoard',
                element: <LeaderBoard />
            },
            {
                path: '/becomeCreator',
                element: <PrivateRoute><BecomeCreator /></PrivateRoute>
            },
            {
                path: '/preparation',
                element: <Preparation />
            }
        ],
    },
    {
        path: '/dashboard',
        errorElement: <ErrorPage />,
        element: <PrivateRoute><Dashboard /></PrivateRoute>,
        children: [
            {
                index: true,
                element: <Welcome />
            },
            // Creator path
            {
                path: 'addContest',
                element: <CreatorRoute><AddContest /></CreatorRoute>
            },
            {
                path: 'myCreated',
                element: <CreatorRoute><MyCreatorContest /></CreatorRoute>
            },
            {
                path: 'contestSubmitted',
                element: <CreatorRoute><ContestSubmitted /></CreatorRoute>
            },
            {
                path: 'editContest/:id',
                element: <CreatorRoute><EditContest /></CreatorRoute>
            },
            {
                path: 'contestSubmitDetails/:id',
                element: <CreatorRoute><ContestSubmitDetails /></CreatorRoute>
            },
            // Admin path
            {
                path: 'manageUser',
                element: <AdminRoute><ManageUsers /></AdminRoute>
            },
            {
                path: 'manageContest',
                element: <AdminRoute><ManageContests /></AdminRoute>
            },
            {
                path: 'notifications',
                element: <Notifications />
            },
            {
                path: 'payments',
                element: <Payments />
            },
            {
                path: 'payouts',
                element: <AdminRoute><Payouts /></AdminRoute>
            },
            {
                path: 'saved',
                element: <SavedContests />
            },
            // Normal user
            {
                path: 'profile',
                element: <Profile />
            },
            {
                path: 'myContest',
                element: <MyParticipantContest />
            },
            {
                path: 'myWinningContest',
                element: <MyWinningContext />
            }

        ]
    },
    {
        path: 'login',
        element: <Login />
    },
    {
        path: 'signUp',
        element: <SignUp />
    }
])

export default router;