import * as React from "react";
import { Card, CardActionArea, CardContent, Grid, Stack, Typography, Box, Tooltip } from "@mui/material";
import CampaignIcon from "@mui/icons-material/Campaign";
import EventNoteIcon from "@mui/icons-material/EventNote";
import GroupIcon from "@mui/icons-material/Group";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import RequestQuoteIcon from "@mui/icons-material/RequestQuote";
import { useNavigate } from "react-router-dom";
import { getRolesFromToken } from "../../../utils/auth";

function FeatureTile({ title, icon, onClick }) {
  return (
    <Grid item xs={6} sm={4} md={3} lg={2.4}>
      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: 110 }}>
        <CardActionArea sx={{ height: '100%' }} onClick={onClick}>
          <CardContent sx={{ height: '100%' }}>
            <Stack alignItems="center" justifyContent="center" spacing={1.2} sx={{ height: '100%' }}>
              <Box sx={{ fontSize: 28, color: 'primary.main' }}>{icon}</Box>
              <Typography variant="body2" sx={{ fontWeight: 600, textAlign: 'center' }}>{title}</Typography>
            </Stack>
          </CardContent>
        </CardActionArea>
      </Card>
    </Grid>
  );
}

export default function FeatureTiles() {
  const navigate = useNavigate();
  const roles = React.useMemo(()=> (getRolesFromToken()||[]).map(r=> String(r).toLowerCase().trim()), []);
  const roleSet = React.useMemo(()=> new Set(roles), [roles]);
  const canManagePeople = roleSet.has('hr.admin') || roleSet.has('hr.manager') || roleSet.has('manager') || roleSet.has('admin');
  const canManageLeaves = canManagePeople;

  const items = [
    { key:'announcements', title:'Duyurular', icon:<CampaignIcon fontSize="inherit" />, to:'/admin/announcements' },
    { key:'my-leaves', title:'İzinlerim', icon:<EventNoteIcon fontSize="inherit" />, to:'/admin/leaves' },
    canManageLeaves ? { key:'leaves-manage', title:'İzin Yönetimi', icon:<EventNoteIcon fontSize="inherit" />, to:'/admin/leaves/manage' } : null,
    { key:'employees', title:'Personel', icon:<GroupIcon fontSize="inherit" />, to:'/admin/employees' },
    canManagePeople ? { key:'employees-manage', title:'Personel İşlemleri', icon:<GroupIcon fontSize="inherit" />, to:'/admin/employees' } : null,
    { key:'assets', title:'Zimmet', icon:<Inventory2Icon fontSize="inherit" />, to:'/admin/assets' },
    { key:'advances', title:'Avans Talepleri', icon:<RequestQuoteIcon fontSize="inherit" />, to:'/admin/advances' },
  ].filter(Boolean);

  return (
    <Grid container spacing={2.5}>
      {items.map(item => (
        <FeatureTile key={item.key} title={item.title} icon={item.icon} onClick={()=> navigate(item.to)} />
      ))}
    </Grid>
  );
}


