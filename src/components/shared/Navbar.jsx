import { useContext, useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import toast from "react-hot-toast";
import { AuthContext } from "../../providers/AuthProvider";
import Spinner from "./Spinner";
import NotificationBell from "../NotificationBell";

const NAV = [
    { to: '/', label: 'Home', end: true },
    { to: '/allContest', label: 'Contests' },
    { to: '/leaderBoard', label: 'Leaderboard' },
    { to: '/preparation', label: 'Prepare' },
    { to: '/becomeCreator', label: 'Host a contest' },
];

const linkClass = ({ isActive }) =>
    `label-mono py-2 border-b-2 transition-colors ${isActive ? 'border-primary text-base-content' : 'border-transparent text-base-content/80 hover:text-base-content'}`;

const Navbar = () => {
    const { user, logOut, loading } = useContext(AuthContext)
    const [open, setOpen] = useState(false)
    const [menu, setMenu] = useState(false)
    const [theme, setTheme] = useState(() => {
        try { return localStorage.getItem('theme') || 'light' } catch { return 'light' }
    })
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        try { localStorage.setItem('theme', theme) } catch { /* ignore */ }
    }, [theme]);

    const handleLogOut = () => {
        logOut()
            .then(() => toast.success('Successfully logged out!'))
            .catch(error => toast.error(`${error.message}`))
        setMenu(false)
    }
    if (loading) return <Spinner />

    return (
        <header className="sticky top-0 z-30 bg-base-100 border-b-[1.5px] border-base-content">
            <div className="max-w-7xl mx-auto flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                <Link to="/" className="font-display text-2xl md:text-[1.7rem] font-semibold tracking-tight leading-none">
                    Contest<span className="text-primary">.</span>Corner
                </Link>

                <nav className="hidden lg:flex items-center gap-7" aria-label="Main">
                    {NAV.map(n => <NavLink key={n.to} to={n.to} end={n.end} className={linkClass}>{n.label}</NavLink>)}
                </nav>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                        className="label-mono border-[1.5px] border-base-content px-2.5 py-1.5 hover:bg-base-content hover:text-base-100"
                        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
                    >
                        {theme === 'dark' ? 'Light' : 'Dark'}
                    </button>

                    {user && <NotificationBell />}

                    {user ? (
                        <div className="relative">
                            <button
                                onClick={() => setMenu(!menu)}
                                aria-expanded={menu}
                                aria-label="Account menu"
                                className="block h-9 w-9 overflow-hidden border-[1.5px] border-base-content bg-base-200"
                            >
                                {user.photoURL
                                    ? <img src={user.photoURL} alt="" className="h-full w-full object-cover" />
                                    : <span className="font-display text-lg">{user.displayName?.[0] || '?'}</span>}
                            </button>
                            {menu && (
                                <>
                                    <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} aria-hidden="true" />
                                    <div className="absolute right-0 z-20 mt-2 w-60 border-[1.5px] border-base-content bg-base-100 shadow-hard">
                                        <div className="border-b border-base-content px-4 py-3">
                                            <p className="font-display text-lg truncate">{user.displayName}</p>
                                            <p className="text-xs text-base-content/75 truncate">{user.email}</p>
                                        </div>
                                        <Link onClick={() => setMenu(false)} to="/dashboard" className="block px-4 py-2.5 text-sm font-semibold hover:bg-base-content hover:text-base-100">Dashboard</Link>
                                        <Link onClick={() => setMenu(false)} to="/dashboard/saved" className="block px-4 py-2.5 text-sm font-semibold hover:bg-base-content hover:text-base-100">Saved contests</Link>
                                        <Link onClick={() => setMenu(false)} to="/dashboard/profile" className="block px-4 py-2.5 text-sm font-semibold hover:bg-base-content hover:text-base-100">Profile</Link>
                                        <button onClick={handleLogOut} className="block w-full border-t border-base-content px-4 py-2.5 text-left text-sm font-semibold hover:bg-primary hover:text-primary-content">Log out</button>
                                    </div>
                                </>
                            )}
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary btn-sm h-9 min-h-0">Log in</Link>
                    )}

                    <button
                        onClick={() => setOpen(!open)}
                        className="lg:hidden label-mono border-[1.5px] border-base-content px-2.5 py-1.5"
                        aria-expanded={open}
                        aria-label="Toggle navigation"
                    >
                        {open ? 'Close' : 'Menu'}
                    </button>
                </div>
            </div>

            {open && (
                <nav className="lg:hidden border-t-[1.5px] border-base-content bg-base-100" aria-label="Mobile">
                    {NAV.map(n => (
                        <NavLink
                            key={n.to} to={n.to} end={n.end} onClick={() => setOpen(false)}
                            className={({ isActive }) => `block border-b border-base-300 px-4 py-4 font-display text-2xl ${isActive ? 'text-primary' : ''}`}
                        >{n.label}</NavLink>
                    ))}
                </nav>
            )}
        </header>
    );
};

export default Navbar;
