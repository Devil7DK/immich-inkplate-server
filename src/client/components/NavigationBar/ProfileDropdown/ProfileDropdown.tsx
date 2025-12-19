import { Avatar, Menu, MenuItem } from '@mui/material';
import { toSvg } from 'jdenticon';
import { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../Authentication/AuthContext';
import { UpdateProfile } from '../UpdateProfile/UpdateProfile';

export const ProfileDropdown = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [updateProfileOpen, setUpdateProfileOpen] = useState(false);

  const avatar = useMemo(
    () => `data:image/svg+xml;base64,${btoa(toSvg(user!.email, 64))}`,
    [user],
  );

  const onMenuClose = useCallback(() => {
    setMenuOpen(false);
  }, []);

  return (
    <>
      <Avatar
        ref={(ref) => setMenuAnchorEl(ref)}
        src={avatar}
        onClick={() => setMenuOpen(true)}
      />
      <Menu
        anchorEl={menuAnchorEl}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      >
        <MenuItem
          onClick={() => {
            onMenuClose();
            setUpdateProfileOpen(true);
          }}
        >
          Update Profile
        </MenuItem>
        <MenuItem
          onClick={() => {
            onMenuClose();
            navigate('/logout');
          }}
        >
          Logout
        </MenuItem>
      </Menu>
      <UpdateProfile
        open={updateProfileOpen}
        onClose={() => setUpdateProfileOpen(false)}
      />
    </>
  );
};
