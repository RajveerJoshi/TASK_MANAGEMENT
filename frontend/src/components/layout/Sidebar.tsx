"use client";

import React from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";
import Drawer from "@mui/material/Drawer";
import Avatar from "@mui/material/Avatar";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import Typography from "@mui/material/Typography";
import Divider from "@mui/material/Divider";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

// Icons
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import LeaderboardOutlinedIcon from "@mui/icons-material/LeaderboardOutlined";
import ViewKanbanOutlinedIcon from "@mui/icons-material/ViewKanbanOutlined";
import FolderOutlinedIcon from "@mui/icons-material/FolderOutlined";
import SmartDisplayOutlinedIcon from "@mui/icons-material/SmartDisplayOutlined";
import GroupOutlinedIcon from "@mui/icons-material/GroupOutlined";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";

import { useAppDispatch, useAppSelector } from "../../store/store";
import {
  setMobileDrawerOpen,
  openAuthModal,
  setMemberModalOpen,
  showSnackbar,
} from "../../store/slices/uiSlice";
import { logoutUser } from "../../store/slices/authSlice";

const SIDEBAR_WIDTH = 72;

export const Sidebar: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const dispatch = useAppDispatch();

  const { mobileDrawerOpen } = useAppSelector((state) => state.ui);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

  const handleProfileClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleProfileClose();
    await dispatch(logoutUser());
    dispatch(showSnackbar({ message: "Logged out successfully", severity: "info" }));
  };

  const handleLoginClick = () => {
    handleProfileClose();
    dispatch(openAuthModal("login"));
  };

  const sidebarContent = (
    <Box
      sx={{
        width: SIDEBAR_WIDTH,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        py: 2.5,
        borderRight: "1px solid #EAECF0",
        backgroundColor: "#FFFFFF",
      }}
    >
      {/* Top Logo */}
      <Box
        sx={{
          mb: 4,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: "pointer",
        }}
      >
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2,
            backgroundColor: "#F4F3FF",
            color: "#5E48E8",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <AutoAwesomeIcon fontSize="small" />
        </Box>
      </Box>

      {/* Main Navigation Icons */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
          alignItems: "center",
          flexGrow: 1,
        }}
      >
        <Tooltip title="Home" placement="right">
          <IconButton size="small" sx={{ color: "#98A2B3", "&:hover": { color: "#344054" } }}>
            <HomeOutlinedIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Dashboard" placement="right">
          <IconButton size="small" sx={{ color: "#98A2B3", "&:hover": { color: "#344054" } }}>
            <LeaderboardOutlinedIcon />
          </IconButton>
        </Tooltip>

        {/* Active Kanban View */}
        <Tooltip title="Tasks (Active)" placement="right">
          <Box sx={{ position: "relative" }}>
            <Box
              sx={{
                position: "absolute",
                left: -18,
                top: "10%",
                height: "80%",
                width: 3.5,
                borderRadius: "0 4px 4px 0",
                backgroundColor: "#5E48E8",
              }}
            />
            <IconButton
              size="small"
              sx={{
                backgroundColor: "#F4F3FF",
                color: "#5E48E8",
                "&:hover": { backgroundColor: "#ECE9FE" },
              }}
            >
              <ViewKanbanOutlinedIcon />
            </IconButton>
          </Box>
        </Tooltip>

        <Tooltip title="Projects" placement="right">
          <IconButton size="small" sx={{ color: "#98A2B3", "&:hover": { color: "#344054" } }}>
            <FolderOutlinedIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Meetings" placement="right">
          <IconButton size="small" sx={{ color: "#98A2B3", "&:hover": { color: "#344054" } }}>
            <SmartDisplayOutlinedIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title="Team Members" placement="right">
          <IconButton
            size="small"
            onClick={() => dispatch(setMemberModalOpen(true))}
            sx={{ color: "#98A2B3", "&:hover": { color: "#344054" } }}
          >
            <GroupOutlinedIcon />
          </IconButton>
        </Tooltip>
      </Box>

      {/* Bottom Icons: Settings, Profile & Direct Logout */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, alignItems: "center" }}>
        <Tooltip title="Settings" placement="right">
          <IconButton size="small" sx={{ color: "#98A2B3", "&:hover": { color: "#344054" } }}>
            <SettingsOutlinedIcon />
          </IconButton>
        </Tooltip>

        <Tooltip title={user ? user.name : "Account"} placement="right">
          <IconButton size="small" onClick={handleProfileClick} sx={{ p: 0 }}>
            <Avatar
              src={user?.avatarUrl}
              alt={user?.name || "User"}
              sx={{ width: 34, height: 34, bgcolor: "#5E48E8", fontSize: "0.85rem" }}
            >
              {user ? user.name.charAt(0).toUpperCase() : "U"}
            </Avatar>
          </IconButton>
        </Tooltip>

        {isAuthenticated ? (
          <Tooltip title="Logout" placement="right">
            <IconButton
              size="small"
              onClick={handleLogout}
              sx={{
                color: "#D92D20",
                backgroundColor: "#FEF3F2",
                "&:hover": { backgroundColor: "#FEE4E2", color: "#B42318" },
              }}
            >
              <LogoutIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        ) : (
          <Tooltip title="Sign In" placement="right">
            <IconButton
              size="small"
              onClick={handleLoginClick}
              sx={{
                color: "#5E48E8",
                backgroundColor: "#F4F3FF",
                "&:hover": { backgroundColor: "#EDE9FE" },
              }}
            >
              <LoginIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
      </Box>

      {/* Profile Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleProfileClose}
        transformOrigin={{ horizontal: "left", vertical: "bottom" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        slotProps={{
          paper: {
            sx: {
              borderRadius: 2,
              minWidth: 180,
              boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
              border: "1px solid #EAECF0",
              p: 0.5,
            },
          },
        }}
      >
        {isAuthenticated && user ? (
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
              {user.name}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
              {user.email}
            </Typography>
            <Divider sx={{ my: 1 }} />
            <MenuItem onClick={handleLogout} sx={{ borderRadius: 1, color: "#D92D20" }}>
              <ListItemIcon sx={{ color: "#D92D20" }}>
                <LogoutIcon fontSize="small" />
              </ListItemIcon>
              Logout
            </MenuItem>
          </Box>
        ) : (
          <Box sx={{ px: 1, py: 0.5 }}>
            <MenuItem onClick={handleLoginClick} sx={{ borderRadius: 1 }}>
              <ListItemIcon>
                <LoginIcon fontSize="small" />
              </ListItemIcon>
              Sign In
            </MenuItem>
          </Box>
        )}
      </Menu>
    </Box>
  );

  if (isMobile) {
    return (
      <Drawer
        open={mobileDrawerOpen}
        onClose={() => dispatch(setMobileDrawerOpen(false))}
        slotProps={{
          paper: { sx: { width: SIDEBAR_WIDTH } },
        }}
      >
        {sidebarContent}
      </Drawer>
    );
  }

  return (
    <Box
      component="nav"
      sx={{
        width: SIDEBAR_WIDTH,
        flexShrink: 0,
        height: "100vh",
        position: "sticky",
        top: 0,
      }}
    >
      {sidebarContent}
    </Box>
  );
};
