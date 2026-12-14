import MenuItem from "./MenuItem";
import { BsFillHouseAddFill } from 'react-icons/bs'
import { MdAddToPhotos } from "react-icons/md";
import { FaRegBookmark, FaInbox } from "react-icons/fa";
const CreatorMenu = () => {
    return (
        <>
            <p className='label-mono px-3 pb-2 text-base-content/70'>Create</p>
            <MenuItem icon={MdAddToPhotos} label='Add Contest' address='addContest' />
            <MenuItem icon={BsFillHouseAddFill} label='My Contests' address='myCreated' />
            <MenuItem icon={FaInbox} label='Submissions' address='contestSubmitted' />
            <p className='label-mono px-3 pb-2 pt-6 text-base-content/70'>Library</p>
            <MenuItem icon={FaRegBookmark} label='Saved contests' address='saved' />
        </>
    );
};

export default CreatorMenu;
