import { useState } from 'react';
import {
  Paper,
  Typography,
  Button
} from '@mui/material';

import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';

import { AuthService } from '../../services/authService';

import { useNavigate } from 'react-router';
import { useApplication } from '../context/ApplicationContext';
import { useLanguage } from '../context/LanguageContext';
import { ApplicationTheme, PerformanceMode } from '../../types/auth';

function RegisterForm() {
    const navigate = useNavigate();
    const { t } = useLanguage();

    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPass, setConfirmPass] = useState('');
    const [error, setError] = useState('');

     const { currentTheme } = useApplication();

    const { initKeysForRegister, activateKeys } = useApplication();
    
    const handleRegister = async () => {
        setError('');

        if (!email || !password || !fullName) {
            setError(t.auth.fillAllFields);
            return;
        }
        if (password !== confirmPass) {
            setError(t.auth.passwordsMismatch);
            return;
        }

        try {
            const keys = await initKeysForRegister(password);

            await AuthService.register({
                email, password, fullName,

                signSalt: keys.salt,

                exchangePublicKey: keys.exchangePublicKey,
                encryptedExchangePrivateKey: keys.encryptedExchangePrivateKey,
                exchangeKeyIv: keys.exchangeKeyIv,
              
                theme: ApplicationTheme.Auto,
                mode: PerformanceMode.On,
            });

            await AuthService.login({ email, password });
            await activateKeys(keys.masterKey, keys.exchangePrivateKey);

            navigate('/editor');  
        } catch (err: any) {
            console.error(err);
            const data = err.response?.data;
            const identityMessage = Array.isArray(data)
                ? data.map((e: any) => e.description || e.code).filter(Boolean).join('. ')
                : null;
            setError(identityMessage || data?.message || t.auth.registerError);
        }
    };

  return (
    <Paper
      elevation={0}
      sx={{
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: 6,
        bgcolor: currentTheme === ApplicationTheme.Dark ? '#222222b5' : '#f5f5f5',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        width: '500px',
        p: 4,
        gap: 3,
        boxSizing: 'border-box'
      }}>

      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
        {t.auth.registerTitle}
      </Typography>

      <Box
        component="form"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          width: '100%'
        }}
        noValidate
        autoComplete="off"
      >
        <TextField 
            label={t.auth.email}
            color="secondary"
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
        />

        <TextField 
            label={t.auth.username}
            color="secondary"
            fullWidth
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
        />
        
        <TextField 
            label={t.auth.password}
            type="password" 
            color="secondary"
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
        />

        <TextField 
            label={t.auth.repeatPassword}
            type="password" 
            color="secondary"
            fullWidth
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            error={password !== confirmPass && confirmPass.length > 0}
        />
      </Box>

       {error && (
        <Typography color="error" variant="body2">
            {error}
        </Typography>
      )}

      <Button
        fullWidth
        variant='contained'
        onClick={handleRegister} 
        sx={{
            mt: 1,
            borderRadius: '12px',
            textTransform: 'none',
            border: '1px solid rgba(112, 112, 112, 0.3)',
            transition: '0.3s',
        }}
      >
        {t.auth.signUp}
      </Button>

    </Paper>
  )
}

export default RegisterForm