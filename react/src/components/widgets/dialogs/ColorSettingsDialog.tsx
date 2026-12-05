import { DialogTitle, DialogContent, DialogActions, Stack, Button, Typography, Box } from '@mui/material';
import { RgbaStringColorPicker } from 'react-colorful';
import { useApplication } from '../../context/ApplicationContext';
import { useLanguage } from '../../context/LanguageContext';
import { ToggleButtonGroup, ToggleButton, Divider } from '@mui/material';
import { whiteOutlinedButton, whiteSolidButton } from '../../css/sx';
import { UserService } from '../../../services/userService';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import SettingsBrightnessIcon from '@mui/icons-material/SettingsBrightness';
import { ApplicationTheme, PerformanceMode } from '../../../types/auth';
import type { Language } from '../../../libs/i18n';
import { MotionDialog } from '../../motion/MotionDialog';

import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

interface ColorSettingsDialogProps {
    open: boolean;
    onClose: () => void;
}

const DEFAULT_COLOR_1 = 'rgba(99, 102, 241, 0.3)';
const DEFAULT_COLOR_2 = 'rgba(169, 85, 247, 0.15)';

export const ColorSettingsDialog = ({ open, onClose }: ColorSettingsDialogProps) => {
    const { orbColors, setOrbColors, theme, setTheme, mode, setMode } = useApplication();
    const { language, setLanguage, t } = useLanguage();
    const [color1, color2] = orbColors;

    const handleLanguageChange = (
        _event: React.MouseEvent<HTMLElement>,
        newLang: Language | null,
    ) => {
        if (newLang !== null) {
            setLanguage(newLang);
        }
    };

    const handleApply = async () => {
        try {
            await UserService.updateColors(color1, color2);
            await UserService.updateTheme(theme);
            await UserService.updateMode(mode);
            onClose();
        } catch (e) {
            console.error("Не удалось сохранить цвета в БД", e);
        }
    };

    const handleThemeChange = (
        _event: React.MouseEvent<HTMLElement>,
        newTheme: ApplicationTheme | null,
    ) => {
        if (newTheme !== null) {
            setTheme(newTheme);
        }
    };

    const handleModeChange = (
        _event: React.MouseEvent<HTMLElement>,
        newMode: PerformanceMode | null,
    ) => {
        if (newMode !== null) {
            setMode(newMode);
        }
    };

    const handleReset = () => {
        setOrbColors([DEFAULT_COLOR_1, DEFAULT_COLOR_2]);
    };

    const handleClear = () => {
        setOrbColors(['rgba(126, 126, 126, 0)', 'rgba(126, 126, 126,0)']);
    };

    return (
        <MotionDialog 
                              open={open} 
                              onClose={onClose}
                              maxWidth="sm"
                          >  
        
            <DialogTitle sx={{ fontWeight: 800, textAlign: 'center', pt: 3 }}>
               {t.dialogs.siteSettings.title}
            </DialogTitle>
            
            <DialogContent>
                <Stack spacing={4} sx={{ mt: 1 }}>
                    <Box>
                        <Typography variant="subtitle2" sx={{ mb: 2, opacity: 0.6, fontWeight: 700, textAlign: 'center' }}>
                            {t.dialogs.siteSettings.languageSection}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <ToggleButtonGroup
                                value={language}
                                exclusive
                                onChange={handleLanguageChange}
                                sx={{
                                    borderRadius: '12px',
                                    p: 0.5,
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    '& .MuiToggleButton-root': {
                                        border: 'none',
                                        borderRadius: '10px !important',
                                        px: 3,
                                        mx: 0.5,
                                        gap: 1,
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        transition: '0.2s',
                                    }
                                }}
                            >
                                <ToggleButton value="ru">Русский</ToggleButton>
                                <ToggleButton value="en">English</ToggleButton>
                            </ToggleButtonGroup>
                        </Box>
                    </Box>

                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

                    <Box>
                        <Typography variant="subtitle2" sx={{ mb: 2, opacity: 0.6, fontWeight: 700, textAlign: 'center' }}>
                            {t.dialogs.siteSettings.colorMode}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <ToggleButtonGroup
                                value={theme}
                                exclusive
                                onChange={handleThemeChange}
                                sx={{
                                    borderRadius: '12px',
                                    p: 0.5,
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    '& .MuiToggleButton-root': {
                                        border: 'none',
                                        borderRadius: '10px !important',
                                        px: 3,
                                        mx: 0.5,
                                        gap: 1,
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        transition: '0.2s',
                                        '&.Mui-selected': {
                                        }
                                    }
                                }}
                            >
                                <ToggleButton value={ApplicationTheme.Light}>
                                    <LightModeIcon fontSize="small" /> {t.dialogs.siteSettings.light}
                                </ToggleButton>
                                <ToggleButton value={ApplicationTheme.Dark}>
                                    <DarkModeIcon fontSize="small" /> {t.dialogs.siteSettings.dark}
                                </ToggleButton>
                                <ToggleButton value={ApplicationTheme.Auto}>
                                    <SettingsBrightnessIcon fontSize="small" /> {t.dialogs.siteSettings.auto}
                                </ToggleButton>
                            </ToggleButtonGroup>
                        </Box>
                    </Box>

                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />
                    
                    <Box>
                        <Typography variant="subtitle2" sx={{ mb: 2, opacity: 0.6, fontWeight: 700, textAlign: 'center' }}>
                            {t.dialogs.siteSettings.blurAndAnimations}
                        </Typography>
                        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                            <ToggleButtonGroup
                                value={mode}
                                exclusive
                                onChange={handleModeChange}
                                sx={{
                                   
                                    borderRadius: '12px',
                                    p: 0.5,
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    '& .MuiToggleButton-root': {
                                        
                                        border: 'none',
                                        borderRadius: '10px !important',
                                        px: 3,
                                        mx: 0.5,
                                        gap: 1,
                                        textTransform: 'none',
                                        fontWeight: 600,
                                        transition: '0.2s',
                                        '&.Mui-selected': {
                                            
                                            
                                           
                                        }
                                    }
                                }}
                            >
                                <ToggleButton value={PerformanceMode.Off}>
                                    <AddIcon fontSize="small" /> {t.common.enable}
                                </ToggleButton>
                                <ToggleButton value={PerformanceMode.On}>
                                    <RemoveIcon fontSize="small" /> {t.common.disable}
                                </ToggleButton>
                            </ToggleButtonGroup>
                        </Box>
                    </Box>

                    <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

                    <Box>
                        <Typography variant="subtitle2" sx={{ mb: 3, opacity: 0.6, fontWeight: 700, textAlign: 'center' }}>
                            {t.dialogs.siteSettings.backgroundAccents}
                        </Typography>
                        <Stack direction="row" spacing={4} justifyContent="center">
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="caption" sx={{ mb: 1.5, display: 'block', fontWeight: 600 }}>{t.dialogs.siteSettings.topLeft}</Typography>
                                <RgbaStringColorPicker color={color1} onChange={(c) => setOrbColors([c, color2])} />
                            </Box>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="caption" sx={{ mb: 1.5, display: 'block', fontWeight: 600 }}>{t.dialogs.siteSettings.bottomRight}</Typography>
                                <RgbaStringColorPicker color={color2} onChange={(c) => setOrbColors([color1, c])} />
                            </Box>
                        </Stack>
                    </Box>

                </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 3, gap: 1 }}>
                <Button 
                    onClick={handleClear} 
                    variant="outlined" 
                    sx={{ ...whiteOutlinedButton, borderColor: 'rgba(255,77,77,0.5)', color: '#ff6b6b', '&:hover': { borderColor: '#ff4d4d' } }}
                >
                    {t.common.disable}
                </Button>
                
                <Box sx={{ flexGrow: 1 }} />

                <Button 
                    onClick={handleReset} 
                    variant="outlined" 
                    sx={whiteOutlinedButton}
                >
                    {t.common.reset}
                </Button>

                <Button 
                    onClick={handleApply} 
                    variant="contained" 
                    sx={whiteSolidButton}
                >
                    {t.common.apply}
                </Button>
            </DialogActions>
        </MotionDialog>
    );
};