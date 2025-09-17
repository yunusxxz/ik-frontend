import * as React from "react";
import { Box, Tabs, Tab, Typography, Card, CardContent, Stack, Button, Divider, Grid, IconButton, Switch } from "@mui/material";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import MailOutlineIcon from "@mui/icons-material/MailOutline";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

function TabPanel({ children, value, index, ...other }) {
  return (
    <div role="tabpanel" hidden={value !== index} id={`settings-tabpanel-${index}`} aria-labelledby={`settings-tab-${index}`} {...other}>
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const TABS = [
  "Sistem Ayarları",
  "Şirket Bilgileri",
  "Veri Aktar",
  "Kurallar",
  "Tatil Takvimleri",
  "Eğitimler",
  "Ödeme Bilgileri",
  "Özel Alanlar",
  "Geliştirici Ayarları"
];

export default function Settings() {
  const [value, setValue] = React.useState(0);
  const handleChange = (_e, v) => setValue(v);

  return (
    <Box sx={{ color: '#0F172A' }}>
      <Typography variant="h5" sx={{ mb: 2, fontWeight: 600, fontSize: 22 }}>Ayarlar</Typography>
      <Box sx={{ borderBottom: '1px solid rgba(2,6,23,0.08)' }}>
        <Tabs
          value={value}
          onChange={handleChange}
          variant="scrollable"
          scrollButtons
          allowScrollButtonsMobile
          sx={{
            '& .MuiTab-root': {
              textTransform: 'none',
              fontWeight: 600,
              fontSize: 14,
              color: '#64748B',
              minHeight: 44,
              px: 1.5
            },
            '& .Mui-selected': { color: '#0F172A' },
            '& .MuiTabs-indicator': { backgroundColor: '#2563EB', height: 3, borderRadius: 3 }
          }}
        >
          {TABS.map((label, i) => (
            <Tab key={label} label={label} id={`settings-tab-${i}`} aria-controls={`settings-tabpanel-${i}`} />
          ))}
        </Tabs>
      </Box>

      {/* Sistem Ayarları */}
      <TabPanel value={value} index={0}>
        <Stack spacing={2.5} sx={{ maxWidth: 880 }}>
          <SettingItem
            icon={<ShieldOutlinedIcon />}
            title="Erişim Ayarları"
            description="Kullanıcıların erişebileceği alanları ve güvenlik seviyesini düzenleyin."
            onManage={() => {}}
          />
          <SettingItem
            icon={<MailOutlineIcon />}
            title="Bildirim Ayarları"
            description="Eposta, mobil ve üçüncü parti uygulamalar için bildirim ayarlarını düzenleyin."
            onManage={() => {}}
          />
          <SettingItem
            icon={<PersonOutlineOutlinedIcon />}
            title="Profil Ayarları"
            description="Hangi bilgilerin çalışanlarınız tarafından güncellenebileceğini düzenleyin."
            onManage={() => {}}
          />
          <SettingItem
            icon={<AssignmentTurnedInOutlinedIcon />}
            title="Talep Ayarları"
            description="Onay akışları ve talep kurallarını yapılandırın."
            onManage={() => {}}
          />
        </Stack>
      </TabPanel>

      {/* Şirket Bilgileri */}
      <TabPanel value={value} index={1}>
        <Grid container spacing={2.5}>
          <Grid item xs={12} md={6}>
            <SectionCard title="Şirket Yapısı" description="Kullanmak istediğiniz şirket yapısını belirleyin">
              <Stack spacing={1.5}>
                <StructureRow label="Holding" active locked={false} showSwitch />
                <StructureRow label="Region" locked />
                <StructureRow label="Şirketler" />
                <StructureRow label="Departman Yapısı" />
                <StructureRow label="Masraf Merkezi" />
              </Stack>
            </SectionCard>
          </Grid>
          <Grid item xs={12} md={6}>
            <SectionCard title="Şirket Birimleri" description="Şirket yapısındaki birimleri düzenleyin ve yeni birimler oluşturun">
              <Stack spacing={1.5}>
                <UnitRow label="Holding 1" />
                <UnitRow label="Region 3" />
                <UnitRow label="Şirketler 2" />
                <UnitRow label="Departman Yapısı 2" />
                <UnitRow label="Masraf Merkezi 1" />
                <UnitRow label="Ünvanlar 8" />
              </Stack>
            </SectionCard>
          </Grid>
        </Grid>
      </TabPanel>

      {/* Diğer sekmeler için yer tutucu */}
      {TABS.slice(2).map((label, idx) => (
        <TabPanel key={label} value={value} index={idx + 2}>
          <Card>
            <CardContent>
              <Typography variant="subtitle1" sx={{ mb: 1 }}>{label}</Typography>
              <Typography variant="body2" color="text.secondary">
                Bu bölümün içeriğini birlikte dolduracağız. Backend'e dokunmadan UI hazırlanmıştır.
              </Typography>
            </CardContent>
          </Card>
        </TabPanel>
      ))}
    </Box>
  );
}

function SettingItem({ icon, title, description, onManage }) {
  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            display: 'grid',
            placeItems: 'center',
            backgroundColor: 'rgba(59,130,246,0.12)'
          }}>
            <Box sx={{ color: 'primary.main' }}>{icon}</Box>
          </Box>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>{title}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{description}</Typography>
          </Box>
          <Button size="small" endIcon={<span style={{ fontWeight: 700 }}>›</span>} onClick={onManage}>
            Yönet
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
}

function SectionCard({ title, description, children }) {
  return (
    <Card elevation={0} sx={{ border: '1px solid rgba(2,6,23,0.08)', backgroundColor: '#FFFFFF' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Typography sx={{ mb: 0.5, fontWeight: 600, fontSize: 14, color: '#0F172A' }}>{title}</Typography>
        {description && (
          <Typography sx={{ mb: 2, fontSize: 13, color: '#64748B' }}>{description}</Typography>
        )}
        {children}
      </CardContent>
    </Card>
  );
}

function StructureRow({ label, active, locked, showSwitch }) {
  return (
    <Box sx={{
      border: '1px solid rgba(2,6,23,0.08)',
      borderRadius: 1.5,
      p: 1.25,
      display: 'flex',
      alignItems: 'center',
      gap: 1.25,
      backgroundColor: '#FFFFFF'
    }}>
      <Box sx={{ flex: 1, fontSize: 14, color: '#0F172A' }}>{label}</Box>
      {active && <CheckCircleIcon color="success" fontSize="small" />}
      {showSwitch && <Switch size="small" defaultChecked />}
      {locked && <LockOutlinedIcon fontSize="small" sx={{ color: '#94A3B8' }} />}
      <IconButton size="small"><MoreVertIcon fontSize="small" /></IconButton>
    </Box>
  );
}

function UnitRow({ label }) {
  return (
    <Box sx={{
      border: '1px solid rgba(2,6,23,0.08)',
      borderRadius: 1.5,
      p: 1.25,
      display: 'flex',
      alignItems: 'center',
      gap: 1.25,
      backgroundColor: '#FFFFFF'
    }}>
      <Box sx={{ flex: 1, fontSize: 14, color: '#0F172A' }}>{label}</Box>
      <Button size="small" variant="contained" sx={{ textTransform: 'none', fontWeight: 600 }}>Yeni Ekle</Button>
    </Box>
  );
}
