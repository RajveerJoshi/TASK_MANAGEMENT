"use client";

import React, { useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Badge from "@mui/material/Badge";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemText from "@mui/material/ListItemText";
import Tooltip from "@mui/material/Tooltip";
import CircularProgress from "@mui/material/CircularProgress";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";

// Icons
import MenuIcon from "@mui/icons-material/Menu";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import FileDownloadOutlinedIcon from "@mui/icons-material/FileDownloadOutlined";
import AddIcon from "@mui/icons-material/Add";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import FolderSpecialOutlinedIcon from "@mui/icons-material/FolderSpecialOutlined";
import AddCircleOutlineOutlinedIcon from "@mui/icons-material/AddCircleOutlineOutlined";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";

import { useAppDispatch, useAppSelector } from "../../store/store";
import {
  setMobileDrawerOpen,
  openCreateTaskModal,
  setProjectModalOpen,
  openAuthModal,
  showSnackbar,
} from "../../store/slices/uiSlice";
import { setActiveProject } from "../../store/slices/projectSlice";
import { exportTasksCsvThunk, setTaskFilters } from "../../store/slices/taskSlice";
import { logoutUser } from "../../store/slices/authSlice";

export const TopHeader: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const dispatch = useAppDispatch();

  const { activeProject, projects } = useAppSelector((state) => state.projects);
  const { isExporting, filters } = useAppSelector((state) => state.tasks);
  const { user, isAuthenticated } = useAppSelector((state) => state.auth);

  // Project selector menu anchor
  const [projectMenuAnchor, setProjectMenuAnchor] = useState<null | HTMLElement>(null);

  // Date range filter menu anchor
  const [dateMenuAnchor, setDateMenuAnchor] = useState<null | HTMLElement>(null);
  const [selectedDateRangeLabel, setSelectedDateRangeLabel] = useState("Jul 1, 2025 - Jul 30, 2025");

  const handleExportCsv = async () => {
    if (!activeProject) {
      dispatch(showSnackbar({ message: "No active project selected", severity: "warning" }));
      return;
    }
    try {
      await dispatch(
        exportTasksCsvThunk({
          projectId: activeProject.id,
          filters,
        })
      ).unwrap();
      dispatch(showSnackbar({ message: "Tasks exported to CSV successfully!", severity: "success" }));
    } catch {
      dispatch(showSnackbar({ message: "Failed to export tasks", severity: "error" }));
    }
  };

  const handleSelectDateRange = (label: string, start?: string, end?: string) => {
    setSelectedDateRangeLabel(label);
    setDateMenuAnchor(null);
    if (!activeProject) return;

    dispatch(
      setTaskFilters({
        ...filters,
        projectId: activeProject.id,
        startDate: start || undefined,
        endDate: end || undefined,
      })
    );
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
    dispatch(showSnackbar({ message: "Logged out successfully", severity: "info" }));
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        py: 2,
        px: { xs: 2, sm: 3, md: 4 },
        backgroundColor: "#FFFFFF",
        borderBottom: "1px solid #EAECF0",
      }}
    >
      {/* Left side: Hamburger + Title + Project Switcher */}
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
        {isMobile && (
          <IconButton
            size="small"
            onClick={() => dispatch(setMobileDrawerOpen(true))}
            sx={{ mr: 0.5, color: "#344054" }}
          >
            <MenuIcon />
          </IconButton>
        )}

        <Typography
          variant="h5"
          component="h1"
          sx={{ fontWeight: 700, color: "#101828", fontSize: { xs: "1.25rem", md: "1.5rem" } }}
        >
          Task
        </Typography>

        {/* Project Selector Pill */}
        {activeProject && (
          <Button
            size="small"
            variant="outlined"
            onClick={(e) => setProjectMenuAnchor(e.currentTarget)}
            endIcon={<KeyboardArrowDownIcon />}
            sx={{
              ml: 1.5,
              borderColor: "#E4E7EC",
              color: "#344054",
              fontWeight: 500,
              fontSize: "0.8125rem",
              borderRadius: "20px",
              px: 1.5,
              py: 0.4,
              backgroundColor: "#FAFAFA",
              "&:hover": { borderColor: "#D0D5DD", backgroundColor: "#F4F5F7" },
            }}
          >
            {activeProject.name}
          </Button>
        )}

        {/* Project Switcher Menu */}
        <Menu
          anchorEl={projectMenuAnchor}
          open={Boolean(projectMenuAnchor)}
          onClose={() => setProjectMenuAnchor(null)}
          slotProps={{
            paper: {
              sx: {
                borderRadius: 2,
                minWidth: 220,
                border: "1px solid #EAECF0",
                boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
              },
            },
          }}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              SELECT PROJECT
            </Typography>
          </Box>
          {projects.map((proj) => (
            <MenuItem
              key={proj.id}
              selected={proj.id === activeProject?.id}
              onClick={() => {
                dispatch(setActiveProject(proj));
                setProjectMenuAnchor(null);
              }}
              sx={{ borderRadius: 1, mx: 0.5 }}
            >
              <FolderSpecialOutlinedIcon fontSize="small" sx={{ mr: 1, color: "#5E48E8" }} />
              <ListItemText
                primary={proj.name}
                slotProps={{
                  primary: { sx: { fontSize: "0.85rem", fontWeight: 500 } },
                }}
              />
            </MenuItem>
          ))}
          <MenuItem
            onClick={() => {
              setProjectMenuAnchor(null);
              dispatch(setProjectModalOpen(true));
            }}
            sx={{ borderRadius: 1, mx: 0.5, mt: 0.5, borderTop: "1px solid #F2F4F7", pt: 1 }}
          >
            <AddCircleOutlineOutlinedIcon fontSize="small" sx={{ mr: 1, color: "#101828" }} />
            <ListItemText
              primary="Create New Project"
              slotProps={{
                primary: { sx: { fontSize: "0.85rem", fontWeight: 600 } },
              }}
            />
          </MenuItem>
        </Menu>
      </Box>

      {/* Right side: Bell + Date Filter + Export Button + Add Task Button + Logout Button */}
      <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 1.5 } }}>
        {/* Notification Bell */}
        <Tooltip title="Notifications">
          <IconButton
            size="small"
            sx={{
              width: 38,
              height: 38,
              borderRadius: "50%",
              border: "1px solid #EAECF0",
              color: "#667085",
            }}
          >
            <Badge color="error" variant="dot">
              <NotificationsNoneOutlinedIcon fontSize="small" />
            </Badge>
          </IconButton>
        </Tooltip>

        {/* Date Filter Button */}
        <Button
          size="small"
          onClick={(e) => setDateMenuAnchor(e.currentTarget)}
          startIcon={<CalendarTodayOutlinedIcon fontSize="inherit" sx={{ color: "#667085" }} />}
          endIcon={<KeyboardArrowDownIcon sx={{ color: "#667085" }} />}
          sx={{
            display: { xs: "none", sm: "flex" },
            border: "1px solid #EAECF0",
            color: "#344054",
            backgroundColor: "#FFFFFF",
            fontSize: "0.8125rem",
            fontWeight: 500,
            borderRadius: "20px",
            px: 1.8,
            py: 0.6,
            "&:hover": { backgroundColor: "#F9FAFB", borderColor: "#D0D5DD" },
          }}
        >
          {selectedDateRangeLabel}
        </Button>

        {/* Date Filter Options Menu */}
        <Menu
          anchorEl={dateMenuAnchor}
          open={Boolean(dateMenuAnchor)}
          onClose={() => setDateMenuAnchor(null)}
          slotProps={{
            paper: {
              sx: {
                borderRadius: 2,
                minWidth: 220,
                border: "1px solid #EAECF0",
                boxShadow: "0 4px 16px rgba(0,0,0,0.06)",
              },
            },
          }}
        >
          <MenuItem onClick={() => handleSelectDateRange("All Dates")}>All Dates</MenuItem>
          <MenuItem
            onClick={() =>
              handleSelectDateRange("Jul 1, 2025 - Jul 30, 2025", "2025-07-01", "2025-07-30")
            }
          >
            Jul 1, 2025 - Jul 30, 2025
          </MenuItem>
          <MenuItem
            onClick={() =>
              handleSelectDateRange("Current Sprint", "2026-09-01", "2026-09-30")
            }
          >
            Current Sprint (Sep 2026)
          </MenuItem>
          <MenuItem
            onClick={() =>
              handleSelectDateRange("Next Sprint", "2026-10-01", "2026-10-31")
            }
          >
            Next Sprint (Oct 2026)
          </MenuItem>
        </Menu>

        {/* Export Button */}
        <Button
          size="small"
          onClick={handleExportCsv}
          disabled={isExporting}
          startIcon={
            isExporting ? (
              <CircularProgress size={14} color="inherit" />
            ) : (
              <FileDownloadOutlinedIcon fontSize="small" sx={{ color: "#344054" }} />
            )
          }
          sx={{
            border: "1px solid #EAECF0",
            color: "#344054",
            backgroundColor: "#FFFFFF",
            fontSize: "0.8125rem",
            fontWeight: 600,
            borderRadius: "10px",
            px: 1.6,
            py: 0.6,
            "&:hover": { backgroundColor: "#F9FAFB", borderColor: "#D0D5DD" },
          }}
        >
          Export
        </Button>

        {/* Add Task Button (Black pill with + icon) */}
        <Tooltip title="Add Task">
          <IconButton
            size="small"
            onClick={() => dispatch(openCreateTaskModal())}
            sx={{
              width: 38,
              height: 38,
              backgroundColor: "#101828",
              color: "#FFFFFF",
              "&:hover": { backgroundColor: "#1F2937" },
            }}
          >
            <AddIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        {/* Dedicated Logout / Sign In Button */}
        {isAuthenticated ? (
          <Button
            size="small"
            onClick={handleLogout}
            startIcon={<LogoutIcon fontSize="small" />}
            sx={{
              border: "1px solid #FEE4E2",
              color: "#D92D20",
              backgroundColor: "#FEF3F2",
              fontSize: "0.8125rem",
              fontWeight: 600,
              borderRadius: "10px",
              px: 1.5,
              py: 0.6,
              "&:hover": { backgroundColor: "#FEE4E2", borderColor: "#FDA29B" },
            }}
          >
            Logout
          </Button>
        ) : (
          <Button
            size="small"
            onClick={() => dispatch(openAuthModal("login"))}
            startIcon={<LoginIcon fontSize="small" />}
            sx={{
              border: "1px solid #E0EAFF",
              color: "#5E48E8",
              backgroundColor: "#F4F3FF",
              fontSize: "0.8125rem",
              fontWeight: 600,
              borderRadius: "10px",
              px: 1.5,
              py: 0.6,
              "&:hover": { backgroundColor: "#EDE9FE" },
            }}
          >
            Sign In
          </Button>
        )}
      </Box>
    </Box>
  );
};
