/* eslint-disable react/prop-types */
import { NavLink } from 'react-router-dom'
const MenuItem = ({ label, address, icon: Icon }) => {
  return (
    <NavLink
      to={address}
      end
      className={({ isActive }) =>
        `flex items-center gap-3 mx-2 px-4 py-2.5 my-1 rounded-btn transition-colors duration-200 text-sm font-semibold ${
          isActive
            ? 'bg-primary text-primary-content shadow-soft'
            : 'text-base-content/70 hover:bg-primary/10 hover:text-primary'
        }`
      }
    >
      <Icon className='size-5 shrink-0' />
      <span>{label}</span>
    </NavLink>
  )
}
export default MenuItem
