import { useState } from 'react';
import { 
  Box, Typography, Avatar, Paper, Stack, 
  Button, Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  DialogActions,
  CircularProgress,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import PersonIcon from '@mui/icons-material/Person';
import ShieldIcon from '@mui/icons-material/Shield';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useNavigate } from 'react-router';

import AnimatedPage from '../components/motion/AnimatedPage';
import { useApplication } from '../components/context/ApplicationContext';
import { useLanguage } from '../components/context/LanguageContext';
import { textFieldStyle, whiteSolidButton } from '../components/css/sx';
import { UserService } from '../services/userService';
import { ApplicationTheme } from '../types/auth';

type EditMode = 'name' | 'email' | 'password' | null;

function UserPage() {
  const navigate = useNavigate();

  const { userData } = useApplication();
  const [loading, setLoading] = useState(false);

  const [editMode, setEditMode] = useState<EditMode>(null);
  const [inputValue, setInputValue] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { orbColors, currentTheme } = useApplication();

  const { refreshUserData } = useApplication();
  const { t } = useLanguage();

  const handleOpenEdit = (mode: EditMode, currentVal: string = '') => {
    setEditMode(mode);
    setInputValue(mode === 'password' ? '' : currentVal);
    setConfirmPassword('');
  };

  const handleClose = () => {
    setEditMode(null);
    setLoading(false);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      console.log(`Сохранение для ${editMode}:`, inputValue);
      if(editMode == 'name'){
        UserService.changeName({ newName: inputValue });
      }
      else if(editMode == 'email'){
        UserService.changeEmail({ newEmail: inputValue });
      }
      else if(editMode == 'password'){
         await new Promise(res => setTimeout(res, 1000));
      }

      await refreshUserData();
      handleClose();
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  const DeleteUser = async () => {
    if(window.confirm(t.userProfile.confirmDeleteAccount)){
      try {
        await UserService.deleteAccount();
        navigate('/login');
      } catch (e) {
        console.error(e);
        alert(t.userProfile.deleteAccountError);
      }
    }
  }

  const sectionStyle = {
    p: 3,
    borderRadius: 4,
    bgcolor: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.08)',
    mb: 3
  };

  return (
    <AnimatedPage>
      <Box className='mainContainer' sx={{ overflowY: 'auto', py: 5 }}>
        <Paper elevation={1} variant='solid' sx={{width: "600px", background: currentTheme === ApplicationTheme.Dark ? '' : '#f5f5f5', padding: "20px", borderRadius: "20px"}}>
          
          <Button 
            startIcon={<ArrowBackIcon />} 
            onClick={() => navigate('/editor')}
            sx={{  mb: 4, textTransform: 'none' }}
          >
            {t.userProfile.backToEditor}
          </Button>

          <Stack alignItems="center" spacing={2} sx={{ mb: 6 }}>
            <Avatar sx={{ width: 100, height: 100, fontSize: '2rem' }}>
              {userData.fullName.toUpperCase().substring(0, 2)}
            </Avatar>
            <Box textAlign="center">
              <Typography variant="h5" fontWeight={700}>{userData.fullName}</Typography>
              <Typography variant="body2">{userData.email}</Typography>
            </Box>
          </Stack>

          <Typography variant="overline" sx={{ ml: 1 }}>{t.userProfile.personalData}</Typography>
          <Paper elevation={0} sx={sectionStyle}>
            <Stack spacing={3}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={2} alignItems="center">
                  <PersonIcon sx={{  }} />
                  <Box>
                    <Typography variant="caption" color='secondary'>{t.userProfile.name}</Typography>
                    <Typography variant="body1">{userData.fullName}</Typography>
                  </Box>
                </Stack>
                <Button onClick={() => handleOpenEdit('name', userData.fullName)} size="small" sx={{ color: orbColors[0].replace(/[\d.]+\)$/g, '1)'), textTransform: 'none' }}>{t.userProfile.edit}</Button>
              </Stack>
              
              <Divider sx={{ bgcolor: 'rgba(255,255,255,0.05)' }} />

              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={2} alignItems="center">
                  <EmailIcon sx={{ }} />
                  <Box>
                    <Typography variant="caption" color='secondary'>{t.userProfile.email}</Typography>
                    <Typography variant="body1">{userData.email}</Typography>
                  </Box>
                </Stack>
                <Button onClick={() => handleOpenEdit('email', userData.email)} size="small" sx={{ color: orbColors[0].replace(/[\d.]+\)$/g, '1)'), textTransform: 'none' }}>{t.userProfile.edit}</Button>
              </Stack>
            </Stack>
          </Paper>

          <Typography variant="overline" sx={{ ml: 1 }}>{t.userProfile.security}</Typography>
          <Paper elevation={0} sx={sectionStyle}>
            <Stack spacing={3}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Stack direction="row" spacing={2} alignItems="center">
                  <ShieldIcon sx={{ }} />
                  <Box>
                    <Typography variant="body1">{t.userProfile.password}</Typography>
                    <Typography variant="caption"></Typography>
                  </Box>
                </Stack>
                <Button onClick={() => handleOpenEdit('password')} size="small" sx={{ color: orbColors[0].replace(/[\d.]+\)$/g, '1)'), textTransform: 'none' }}>{t.userProfile.change}</Button>
              </Stack>
            </Stack>
          </Paper>

          <Dialog 
            open={Boolean(editMode)} 
            onClose={handleClose}
            color='secondary'
            PaperProps={{
              variant: 'DialogBlur',
            }}
          >
            <DialogTitle sx={{ fontWeight: 700 }}>
              {editMode === 'name' && t.userProfile.editName}
              {editMode === 'email' && t.userProfile.editEmail}
              {editMode === 'password' && t.userProfile.changePassword}
            </DialogTitle>
            <DialogContent>
              <Stack spacing={2} sx={{ mt: 1 }}>
                <TextField
                  autoFocus
                  fullWidth
                  label={editMode === 'password' ? t.userProfile.newPassword : t.userProfile.newValue}
                  type={editMode === 'password' ? 'password' : 'text'}
                  variant="outlined"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  sx={textFieldStyle}
                  disabled={loading}
                />
                {editMode === 'password' && (
                  <TextField
                    fullWidth
                    label={t.userProfile.confirmPassword}
                    type="password"
                    variant="outlined"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    sx={textFieldStyle}
                    disabled={loading}
                    error={inputValue !== confirmPassword && confirmPassword.length > 0}
                  />
                )}
              </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2 }}>
              <Button onClick={handleClose} sx={{  textTransform: 'none' }}>
                {t.common.cancel}
              </Button>
              <Button 
                onClick={handleSave} 
                variant="contained" 
                disabled={loading || !inputValue || (editMode === 'password' && inputValue !== confirmPassword)}
                sx={{ ...whiteSolidButton, minWidth: '100px' }}
              >
                {loading ? <CircularProgress size={20} color="inherit" /> : t.common.save}
              </Button>
            </DialogActions>
          </Dialog>

          <Box sx={{ mt: 6, textAlign: 'center' }}>
            <Button color="error" onClick={DeleteUser} sx={{ textTransform: 'none', opacity: 0.6, '&:hover': { opacity: 1 } }}>
              {t.userProfile.deleteAccount}
            </Button>
          </Box>

        </Paper>
      </Box>
    </AnimatedPage>
  );
}

export default UserPage;