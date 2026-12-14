import { MdManageHistory } from "react-icons/md";
import { FaUsers, FaRegBookmark, FaPlus } from "react-icons/fa";
import MenuItem from './MenuItem'
const AdminMenu = () => {
    return (
        <>
            <p className='label-mono px-3 pb-2 text-base-content/70'>Administer</p>
            <MenuItem icon={FaUsers} label='Manage Users' address='manageUser' />
            <MenuItem icon={MdManageHistory} label='Manage Contests' address='manageContest' />
            <MenuItem icon={FaPlus} label='Add Contest' address='addContest' />
            <p className='label-mono px-3 pb-2 pt-6 text-base-content/70'>Library</p>
            <MenuItem icon={FaRegBookmark} label='Saved contests' address='saved' />
        </>
    );
};

export default AdminMenu;
