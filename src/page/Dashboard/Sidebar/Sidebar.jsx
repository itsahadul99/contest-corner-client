import { useState } from 'react'
import { AiOutlineBars, AiOutlineClose } from 'react-icons/ai'
import { Link } from 'react-router-dom'
import useRole from '../../../hooks/useRole'
import UserMenu from './Menu/UserMenu'
import CreatorMenu from './Menu/CreatorMenu'
import AdminMenu from './Menu/AdminMenu'
import useAuth from '../../../hooks/useAuth'

const Sidebar = () => {
    const [isOpen, setOpen] = useState(false)
    const { role } = useRole()
    const { user } = useAuth()

    return (
        <>
            {/* Small screen top bar */}
            <div className='flex justify-between items-center bg-base-200 border-b border-base-300 lg:hidden'>
                <Link to='/' className="p-4 text-xl md:text-2xl font-black text-primary font-display tracking-tight">Contest <span className="text-secondary">Corner</span></Link>
                <button
                    onClick={() => setOpen(!isOpen)}
                    aria-label={isOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={isOpen}
                    className='p-4 text-2xl focus:outline-none text-base-content'
                >
                    {isOpen ? <AiOutlineClose /> : <AiOutlineBars />}
                </button>
            </div>

            {/* Sidebar */}
            <aside
                className={`fixed z-30 inset-y-0 left-0 flex flex-col w-64 bg-base-200 border-r border-base-300 transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className='flex flex-col flex-1 px-3 py-5 overflow-y-auto'>
                    {/* Brand */}
                    <div className='hidden lg:block px-2 py-2'>
                        <Link to='/' className="text-2xl lg:text-3xl font-black text-primary font-display tracking-tight">Contest <span className="text-secondary">Corner</span></Link>
                    </div>

                    {/* Account */}
                    <div className='mt-4 md:mt-6 flex flex-col items-center gap-2 text-center px-2'>
                        <img
                            className='h-24 w-24 rounded-full object-cover ring-2 ring-primary/40'
                            src={user?.photoURL}
                            alt={`${user?.displayName || 'User'} avatar`}
                        />
                        <div className='min-w-0'>
                            <p className='font-bold text-base-content truncate'>{user?.displayName || 'Account'}</p>
                            <p className='text-xs font-medium text-base-content/55 truncate'>{user?.email}</p>
                        </div>
                    </div>

                    {/* Nav Items */}
                    <nav className='flex-1 mt-6 space-y-1'>
                        {role === 'user' && <UserMenu />}
                        {role === 'creator' && <CreatorMenu />}
                        {role === 'admin' && <AdminMenu />}
                    </nav>
                </div>
                <div className='border-t border-base-300 px-4 py-3 text-xs font-medium text-base-content/50'>
                    Signed in as {role || 'guest'}
                </div>
            </aside>

            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className='fixed inset-0 z-20 bg-base-content/40 lg:hidden'
                    aria-hidden="true"
                    onClick={() => setOpen(false)}
                />
            )}
        </>
    )
}

export default Sidebar
