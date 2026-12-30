import { useState } from "react";
import { Button, DialogActions, DialogContent, DialogContentText, DialogTitle, TextField, Typography } from "@mui/material";
import { MotionDialog } from "../../motion/MotionDialog";
import { whiteOutlinedButton, whiteSolidButton } from "../../css/sx";
import { useApplication } from "../../context/ApplicationContext";
import { useLanguage } from "../../context/LanguageContext";
import { DCrypto } from "../../../services/cryptoService";
import { ProjectService } from "../../../services/projectService";

interface CreateProjectDialogProps {
    handleCloseDialog: () => void;
    onProjectSelect: (id: string) => void;
    openDialog: boolean;
}

function CreateProjectDialog({ handleCloseDialog, onProjectSelect, openDialog }: CreateProjectDialogProps) {

    const { masterKey, refreshProjects } = useApplication();
    const { t } = useLanguage();
    const [error, setError] = useState("");

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();
            setError("");
            const formData = new FormData(event.currentTarget);
            const projectName = (formData.get('projectName') as string)?.trim();

            if (!projectName) {
                setError(t.dialogs.createProject.label);
                return;
            }
            if (!masterKey) {
                console.warn("CreateProjectDialog: masterKey is null");
                setError("Ключ шифрования не найден в браузере. Выйдите и войдите заново.");
                return;
            }

            try {
                const projectKey = await DCrypto.generateProjectKey();
                const rawProjectKey = await DCrypto.exportProjectKey(projectKey);
    
                const encryptedName = await DCrypto.encrypt(projectName, projectKey);
    
                const wrappedKey = await DCrypto.encrypt(rawProjectKey, masterKey);
    
                const newProject = await ProjectService.createProject({
                    name: encryptedName.content,  
                    iv: encryptedName.iv, 
                    encryptedProjectKey: wrappedKey.content,
                    projectKeyIv: wrappedKey.iv
                });
                
                await refreshProjects(); 
                onProjectSelect(newProject.id); 
                handleCloseDialog();
            } catch (err: any) {
                console.error("Ошибка создания проекта:", err);
                const msg = err?.response?.data;
                setError(typeof msg === 'string' ? msg : (msg?.title || msg?.message || err?.message || t.common.error));
            }
      };

    return(
        <MotionDialog 
                      open={openDialog} 
                      onClose={handleCloseDialog}
                      maxWidth="sm"
                      fullWidth
                  >  
          
          <DialogTitle sx={{ fontWeight: 600, fontSize: '1.2rem' }}>
    {t.dialogs.createProject.title}
  </DialogTitle>
        <DialogContent>
             <DialogContentText sx={{ mb: 2 }}>
      {t.dialogs.createProject.description}
    </DialogContentText>
          <form onSubmit={handleSubmit} id="create-project-form">
            <TextField
        autoFocus
        margin="dense"
        id="project-name"
        name="projectName"
        label={t.dialogs.createProject.label}
        type="text"
        fullWidth
       color='secondary'     />
            {error && (
              <Typography color="error" variant="body2" sx={{ mt: 1 }}>
                {error}
              </Typography>
            )}
          </form>
        </DialogContent>
        <DialogActions>
          <Button 
      onClick={handleCloseDialog}
      variant="outlined"
      sx={{ 
        ...whiteOutlinedButton,
         m: 1,
        px: 3
      }}
    >{t.common.cancel}
    </Button>
          <Button 
      type="submit" 
      form="create-project-form"
      variant="contained"
      sx={{
    ...whiteSolidButton,
    m: 1,
    px: 3
}}
    >
      {t.common.create}
    </Button>
        </DialogActions>
      </MotionDialog>
    );
}

export default CreateProjectDialog;