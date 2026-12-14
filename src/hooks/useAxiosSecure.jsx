import axios from "axios";
import { useNavigate } from "react-router-dom";
import useAuth from "./useAuth";

export const axiosSecure = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}`,
});

// The interceptors are registered once on the shared instance. Without this
// guard, every component that calls useAxiosSecure() would stack another copy
// of each interceptor, causing duplicate logouts / redirects on a single 401.
let interceptorsReady = false;

// 401 means "your token is missing/expired" -> force a clean logout.
// 403 means "authenticated but not allowed" -> surface the error, stay logged in.
const unauthorizedHandler = { current: () => {} };

const useAxiosSecure = () => {
    const { logOut } = useAuth();
    const navigate = useNavigate();

    if (!interceptorsReady) {
        interceptorsReady = true;

        axiosSecure.interceptors.request.use(
            function (config) {
                const token = localStorage.getItem("access-token");
                if (token) config.headers.authorization = `Bearer ${token}`;
                return config;
            },
            function (error) {
                return Promise.reject(error);
            }
        );

        axiosSecure.interceptors.response.use(
            function (response) {
                return response;
            },
            async function (error) {
                const status = error?.response?.status;
                if (status === 401) {
                    localStorage.removeItem("access-token");
                    unauthorizedHandler.current();
                }
                return Promise.reject(error);
            }
        );
    }

    // Keep the handler pointing at this hook instance's freshest logOut/navigate.
    unauthorizedHandler.current = () => {
        logOut().catch(() => {});
        navigate("/login");
    };

    return axiosSecure;
};

export default useAxiosSecure;
