/* eslint-disable react/prop-types */
import { FaRegBookmark, FaUsers, FaPlus, FaInbox, FaUserCheck, FaRegUser, FaReceipt, FaMoneyCheckAlt, FaRegBell } from "react-icons/fa";
import { FaTrophy } from "react-icons/fa6";
import { MdManageHistory } from "react-icons/md";
import { BsFillHouseAddFill } from "react-icons/bs";
import MenuItem from "./MenuItem";
import useNotifications from "../../../../hooks/useNotifications";

const Label = ({ children, first }) => (
    <p className={`label-mono px-3 pb-2 text-base-content/70 ${first ? '' : 'pt-6'}`}>{children}</p>
);

// One menu for every role. Everyone competes; creators and admins get extra
// sections on top, so nobody loses the participant features.
const DashboardMenu = ({ role }) => {
    const { unread } = useNotifications({ limit: 1 })
    const canCreate = role === 'creator' || role === 'admin'
    return (
        <>
            <Label first>Inbox</Label>
            <MenuItem icon={FaRegBell} label='Notifications' address='notifications' badge={unread} />

            <Label>Compete</Label>
            <MenuItem icon={FaUserCheck} label='Participated' address='myContest' />
            <MenuItem icon={FaTrophy} label='My Wins' address='myWinningContest' />
            <MenuItem icon={FaRegBookmark} label='Saved contests' address='saved' />
            <MenuItem icon={FaReceipt} label='Payments' address='payments' />

            {canCreate && (
                <>
                    <Label>Create</Label>
                    <MenuItem icon={FaPlus} label='Add Contest' address='addContest' />
                    {role === 'creator' && <MenuItem icon={BsFillHouseAddFill} label='My Contests' address='myCreated' />}
                    {role === 'creator' && <MenuItem icon={FaInbox} label='Submissions' address='contestSubmitted' />}
                </>
            )}

            {role === 'admin' && (
                <>
                    <Label>Administer</Label>
                    <MenuItem icon={FaUsers} label='Manage Users' address='manageUser' />
                    <MenuItem icon={MdManageHistory} label='Manage Contests' address='manageContest' />
                    <MenuItem icon={FaMoneyCheckAlt} label='Payouts' address='payouts' />
                </>
            )}

            <Label>Account</Label>
            <MenuItem icon={FaRegUser} label='My Profile' address='profile' />
        </>
    );
};

export default DashboardMenu;
