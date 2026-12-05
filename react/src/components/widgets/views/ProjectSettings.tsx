import React, { useState, useEffect } from 'react';
import { 
    Box, Typography, TextField, MenuItem, 
    Button, Stack, Divider, Switch,
    Paper
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import LockIcon from '@mui/icons-material/Lock';
import PublicIcon from '@mui/icons-material/Public';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import { whiteSolidButton } from '../../css/sx';

import { ApplicationTheme, ProjectPriority, ProjectStatus } from "../../../types/auth";
import { MotionTextField } from '../../motion/MotionTextField';
import { useApplication } from '../../context/ApplicationContext';
import { useLanguage } from '../../context/LanguageContext';

interface ProjectSettingsProps {
    projectData: { id: string; name: string; iv: string, isPublic: boolean, priority: ProjectPriority, status: ProjectStatus };
    onSave: (updatedData: { 
        id: string; 
        name: string; 
        isPublic: boolean; 
        priority: ProjectPriority; 
        status: ProjectStatus;
        publicEncryptedKey?: string;
        publicKeyIv?: string;
    }) => void;
    onClose: () => void;
    onDelete: (id: string) => void;
}

const ProjectSettings: React.FC<ProjectSettingsProps> = ({ projectData, onSave, onClose, onDelete  }) => {
    const [name, setName] = useState(projectData.name);
    const [isPublic, setIsPublic] = useState(projectData.isPublic);
    const [priority, setPriority] = useState<ProjectPriority>(projectData.priority);
    const [status, setStatus] = useState<ProjectStatus>(projectData.status);

    const { currentTheme } = useApplication();
    const { t } = useLanguage();

    useEffect(() => {
        console.log(projectData.name)
        console.log(projectData.isPublic)
        console.log(projectData.priority)
        console.log(projectData.status)

        setName(projectData.name);
        setIsPublic(projectData.isPublic);
        setPriority(projectData.priority);
        setStatus(projectData.status);
    }, [projectData]);

    const handleSave = () => {
        onSave({
            id: projectData.id,
            name,
            isPublic,
            priority,
            status
        });
    };

    const handleDelete = () => {
        if (window.confirm(`${t.projectSettings.confirmDeletePrefix} "${name}" ${t.projectSettings.confirmDeleteSuffix}`)) {
            onDelete(projectData.id);
        }
    };

    return (
        <Box 
            sx={{ 
                maxWidth: '600px', 
                width: '100%', 
                p: 4,
                display: 'flex',
                flexDirection: 'column',
                gap: 4
            }}
        >
            <Typography variant="h4" sx={{ fontWeight: 800, letterSpacing: -1 }}>
                {t.projectSettings.title}
            </Typography>

            <Stack spacing={4}>
                <Box>
                    <TextField
                        fullWidth
                        label={t.projectSettings.nameLabel}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        color='secondary'
                        sx={{'& .MuiOutlinedInput-root': {
        borderRadius: '15px',}
                        }}
                            />
                </Box>

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>

                    <MotionTextField
    label={t.projectSettings.status}
    value={status}
    onChange={(val) => setStatus(val)}
    color='secondary'
    sx={{'& .MuiOutlinedInput-root': {
        borderRadius: '15px',}
                        }}
>
                        <MenuItem value={ProjectStatus.Planning} sx={{ gap: 1.5, py: 1, mx: 0.5, borderRadius: '10px', }}>{t.projectSettings.statusPlanning}</MenuItem>
                        <MenuItem value={ProjectStatus.Active} sx={{ gap: 1.5, py: 1, mt: 0.5, mx: 0.5, borderRadius: '10px', }}>{t.projectSettings.statusActive}</MenuItem>
                        <MenuItem value={ProjectStatus.Hold} sx={{ gap: 1.5, py: 1, mt: 0.5, mx: 0.5, borderRadius: '10px', }}>{t.projectSettings.statusHold}</MenuItem>
                        <MenuItem value={ProjectStatus.Completed} sx={{ gap: 1.5, py: 1, mt: 0.5, mx: 0.5, borderRadius: '10px', }}>{t.projectSettings.statusCompleted}</MenuItem>
                    </MotionTextField>

<MotionTextField
    label={t.projectSettings.priority}
    value={priority}
    onChange={(val) => setPriority(val)}
    color='secondary'
    sx={{'& .MuiOutlinedInput-root': {
        borderRadius: '15px',}
                        }}
>

                        <MenuItem value={ProjectPriority.Low} sx={{ gap: 1.5, py: 1, mx: 0.5, borderRadius: '10px', }}>{t.projectSettings.priorityLow}</MenuItem>
                        <MenuItem value={ProjectPriority.Medium} sx={{ gap: 1.5, py: 1, mt: 0.5, mx: 0.5, borderRadius: '10px', }}>{t.projectSettings.priorityMedium}</MenuItem>
                        <MenuItem value={ProjectPriority.High} sx={{ gap: 1.5, py: 1, mt: 0.5, mx: 0.5, borderRadius: '10px', }}>{t.projectSettings.priorityHigh}</MenuItem>
                    </MotionTextField>
                </Stack>

                <Paper sx={{ 
                    p: 2, 
                    borderRadius: '16px', 
                    bgcolor: 'rgba(255,255,255,0.03)', 
                    border: '1px solid rgba(255,255,255,0.08)',
                    backgroundImage: 'none'
                }}>
                    <Stack direction="row" alignItems="center" justifyContent="space-between">
                        <Stack direction="row" spacing={2} alignItems="center">
                            {isPublic ? <PublicIcon sx={{ color: '#4ade80' }} /> : <LockIcon sx={{ color: '#818cf8' }} />}
                            <Box>
                                <Typography variant="subtitle1" sx={{}}>
                                    {isPublic ? t.projectSettings.publicAccess : t.projectSettings.privateProject}
                                </Typography>
                                <Typography variant="caption" sx={{ color: currentTheme === ApplicationTheme.Dark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)' }}>
                                    {isPublic ? t.projectSettings.visibleToAll : t.projectSettings.onlyYouAndInvited}
                                </Typography>
                            </Box>
                        </Stack>
                        <Switch 
                            checked={isPublic}
                            onChange={(e) => setIsPublic(e.target.checked)}
                            color="primary"
                        />
                    </Stack>
                </Paper>

                <Divider sx={{ borderColor: 'rgba(255,255,255,0.05)' }} />

                <Box sx={{ 
                    p: 3, 
                    borderRadius: '16px', 
                    border: '1px solid rgba(244, 67, 54, 0.2)', 
                    bgcolor: 'rgba(244, 67, 54, 0.05)' 
                }}>
                    <Typography variant="h6" sx={{ color: '#ff5252', fontWeight: 700, mb: 1 }}>
                        {t.projectSettings.deletionTitle}
                    </Typography>
                    <Typography variant="body2" sx={{  mb: 2 }}>
                        {t.projectSettings.deletionWarning}
                    </Typography>
                    <Button 
                        variant="outlined" 
                        color="error" 
                        startIcon={<DeleteForeverIcon />}
                        onClick={handleDelete}
                        sx={{ 
                            borderRadius: '12px',
                            textTransform: 'none',
                            fontWeight: 600,
                            borderColor: 'rgba(244, 67, 54, 0.5)',
                            '&:hover': {
                                borderColor: '#ff5252',
                                bgcolor: 'rgba(244, 67, 54, 0.1)'
                            }
                        }}
                    >
                        {t.projectSettings.deleteProject}
                    </Button>
                </Box>

                <Stack direction="row" spacing={2} justifyContent="flex-end">
                    <Button 
                        onClick={onClose}
                        sx={{  }}
                    >
                        {t.common.cancel}
                    </Button>
                    <Button 
                        variant="contained" 
                        startIcon={<SaveIcon />}
                        onClick={handleSave}
                        sx={{ ...whiteSolidButton, px: 4 }}
                    >
                        {t.projectSettings.saveChanges}
                    </Button>
                </Stack>
            </Stack>
        </Box>
    );
};    

export default ProjectSettings;