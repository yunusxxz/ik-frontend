import * as React from "react";
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, ListSubheader, Collapse, Toolbar, Box } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import EventNoteIcon from "@mui/icons-material/EventNote";
import GroupIcon from "@mui/icons-material/Group";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import CampaignIcon from "@mui/icons-material/Campaign";
import ExpandLess from "@mui/icons-material/ExpandLess";
import ExpandMore from "@mui/icons-material/ExpandMore";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { getEmployeeIdFromToken, getRolesFromToken } from "../../utils/auth";
import { COLORS } from "../../constants/colors";

const drawerWidth = 240;

export default function Sidebar() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const myId = getEmployeeIdFromToken();
  const roles = React.useMemo(()=> getRolesFromToken(), []);
  const roleSet = React.useMemo(()=> new Set((roles||[]).map(r=> String(r).toLowerCase().trim())), [roles]);
  const isHrAdmin = roleSet.has("hr.admin") || roleSet.has("admin");
  const canManagePeople = isHrAdmin || roleSet.has("hr.manager") || roleSet.has("manager");
  const canManageLeaves = isHrAdmin || roleSet.has("hr.manager") || roleSet.has("manager");

  const [openIk, setOpenIk] = React.useState(true);
  // Always expanded sidebar
  const [openPersonel, setOpenPersonel] = React.useState(pathname.startsWith('/admin/employees'));
  const [openIzin, setOpenIzin] = React.useState(pathname.startsWith('/admin/leaves'));
  const items = [];

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width: drawerWidth,
          boxSizing: "border-box",
          background: "#121C3E !important",
          borderRight: "1px solid rgba(11,18,32,0.5)",
          color: '#E5E7EB',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          margin: 0,
          padding: 0
        }
      }}
    >
      <Toolbar sx={{ px: 2, minHeight: 56 }}>
        <Box sx={{ fontWeight: 800, color: '#FFFFFF', letterSpacing: "0.2px" }}>Nil Global HR</Box>
      </Toolbar>
      
      <List>
        <ListItemButton onClick={() => setOpenIk(v => !v)}>
          <ListItemIcon sx={{ color: '#9CA3AF' }}><GroupIcon /></ListItemIcon>
          <ListItemText primary="İK" />
          {openIk ? <ExpandLess /> : <ExpandMore />}
        </ListItemButton>
        <Collapse in={openIk} timeout="auto" unmountOnExit>
          <List component="div" disablePadding>
            <ListItemButton
              sx={{ pl: 4, bgcolor: pathname === "/admin/dashboard" ? '#FFC20E' : 'transparent' }}
              selected={pathname === "/admin/dashboard"}
              onClick={() => navigate("/admin/dashboard")}
            >
              <ListItemIcon sx={{ color: '#9CA3AF' }}><DashboardIcon /></ListItemIcon>
              <ListItemText primary="Anasayfa" />
            </ListItemButton>

            {/* Personel Group */}
            <ListItemButton sx={{ pl: 4 }} onClick={() => setOpenPersonel(v => !v)}>
              <ListItemIcon sx={{ color: '#9CA3AF' }}><GroupIcon /></ListItemIcon>
              <ListItemText primary="Personel" />
              {openPersonel ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>
            <Collapse in={openPersonel} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{ pl: 6, bgcolor: pathname === `/admin/employees/${myId}` ? '#FFC20E' : 'transparent' }}
                  selected={pathname === `/admin/employees/${myId}` }
                  onClick={() => navigate(myId ? `/admin/employees/${myId}` : "/admin/employees")}
                >
                  <ListItemText primary="Personel Bilgilerim" />
                </ListItemButton>
                {canManagePeople && (
                  <ListItemButton
                    sx={{ pl: 6, bgcolor: pathname === "/admin/employees" ? '#FFC20E' : 'transparent', '&.Mui-selected': { bgcolor: '#FFC20E' } }}
                    selected={pathname === "/admin/employees"}
                    onClick={() => navigate("/admin/employees")}
                  >
                    <ListItemText primary="Personel İşlemleri" />
                  </ListItemButton>
                )}
              </List>
            </Collapse>

            {/* İzin Group */}
            <ListItemButton sx={{ pl: 4 }} onClick={() => setOpenIzin(v => !v)}>
              <ListItemIcon sx={{ color: '#9CA3AF' }}><EventNoteIcon /></ListItemIcon>
              <ListItemText primary="İzin" />
              {openIzin ? <ExpandLess /> : <ExpandMore />}
            </ListItemButton>
            <Collapse in={openIzin} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                <ListItemButton
                  sx={{ pl: 6, bgcolor: pathname === "/admin/leaves" ? '#FFC20E' : 'transparent', '&.Mui-selected': { bgcolor: '#FFC20E' } }}
                  selected={pathname === "/admin/leaves"}
                  onClick={() => navigate("/admin/leaves")}
                >
                  <ListItemText primary="İzinlerim" />
                </ListItemButton>
                {canManageLeaves && (
                  <ListItemButton
                    sx={{ pl: 6, bgcolor: pathname === "/admin/leaves/manage" ? '#FFC20E' : 'transparent', '&.Mui-selected': { bgcolor: '#FFC20E' } }}
                    selected={pathname === "/admin/leaves/manage"}
                    onClick={() => navigate("/admin/leaves/manage")}
                  >
                    <ListItemText primary="Personel İzin İşlemleri" />
                  </ListItemButton>
                )}
              </List>
            </Collapse>

            <ListItemButton
              sx={{ pl: 4, bgcolor: pathname === "/admin/advances" ? '#FFC20E' : 'transparent', '&.Mui-selected': { bgcolor: '#FFC20E' } }}
              selected={pathname === "/admin/advances"}
              onClick={() => navigate("/admin/advances")}
            >
              <ListItemIcon sx={{ color: '#9CA3AF' }}><RequestQuoteIcon /></ListItemIcon>
              <ListItemText primary="Avans Talepleri" />
            </ListItemButton>

            <ListItemButton
              sx={{ pl: 4, bgcolor: pathname === "/admin/assets" ? '#FFC20E' : 'transparent', '&.Mui-selected': { bgcolor: '#FFC20E' } }}
              selected={pathname === "/admin/assets"}
              onClick={() => navigate("/admin/assets")}
            >
              <ListItemIcon sx={{ color: '#9CA3AF' }}><Inventory2Icon /></ListItemIcon>
              <ListItemText primary="Zimmet" />
            </ListItemButton>

            {isHrAdmin && (
              <ListItemButton
                sx={{ pl: 4, bgcolor: pathname === "/admin/announcements" ? '#FFC20E' : 'transparent', '&.Mui-selected': { bgcolor: '#FFC20E' } }}
                selected={pathname === "/admin/announcements"}
                onClick={() => navigate("/admin/announcements")}
              >
                <ListItemIcon sx={{ color: '#9CA3AF' }}><CampaignIcon /></ListItemIcon>
                <ListItemText primary="Duyurular" />
              </ListItemButton>
            )}

            {/* Ayarlar */}
            <ListItemButton
              sx={{ pl: 4, bgcolor: pathname === "/admin/settings" ? '#FFC20E' : 'transparent', '&.Mui-selected': { bgcolor: '#FFC20E' } }}
              selected={pathname === "/admin/settings"}
              onClick={() => navigate("/admin/settings")}
            >
              <ListItemIcon sx={{ color: '#9CA3AF' }}><DashboardIcon /></ListItemIcon>
              <ListItemText primary="Ayarlar" />
            </ListItemButton>
          </List>
        </Collapse>
      </List>
    
    </Drawer>
  );
}
