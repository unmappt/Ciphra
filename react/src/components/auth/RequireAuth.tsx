import { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useApplication } from '../context/ApplicationContext';
import { DCrypto } from '../../services/cryptoService';

interface RequireAuthProps {
    children: ReactNode;
}

export const RequireAuth = ({ children }: RequireAuthProps) => {
    const location = useLocation();
    const { masterKey, setMasterKey, logout } = useApplication();
    const token = localStorage.getItem('token');
    const [keyMissing, setKeyMissing] = useState(false);

    useEffect(() => {
        if (!token || masterKey) return;

        let cancelled = false;

        const restoreMasterKey = async () => {
            try {
                const savedMaster = await DCrypto.loadKeyFromStorage('master_key');
                if (cancelled) return;

                if (savedMaster) {
                    setMasterKey(savedMaster);
                } else {
                    logout();
                    setKeyMissing(true);
                }
            } catch {
                if (cancelled) return;
                logout();
                setKeyMissing(true);
            }
        };

        restoreMasterKey();

        return () => {
            cancelled = true;
        };
    }, [token, masterKey, setMasterKey, logout]);

    if (!token || keyMissing) {
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (!masterKey) {
        return null;
    }

    return children;
};