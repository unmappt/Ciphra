import { Paper, Typography, Button, Box } from '@mui/material';
import { useNavigate } from 'react-router';
import { useApplication } from '../context/ApplicationContext';
import { useLanguage } from '../context/LanguageContext';
import { ApplicationTheme } from '../../types/auth';
import { CiphraLogo } from '../common/CiphraLogo';

interface AuthLayoutProps {
    text: string;
    buttonLabel: string;
    navigateTo: string;
    buttonWidth?: string;
}

const AuthLayout = ({ text, buttonLabel, navigateTo }: AuthLayoutProps) => {
    const navigate = useNavigate();
    const { currentTheme } = useApplication();
    const { language, setLanguage } = useLanguage();
    return (
        <>
            <Box
                sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    m: 3,
                    px: 2.25,
                    py: 1.4,
                    borderRadius: 4,
                    border: currentTheme === ApplicationTheme.Dark
                        ? '1px solid rgba(255, 255, 255, 0.08)'
                        : '1px solid rgba(0, 0, 0, 0.08)',
                    bgcolor: currentTheme === ApplicationTheme.Dark ? '#222222b5' : '#f5f5f5',
                    display: 'flex',
                    alignItems: 'center',
                }}
            >
                <CiphraLogo
                    size="md"
                    color={currentTheme === ApplicationTheme.Dark ? '#ffffff' : '#111111'}
                    onClick={() => navigate('/')}
                />
            </Box>
            <Paper
            elevation={0}
            sx={{
                position: 'absolute',
                top: 0,
                right: 0,
                m: 3,
                border: '1px solid rgba(255, 255, 255, 0.08)',
                borderRadius: 6,
                bgcolor: currentTheme === ApplicationTheme.Dark ? '#222222b5' : '#f5f5f5',
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                pl: 3,
                pr: 3,
                p: 2,
                gap: 3,
                boxSizing: 'border-box'
            }}
        >
            <Typography sx={{ }}>{text}</Typography>
            <Button
                fullWidth
                variant='contained'
                onClick={() => navigate(navigateTo)}
                sx={{
                    width: "170px",
                    borderRadius: '12px',
                    textTransform: 'none',
                    border: '1px solid rgba(112, 112, 112, 0.3)',
                    transition: '0.3s',
                }}
            >
                {buttonLabel}
            </Button>
            <Button
                variant='outlined'
                onClick={() => setLanguage(language === 'ru' ? 'en' : 'ru')}
                sx={{
                    minWidth: '64px',
                    borderRadius: '12px',
                    textTransform: 'none',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: '0.75rem',
                    borderColor: currentTheme === ApplicationTheme.Dark
                        ? 'rgba(255, 255, 255, 0.2)'
                        : 'rgba(0, 0, 0, 0.2)',
                    color: currentTheme === ApplicationTheme.Dark ? '#ffffff' : '#111111',
                }}
            >
                {language === 'ru' ? 'RU / EN' : 'EN / RU'}
            </Button>
        </Paper>
        </>
    );
};

export default AuthLayout;