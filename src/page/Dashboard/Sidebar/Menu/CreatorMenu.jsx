import { FaTrophy } from "react-icons/fa6";
import MenuItem from "./MenuItem";
import { BsFillHouseAddFill } from 'react-icons/bs'
import { MdAddToPhotos } from "react-icons/md";
import { FaRegBookmark, FaInbox, FaUserCheck, FaRegUser } from "react-icons/fa";
const CreatorMenu = () => {
    return (
        <>
            <p className='label-mono px-3 pb-2 text-base-content/70'>Create</p>
            <MenuItem icon={MdAddToPhotos} label='Add Contest' address='addContest' />
            <MenuItem icon={BsFillHouseAddFill} label='My Contests' address='myCreated' />
            <MenuItem icon={FaInbox} label='Submissions' address='contestSubmitted' />
            <p className='label-mono px-3 pb-2 pt-6 text-base-content/70'>Compete</p>
            <MenuItem icon={FaUserCheck} label='Participated' address='myContest' />
            <MenuItem icon={FaTrophy} label='My Wins' address='myWinningContest' />
            <p className='label-mono px-3 pb-2 pt-6 text-base-content/70'>Library</p>
            <MenuItem icon={FaRegBookmark} label='Saved contests' address='saved' />
            <p className='label-mono px-3 pb-2 pt-6 text-base-content/70'>Account</p>
            <MenuItem icon={FaRegUser} label='My Profile' address='profile' />
        </>
    );
};

export default CreatorMenu;
