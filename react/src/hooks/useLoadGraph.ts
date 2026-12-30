import $api from "../api/axios";
import { useApplication } from "../components/context/ApplicationContext";
import { useLanguage } from "../components/context/LanguageContext";
import { DCrypto } from "../services/cryptoService";
import type { FileItem } from "../types/auth";

interface LoadGraphProps {
    setAllFilesForGraph: React.Dispatch<React.SetStateAction<FileItem[]>>;
}

export const useLoadGraph = () => {
  const { masterKey, projects } = useApplication();
  const { t } = useLanguage();

  const LoadGlobalGraph = async ({ setAllFilesForGraph }: LoadGraphProps) => {
    if (!masterKey || projects.length === 0) return;
    
    try {
      const myExchangePrivateKey = await DCrypto.loadKeyFromStorage("exchange_private_key");
      const projectKeyring = new Map<string, CryptoKey>();
      await Promise.all(projects.map(async (p: any) => {
            try {
                const pKey = await DCrypto.unwrapProjectKey(p, masterKey, myExchangePrivateKey);
                projectKeyring.set(p.id, pKey);
            } catch {
                console.warn(`Не удалось подготовить ключ для проекта ${p.name}`);
            }
        }));

      const response = await $api.get<any[]>('/files/all');
      
      const decryptedFiles = await Promise.all(response.data.map(async f => {
        try {
           const pKey = projectKeyring.get(f.projectId);
           if (!pKey) {
              const legacyName = await DCrypto.decrypt(f.name, f.iv, masterKey);
              return { ...f, name: legacyName + " (Legacy)" };
           }
           const name = await DCrypto.decrypt(f.name, f.iv, pKey);
             const rawTags = f.tags || f.Tags || [];
                const decryptedTags = await Promise.all(rawTags.map(async (t: any) => {
                    try {
                        const dName = await DCrypto.decrypt(t.encryptedName || t.EncryptedName, t.iv || t.Iv, pKey);
                        return { ...t, decryptedName: dName };
                    } catch { return null; }
                }));

           return { 
                    ...f, 
                    name, 
                    links: f.links || [], 
                    tags: decryptedTags.filter(t => t !== null) 
                };
        } catch {
          return { ...f, name: t.common.error };
        }
      }));
      
      setAllFilesForGraph(decryptedFiles);
    } catch (e) {
      console.error("Ошибка загрузки глобального графа", e);
    }
  };
  return { LoadGlobalGraph };
};