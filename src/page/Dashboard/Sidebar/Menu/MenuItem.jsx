/* eslint-disable react/prop-types */
import { NavLink } from 'react-router-dom'

// Active item = inverted ink block with a vermilion marker.
const MenuItem = ({ label, address, icon: Icon }) => {
  return (
    <NavLink
      to={address}
      end
      className={({ isActive }) =>
        `group flex items-center gap-3 border-l-4 px-3 py-2.5 text-sm font-semibold transition-colors ${
          isActive
            ? 'border-primary bg-base-content text-base-100'
            : 'border-transparent text-base-content/75 hover:bg-base-300/60 hover:text-base-content'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon className='size-4 shrink-0' aria-hidden="true" />
          <span className='flex-1'>{label}</span>
          {isActive && <span className='h-2 w-2 bg-primary' aria-hidden="true" />}
        </>
      )}
    </NavLink>
  )
}
export default MenuItem
