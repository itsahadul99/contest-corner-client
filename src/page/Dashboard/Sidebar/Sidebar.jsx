/* eslint-disable react/prop-types */
import { useEffect, useState } from 'react'
import { AiOutlineBars, AiOutlineClose } from 'react-icons/ai'
import { Link } from 'react-router-dom'
import useRole from '../../../hooks/useRole'
import UserMenu from './Menu/UserMenu'
import CreatorMenu from './Menu/CreatorMenu'
import AdminMenu from './Menu/AdminMenu'
import useAuth from '../../../hooks/useAuth'

const Wordmark = ({ className = '' }) => (
    <Link to='/' className={`font-display text-2xl font-semibold tracking-tight ${className}`}>
        Contest<span className='text-primary'>.</span>Corner
    </Link>
)

const Sidebar = () => {
    const [isOpen, setOpen] = useState(false)
    const { role } = useRole()
    const { user } = useAuth()

    // Escape closes the slide-over.
    useEffect(() => {
        if (!isOpen) return
        const onKey = (e) => e.key === 'Escape' && setOpen(false)
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [isOpen])

    return (
        <>
            {/* Small screen top bar */}
            <div className='flex items-center justify-between border-b-[1.5px] border-base-content bg-base-100 lg:hidden'>
                <Wordmark className='px-4 py-3' />
                <button
                    onClick={() => setOpen(!isOpen)}
                    aria-label={isOpen ? 'Close menu' : 'Open menu'}
                    aria-expanded={isOpen}
                    aria-controls='dashboard-rail'
                    className='border-l-[1.5px] border-base-content p-4 text-xl text-base-content'
                >
                    {isOpen ? <AiOutlineClose /> : <AiOutlineBars />}
                </button>
            </div>

            {/* Left rail */}
            <aside
                id='dashboard-rail'
                className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r-[1.5px] border-base-content bg-base-100 transition-transform duration-200 ease-in-out lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className='border-b-[1.5px] border-base-content px-4 py-4'>
                    <Wordmark />
                </div>

                {/* Account */}
                <div className='flex items-center gap-3 border-b border-base-content/30 px-4 py-4'>
                    <img
                        className='h-11 w-11 shrink-0 rounded-full border-[1.5px] border-base-content object-cover'
                        src={user?.photoURL}
                        alt={`${user?.displayName || 'User'} avatar`}
                    />
                    <div className='min-w-0'>
                        <p className='truncate text-sm font-bold'>{user?.displayName || 'Account'}</p>
                        <p className='label-mono text-primary'>{role || 'guest'}</p>
                    </div>
                </div>

                {/* Nav */}
                <nav className='flex-1 overflow-y-auto px-2 py-5' aria-label='Dashboard' onClick={() => setOpen(false)}>
                    {role === 'user' && <UserMenu />}
                    {role === 'creator' && <CreatorMenu />}
                    {role === 'admin' && <AdminMenu />}
                </nav>

                <div className='border-t-[1.5px] border-base-content px-4 py-3'>
                    <Link to='/' className='label-mono text-base-content/80 hover:text-primary'>&larr; Back to site</Link>
                </div>
            </aside>

            {/* Mobile overlay */}
            {isOpen && (
                <div
                    className='fixed inset-0 z-20 bg-base-content/50 lg:hidden'
                    aria-hidden="true"
                    onClick={() => setOpen(false)}
                />
            )}
        </>
    )
}

export default Sidebar
