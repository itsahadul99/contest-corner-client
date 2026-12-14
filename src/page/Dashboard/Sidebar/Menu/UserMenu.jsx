import { FaTrophy } from "react-icons/fa6";
import { FaUserCheck, FaRegBookmark, FaRegUser } from "react-icons/fa";
import MenuItem from './MenuItem'
const UserMenu = () => {
  return (
    <>
      <p className='label-mono px-3 pb-2 text-base-content/70'>Contests</p>
      <MenuItem icon={FaUserCheck} label='Participated' address='myContest'/>
      <MenuItem icon={FaTrophy} label='My Wins' address='myWinningContest'/>
      <MenuItem icon={FaRegBookmark} label='Saved contests' address='saved'/>
      <p className='label-mono px-3 pb-2 pt-6 text-base-content/70'>Account</p>
      <MenuItem icon={FaRegUser} label='My Profile' address='profile'/>
    </>
  )
}

export default UserMenu
