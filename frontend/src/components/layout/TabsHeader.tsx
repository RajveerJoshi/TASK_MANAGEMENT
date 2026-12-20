"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Button from "@mui/material/Button";
import Avatar from "@mui/material/Avatar";
import AvatarGroup from "@mui/material/AvatarGroup";
import Tooltip from "@mui/material/Tooltip";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemText from "@mui/material/ListItemText";
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";

// Icons
import ViewColumnOutlinedIcon from "@mui/icons-material/ViewColumnOutlined";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import SearchIcon from "@mui/icons-material/Search";
import GroupAddOutlinedIcon from "@mui/icons-material/GroupAddOutlined";

import { useAppDispatch, useAppSelector } from "../../store/store";
import { setActiveTab, setMemberModalOpen, type BoardViewTab } from "../../store/slices/uiSlice";
import { setTaskFilters } from "../../store/slices/taskSlice";

const TAB_OPTIONS: BoardViewTab[] = ["Overview", "Lists", "Board", "Timeline", "Files"];

export const TabsHeader: React.FC = () => {
  const dispatch = useAppDispatch();
  const { activeTab } = useAppSelector((state) => state.ui);
  const { activeProject } = useAppSelector((state) => state.projects);
  const { filters } = useAppSelector((state) => state.tasks);

  const [viewAnchor, setViewAnchor] = useState<null | HTMLElement>(null);
  const [selectedView, setSelectedView] = useState("Kanban View");
  const [searchQuery, setSearchQuery] = useState("");

  const handleTabChange = (_event: React.SyntheticEvent, newValue: BoardViewTab) => {
    dispatch(setActiveTab(newValue));
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (!activeProject) return;

    dispatch(
      setTaskFilters({
        ...filters,
        projectId: activeProject.id,
        search: val || undefined,
      })
    );
  };

  const members = activeProject?.members || [];

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        alignItems: { xs: "flex-start", md: "center" },
        justifyContent: "space-between",
        px: { xs: 2, sm: 3, md: 4 },
        pt: 1,
        pb: { xs: 1.5, md: 1 },
        borderBottom: "1px solid #EAECF0",
        backgroundColor: "#FFFFFF",
        gap: { xs: 1.5, md: 0 },
      }}
    >
      {/* Navigation Tabs */}
      <Tabs
        value={activeTab}
        onChange={handleTabChange}
        variant="scrollable"
        scrollButtons="auto"
        sx={{
          minHeight: 44,
          "& .MuiTabs-indicator": {
            backgroundColor: "#5E48E8",
            height: 2.5,
            borderRadius: "3px 3px 0 0",
          },
          "& .MuiTab-root": {
            textTransform: "none",
            fontWeight: 500,
            fontSize: "0.875rem",
            color: "#667085",
            minWidth: "auto",
            px: 2,
            py: 1,
            "&.Mui-selected": {
              color: "#5E48E8",
              fontWeight: 600,
            },
          },
        }}
      >
        {TAB_OPTIONS.map((tab) => (
          <Tab key={tab} label={tab} value={tab} />
        ))}
      </Tabs>

      {/* Right Controls: Search + View Switcher + Member Stack */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 2, width: { xs: "100%", md: "auto" }, justifyContent: { xs: "space-between", md: "flex-end" } }}>
        {/* Quick Search */}
        <TextField
          size="small"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={handleSearchChange}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" sx={{ color: "#98A2B3" }} />
                </InputAdornment>
              ),
              sx: {
                borderRadius: "20px",
                fontSize: "0.8125rem",
                height: 34,
                backgroundColor: "#F9FAFB",
                "& fieldset": { borderColor: "#EAECF0" },
              },
            },
          }}
          sx={{ width: { xs: 130, sm: 160, md: 190 } }}
        />

        {/* View Switcher Dropdown */}
        <Button
          size="small"
          onClick={(e) => setViewAnchor(e.currentTarget)}
          startIcon={<ViewColumnOutlinedIcon fontSize="small" sx={{ color: "#667085" }} />}
          endIcon={<KeyboardArrowDownIcon sx={{ color: "#667085" }} />}
          sx={{
            textTransform: "none",
            color: "#344054",
            fontSize: "0.8125rem",
            fontWeight: 500,
            py: 0.5,
            px: 1.2,
            border: "1px solid #EAECF0",
            borderRadius: "8px",
            backgroundColor: "#FFFFFF",
            "&:hover": { backgroundColor: "#F9FAFB" },
          }}
        >
          {selectedView}
        </Button>

        <Menu
          anchorEl={viewAnchor}
          open={Boolean(viewAnchor)}
          onClose={() => setViewAnchor(null)}
          slotProps={{
            paper: {
              sx: { borderRadius: 2, minWidth: 150, border: "1px solid #EAECF0" },
            },
          }}
        >
          {["Kanban View", "List View", "Compact View"].map((view) => (
            <MenuItem
              key={view}
              selected={view === selectedView}
              onClick={() => {
                setSelectedView(view);
                setViewAnchor(null);
              }}
              sx={{ fontSize: "0.85rem" }}
            >
              <ListItemText primary={view} />
            </MenuItem>
          ))}
        </Menu>

        {/* Member Avatar Stack */}
        <Tooltip title="View Project Members & Invite" arrow>
          <Box
            onClick={() => dispatch(setMemberModalOpen(true))}
            sx={{
              display: "flex",
              alignItems: "center",
              cursor: "pointer",
              p: 0.5,
              borderRadius: "20px",
              "&:hover": { backgroundColor: "#F4F5F7" },
            }}
          >
            <AvatarGroup
              max={4}
              sx={{
                "& .MuiAvatar-root": {
                  width: 28,
                  height: 28,
                  fontSize: "0.75rem",
                  border: "2px solid #FFFFFF",
                  bgcolor: "#5E48E8",
                  fontWeight: 600,
                },
              }}
            >
              {members.map((m) => (
                <Avatar
                  key={m.userId.id || m.userId.email}
                  src={m.userId.avatarUrl}
                  alt={m.userId.name}
                >
                  {m.userId.name?.charAt(0).toUpperCase()}
                </Avatar>
              ))}
              {members.length === 0 && (
                <Avatar sx={{ bgcolor: "#E0E2E7", color: "#667085" }}>
                  <GroupAddOutlinedIcon fontSize="small" />
                </Avatar>
              )}
            </AvatarGroup>
          </Box>
        </Tooltip>
      </Box>
    </Box>
  );
};
