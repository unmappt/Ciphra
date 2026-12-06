import { useMemo, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { Box, Button, Dialog, IconButton, Stack, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AccountTreeIcon from '@mui/icons-material/AccountTree';
import CloseIcon from '@mui/icons-material/Close';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PublicIcon from '@mui/icons-material/Public';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import {
  ApplicationTheme,
  PerformanceMode,
  ProjectPriority,
  ProjectStatus,
  type FileItem,
} from '../../../types/auth';
import { useApplication } from '../../context/ApplicationContext';
import { useLanguage } from '../../context/LanguageContext';
import { CiphraLogoMark } from '../../common/CiphraLogo';
import CreateProjectDialog from '../dialogs/CreateProjectDialog';
import CreateElementDialog from '../dialogs/CreateElementDialog';
import GraphView from '../../special components/GraphView';
import { useLoadGraph } from '../../../hooks/useLoadGraph';

interface StartedSkeletonProps {
  panelVariants: Variants;
  primaryGlow: string;
  onProjectSelect?: (id: string) => void;
  onFileSelect: (fileId: string) => void;
  readOnly?: boolean;
}

const viewContainerVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.28,
      ease: [0.22, 1, 0.36, 1],
      staggerChildren: 0.055,
      delayChildren: 0.03,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: {
      duration: 0.16,
      ease: [0.4, 0, 1, 1],
    },
  },
};

const staggerItemVariants: Variants = {
  hidden: { opacity: 0, y: 12, scale: 0.985 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.32,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const logoVariants: Variants = {
  hidden: { opacity: 0, scale: 0.86, y: 10 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 320,
      damping: 24,
    },
  },
};

function StartedSkeleton({
  panelVariants,
  primaryGlow,
  onProjectSelect,
  onFileSelect,
  readOnly = false,
}: StartedSkeletonProps) {
  const {
    currentTheme,
    mode,
    projects,
    projectFiles,
    currentProjectId,
    projectData,
    userData,
  } = useApplication();
  const { t, language } = useLanguage();
  const { LoadGlobalGraph } = useLoadGraph();

  const [openCreateProjectDialog, setOpenCreateProjectDialog] = useState(false);
  const [openCreateNoteDialog, setOpenCreateNoteDialog] = useState(false);
  const [createParentId, setCreateParentId] = useState<string | null>(null);
  const [, setExpanded] = useState<string[]>([]);
  const [showGraph, setShowGraph] = useState(false);
  const [allFilesForGraph, setAllFilesForGraph] = useState<FileItem[]>([]);

  const isDark = currentTheme === ApplicationTheme.Dark;
  const enhancedMotion = mode === PerformanceMode.Off;
  const inProject = Boolean(currentProjectId);

  const notes = useMemo(() => projectFiles.filter((f) => !f.isFolder), [projectFiles]);

  const folderNamesById = useMemo(
    () => new Map(projectFiles.filter((f) => f.isFolder).map((f) => [f.id, f.name])),
    [projectFiles],
  );

  const hasItems = inProject ? notes.length > 0 : projects.length > 0;
  const viewKey = inProject
    ? `project-${currentProjectId}-${hasItems ? 'grid' : 'empty'}`
    : `workspace-${hasItems ? 'grid' : 'empty'}`;

  const handleCardPointerMove = (event: ReactPointerEvent<HTMLElement>) => {
    if (!enhancedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
  };

  const formatCount = (count: number, kind: 'project' | 'note') => {
    if (language === 'ru') {
      const mod10 = count % 10;
      const mod100 = count % 100;
      if (mod10 === 1 && mod100 !== 11) {
        return `${count} ${kind === 'project' ? t.emptyState.projectSingular : t.emptyState.noteSingular}`;
      }
      if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
        return `${count} ${kind === 'project' ? t.emptyState.projectFew : t.emptyState.noteFew}`;
      }
      return `${count} ${kind === 'project' ? t.emptyState.projectMany : t.emptyState.noteMany}`;
    }
    if (count === 1) {
      return `${count} ${kind === 'project' ? t.emptyState.projectSingular : t.emptyState.noteSingular}`;
    }
    return `${count} ${kind === 'project' ? t.emptyState.projectMany : t.emptyState.noteMany}`;
  };

  const getStatusBadge = (status: ProjectStatus) => {
    switch (status) {
      case ProjectStatus.Planning:
        return {
          label: t.projectSettings.statusPlanning,
          bg: isDark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(14, 165, 233, 0.14)',
          color: isDark ? '#7dd3fc' : '#0369a1',
        };
      case ProjectStatus.Active:
        return {
          label: t.projectSettings.statusActive,
          bg: isDark ? 'rgba(52, 211, 153, 0.14)' : 'rgba(16, 185, 129, 0.14)',
          color: isDark ? '#6ee7b7' : '#047857',
        };
      case ProjectStatus.Hold:
        return {
          label: t.projectSettings.statusHold,
          bg: isDark ? 'rgba(251, 191, 36, 0.14)' : 'rgba(245, 158, 11, 0.16)',
          color: isDark ? '#fcd34d' : '#b45309',
        };
      case ProjectStatus.Completed:
        return {
          label: t.projectSettings.statusCompleted,
          bg: isDark ? 'rgba(167, 139, 250, 0.14)' : 'rgba(139, 92, 246, 0.14)',
          color: isDark ? '#c4b5fd' : '#6d28d9',
        };
      default:
        return {
          label: status,
          bg: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)',
          color: isDark ? '#d4d4d8' : '#3f3f46',
        };
    }
  };

  const getPriorityLabel = (priority: ProjectPriority) => {
    switch (priority) {
      case ProjectPriority.Low:
        return t.projectSettings.priorityLow;
      case ProjectPriority.Medium:
        return t.projectSettings.priorityMedium;
      case ProjectPriority.High:
        return t.projectSettings.priorityHigh;
      default:
        return priority;
    }
  };

  const getFileIcon = (extension: string) => {
    const ext = extension.toLowerCase();
    if (ext === '.md') return <DescriptionIcon sx={{ fontSize: 16, opacity: 0.78 }} />;
    if (['.png', '.jpg', '.jpeg', '.webp', '.gif'].includes(ext)) {
      return <ImageIcon sx={{ fontSize: 16, opacity: 0.78 }} />;
    }
    return <InsertDriveFileIcon sx={{ fontSize: 16, opacity: 0.78 }} />;
  };

  const handleOpenGraph = () => {
    if (!inProject) {
      LoadGlobalGraph({ setAllFilesForGraph });
    }
    setShowGraph(true);
  };

  const borderColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
  const hoverBorderColor = isDark ? 'rgba(255, 255, 255, 0.24)' : 'rgba(0, 0, 0, 0.24)';
  const surfaceBg = isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(0, 0, 0, 0.03)';
  const hoverSurfaceBg = isDark ? 'rgba(255, 255, 255, 0.065)' : 'rgba(0, 0, 0, 0.055)';
  const mutedText = isDark ? 'rgba(255, 255, 255, 0.56)' : 'rgba(0, 0, 0, 0.58)';
  const subtleText = isDark ? 'rgba(255, 255, 255, 0.42)' : 'rgba(0, 0, 0, 0.45)';
  const fgColor = isDark ? '#ffffff' : '#09090b';

  const glowAnimation = `
    @keyframes borderPulse {
      0% { box-shadow: inset 0 0 30px rgba(255,255,255,0.02); }
      50% { box-shadow: inset 0 0 60px var(--glow-color); }
      100% { box-shadow: inset 0 0 30px rgba(255,255,255,0.02); }
    }
    @keyframes statusDotPulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.42; transform: scale(0.76); }
    }
    @keyframes logoFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }
  `;

  const canCreatePrimary = (!inProject && Boolean(onProjectSelect)) || (inProject && !readOnly);
  const canShowGraph = !readOnly && (projects.length > 0 || projectFiles.length > 0);

  return (
    <motion.div
      key={enhancedMotion ? 'empty-state' : undefined}
      variants={enhancedMotion ? panelVariants : undefined}
      initial={enhancedMotion ? 'initial' : undefined}
      animate={enhancedMotion ? 'animate' : undefined}
      exit={enhancedMotion ? 'exit' : undefined}
      style={{ width: '100%', height: '100%' }}
    >
      <Box
        sx={{
          height: '100%',
          width: '100%',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          pt: '84px',
          pb: '32px',
          px: { xs: 2.5, sm: 5 },
          borderRadius: 3,
          '--glow-color': primaryGlow,
          animation: enhancedMotion ? 'borderPulse 8s infinite ease-in-out' : 'none',
          color: fgColor,
        }}
      >
        <style>{glowAnimation}</style>

        <AnimatePresence mode="wait">
          {!hasItems ? (
            <motion.div
              key={viewKey}
              variants={viewContainerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{ width: '100%', maxWidth: 480 }}
            >
              <Stack alignItems="center" textAlign="center" sx={{ width: '100%' }}>
                <motion.div variants={logoVariants} whileHover={{ scale: 1.06 }}>
                  <Box
                    sx={{
                      width: 56,
                      height: 50,
                      borderRadius: '14px',
                      border: `1px solid ${borderColor}`,
                      bgcolor: surfaceBg,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      mb: 2.5,
                      animation: enhancedMotion ? 'logoFloat 5.5s ease-in-out infinite' : 'none',
                      boxShadow: isDark
                        ? '0 0 32px rgba(255, 255, 255, 0.06)'
                        : '0 8px 24px rgba(0, 0, 0, 0.06)',
                    }}
                  >
                    <CiphraLogoMark width={28} height={24} />
                  </Box>
                </motion.div>

                <motion.div variants={staggerItemVariants}>
                  <Box
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 1.25,
                      px: 1.75,
                      py: 0.6,
                      borderRadius: '999px',
                      border: `1px solid ${borderColor}`,
                      bgcolor: surfaceBg,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '11.5px',
                      letterSpacing: '0.06em',
                      color: isDark ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.75)',
                      mb: 2,
                    }}
                  >
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        bgcolor: isDark ? '#ffffff' : '#18181b',
                        boxShadow: isDark ? '0 0 8px rgba(255,255,255,0.85)' : 'none',
                        animation: 'statusDotPulse 2s ease-in-out infinite',
                      }}
                    />
                    <span>
                      {inProject ? `${projectData.name} · AES-256-GCM` : t.emptyState.badgeReady}
                    </span>
                  </Box>
                </motion.div>

                <motion.div variants={staggerItemVariants}>
                  <Typography
                    variant="h5"
                    sx={{
                      fontWeight: 600,
                      letterSpacing: '-0.02em',
                      mb: 1,
                    }}
                  >
                    {inProject ? t.emptyState.noNotesTitle : t.emptyState.noProjectsTitle}
                  </Typography>
                </motion.div>

                <motion.div variants={staggerItemVariants}>
                  <Typography variant="body2" sx={{ color: mutedText, maxWidth: 400 }}>
                    {inProject ? t.emptyState.noNotesSubtitle : t.emptyState.noProjectsSubtitle}
                  </Typography>
                </motion.div>

                {(canCreatePrimary || canShowGraph) && (
                  <motion.div variants={staggerItemVariants}>
                    <Stack
                      direction="row"
                      spacing={1.5}
                      flexWrap="wrap"
                      justifyContent="center"
                      sx={{ mt: 3 }}
                    >
                      {canCreatePrimary && (
                        <motion.div
                          whileHover={{ y: -1.5, scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                        >
                          <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={() => {
                              if (inProject) {
                                setCreateParentId(null);
                                setOpenCreateNoteDialog(true);
                              } else {
                                setOpenCreateProjectDialog(true);
                              }
                            }}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 600,
                              borderRadius: '10px',
                              px: 2.5,
                              py: 1,
                              bgcolor: isDark ? '#ffffff' : '#18181b',
                              color: isDark ? '#09090b' : '#ffffff',
                              boxShadow: 'none',
                              '&:hover': {
                                bgcolor: isDark ? '#e4e4e7' : '#27272a',
                                boxShadow: 'none',
                              },
                            }}
                          >
                            {inProject ? t.emptyState.createNoteCta : t.emptyState.createProjectCta}
                          </Button>
                        </motion.div>
                      )}

                      {canShowGraph && (
                        <motion.div
                          whileHover={{ y: -1.5, scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                          transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                        >
                          <Button
                            variant="outlined"
                            startIcon={<AccountTreeIcon />}
                            onClick={handleOpenGraph}
                            sx={{
                              textTransform: 'none',
                              fontWeight: 500,
                              borderRadius: '10px',
                              px: 2.25,
                              py: 1,
                              borderColor,
                              color: fgColor,
                              bgcolor: surfaceBg,
                              '&:hover': {
                                borderColor: hoverBorderColor,
                                bgcolor: hoverSurfaceBg,
                              },
                            }}
                          >
                            {t.emptyState.openGraph}
                          </Button>
                        </motion.div>
                      )}
                    </Stack>
                  </motion.div>
                )}

                <motion.div variants={staggerItemVariants} style={{ width: '100%' }}>
                  <Box
                    sx={{
                      mt: 4,
                      pt: 2.5,
                      width: '100%',
                      borderTop: `1px solid ${borderColor}`,
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: 2.5,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '12px',
                      color: subtleText,
                    }}
                  >
                    <span>
                      <Box component="span" sx={{ color: fgColor, opacity: 0.8 }}>
                        ⌘S
                      </Box>{' '}
                      {t.emptyState.hintSave}
                    </span>
                    <span>{t.emptyState.hintLink}</span>
                    <span>{t.emptyState.hintTag}</span>
                    <span>{t.emptyState.hintLatex}</span>
                  </Box>
                </motion.div>
              </Stack>
            </motion.div>
          ) : (
            <motion.div
              key={viewKey}
              variants={viewContainerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              style={{ width: '100%', maxWidth: 760 }}
            >
              <motion.div variants={staggerItemVariants}>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                    mb: 2.5,
                  }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
                    <CiphraLogoMark width={20} height={18} />
                    <Typography
                      sx={{
                        fontWeight: 600,
                        fontSize: '1.05rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {inProject
                        ? projectData.name
                        : `${t.emptyState.workspaceTitle} · ${userData.fullName}`}
                    </Typography>
                  </Stack>

                  <Box
                    sx={{
                      px: 1.5,
                      py: 0.4,
                      borderRadius: '999px',
                      border: `1px solid ${borderColor}`,
                      bgcolor: surfaceBg,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: '12px',
                      color: mutedText,
                    }}
                  >
                    {inProject
                      ? `${formatCount(notes.length, 'note')} · E2EE`
                      : `${formatCount(projects.length, 'project')} · E2EE`}
                  </Box>
                </Box>
              </motion.div>

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' },
                  gap: 1.5,
                }}
              >
                {!inProject
                  ? projects.map((project) => {
                      const statusBadge = getStatusBadge(project.status);
                      return (
                        <motion.div
                          key={project.id}
                          variants={staggerItemVariants}
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.985 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                          style={{ width: '100%' }}
                        >
                          <Box
                            component="button"
                            type="button"
                            onClick={() => onProjectSelect?.(project.id)}
                            onPointerMove={handleCardPointerMove}
                            sx={{
                              position: 'relative',
                              overflow: 'hidden',
                              width: '100%',
                              height: '100%',
                              textAlign: 'left',
                              p: 2,
                              borderRadius: '12px',
                              border: `1px solid ${borderColor}`,
                              bgcolor: surfaceBg,
                              color: fgColor,
                              cursor: 'pointer',
                              transition: 'background-color 150ms ease, border-color 150ms ease',
                              fontFamily: 'inherit',
                              '&::before': enhancedMotion
                                ? {
                                    content: '""',
                                    position: 'absolute',
                                    inset: 0,
                                    pointerEvents: 'none',
                                    opacity: 0,
                                    transition: 'opacity 180ms ease',
                                    background: isDark
                                      ? 'radial-gradient(220px circle at var(--mx, -200px) var(--my, -200px), rgba(255,255,255,0.09), transparent 70%)'
                                      : 'radial-gradient(220px circle at var(--mx, -200px) var(--my, -200px), rgba(0,0,0,0.06), transparent 70%)',
                                  }
                                : undefined,
                              '&:hover': {
                                bgcolor: hoverSurfaceBg,
                                borderColor: hoverBorderColor,
                                '&::before': enhancedMotion ? { opacity: 1 } : undefined,
                              },
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 1.25,
                              }}
                            >
                              <Typography
                                sx={{
                                  fontWeight: 600,
                                  fontSize: '0.9rem',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {project.name}
                              </Typography>
                              <Box
                                component="span"
                                sx={{
                                  px: 1,
                                  py: 0.25,
                                  borderRadius: '6px',
                                  fontSize: '11.5px',
                                  fontWeight: 500,
                                  flexShrink: 0,
                                  bgcolor: statusBadge.bg,
                                  color: statusBadge.color,
                                }}
                              >
                                {statusBadge.label}
                              </Box>
                            </Box>

                            <Box
                              sx={{
                                mt: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 1,
                                fontSize: '12px',
                                color: mutedText,
                              }}
                            >
                              <Stack direction="row" spacing={0.75} alignItems="center">
                                {project.isPublic ? (
                                  <PublicIcon sx={{ fontSize: 14 }} />
                                ) : (
                                  <LockOutlinedIcon sx={{ fontSize: 14 }} />
                                )}
                                <span>
                                  {project.isPublic
                                    ? t.emptyState.publicBadge
                                    : t.emptyState.privateBadge}
                                </span>
                              </Stack>
                              <span>{getPriorityLabel(project.priority)}</span>
                            </Box>
                          </Box>
                        </motion.div>
                      );
                    })
                  : notes.map((note) => {
                      const parentName = note.parentId
                        ? folderNamesById.get(note.parentId) || t.emptyState.projectRoot
                        : t.emptyState.projectRoot;
                      const visibleTags = (note.tags || [])
                        .filter((tag) => Boolean(tag.decryptedName))
                        .slice(0, 2);

                      return (
                        <motion.div
                          key={note.id}
                          variants={staggerItemVariants}
                          whileHover={{ y: -2, scale: 1.01 }}
                          whileTap={{ scale: 0.985 }}
                          transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                          style={{ width: '100%' }}
                        >
                          <Box
                            component="button"
                            type="button"
                            onClick={() => onFileSelect(note.id)}
                            onPointerMove={handleCardPointerMove}
                            sx={{
                              position: 'relative',
                              overflow: 'hidden',
                              width: '100%',
                              height: '100%',
                              textAlign: 'left',
                              p: 2,
                              borderRadius: '12px',
                              border: `1px solid ${borderColor}`,
                              bgcolor: surfaceBg,
                              color: fgColor,
                              cursor: 'pointer',
                              transition: 'background-color 150ms ease, border-color 150ms ease',
                              fontFamily: 'inherit',
                              '&::before': enhancedMotion
                                ? {
                                    content: '""',
                                    position: 'absolute',
                                    inset: 0,
                                    pointerEvents: 'none',
                                    opacity: 0,
                                    transition: 'opacity 180ms ease',
                                    background: isDark
                                      ? 'radial-gradient(220px circle at var(--mx, -200px) var(--my, -200px), rgba(255,255,255,0.09), transparent 70%)'
                                      : 'radial-gradient(220px circle at var(--mx, -200px) var(--my, -200px), rgba(0,0,0,0.06), transparent 70%)',
                                  }
                                : undefined,
                              '&:hover': {
                                bgcolor: hoverSurfaceBg,
                                borderColor: hoverBorderColor,
                                '&::before': enhancedMotion ? { opacity: 1 } : undefined,
                              },
                            }}
                          >
                            <Box
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 1.25,
                              }}
                            >
                              <Stack
                                direction="row"
                                spacing={1}
                                alignItems="center"
                                sx={{ minWidth: 0 }}
                              >
                                {getFileIcon(note.extension || '.md')}
                                <Typography
                                  sx={{
                                    fontWeight: 600,
                                    fontSize: '0.9rem',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {note.name}
                                </Typography>
                              </Stack>
                              <Box
                                component="span"
                                sx={{
                                  px: 0.9,
                                  py: 0.2,
                                  borderRadius: '6px',
                                  fontFamily: "'JetBrains Mono', monospace",
                                  fontSize: '11px',
                                  flexShrink: 0,
                                  bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                                  color: mutedText,
                                }}
                              >
                                {note.extension || '.md'}
                              </Box>
                            </Box>

                            <Box
                              sx={{
                                mt: 1.5,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 1,
                                fontSize: '12px',
                                color: mutedText,
                              }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  color: mutedText,
                                  fontSize: '12px',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {parentName}
                              </Typography>

                              {visibleTags.length > 0 && (
                                <Stack direction="row" spacing={0.75} sx={{ flexShrink: 0 }}>
                                  {visibleTags.map((tag, idx) => (
                                    <Box
                                      key={`${tag.index}-${idx}`}
                                      component="span"
                                      sx={{
                                        px: 0.75,
                                        py: 0.1,
                                        borderRadius: '4px',
                                        fontSize: '11px',
                                        bgcolor: 'rgba(129, 140, 248, 0.14)',
                                        color: isDark ? '#a5b4fc' : '#4f46e5',
                                      }}
                                    >
                                      #{tag.decryptedName}
                                    </Box>
                                  ))}
                                </Stack>
                              )}
                            </Box>
                          </Box>
                        </motion.div>
                      );
                    })}

                {canCreatePrimary && (
                  <motion.div
                    variants={staggerItemVariants}
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.985 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    style={{ width: '100%' }}
                  >
                    <Box
                      component="button"
                      type="button"
                      onClick={() => {
                        if (inProject) {
                          setCreateParentId(null);
                          setOpenCreateNoteDialog(true);
                        } else {
                          setOpenCreateProjectDialog(true);
                        }
                      }}
                      sx={{
                        width: '100%',
                        height: '100%',
                        p: 2,
                        borderRadius: '12px',
                        border: `1px dashed ${hoverBorderColor}`,
                        bgcolor: 'transparent',
                        color: mutedText,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 1,
                        fontFamily: 'inherit',
                        fontSize: '0.88rem',
                        fontWeight: 500,
                        minHeight: 74,
                        transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
                        '&:hover': {
                          bgcolor: surfaceBg,
                          borderColor: fgColor,
                          color: fgColor,
                        },
                      }}
                    >
                      <AddIcon sx={{ fontSize: 18 }} />
                      <span>
                        {inProject ? t.emptyState.createNoteCard : t.emptyState.createProjectCard}
                      </span>
                    </Box>
                  </motion.div>
                )}
              </Box>

              <motion.div variants={staggerItemVariants}>
                <Box
                  sx={{
                    mt: 2.5,
                    px: 2,
                    py: 1.25,
                    borderRadius: '10px',
                    border: `1px solid ${borderColor}`,
                    bgcolor: surfaceBg,
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1.5,
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={2}
                    alignItems="center"
                    sx={{ fontSize: '12px', color: mutedText }}
                  >
                    <span>
                      {inProject ? t.emptyState.clickNoteHint : t.emptyState.clickProjectHint}
                    </span>
                    <Box
                      sx={{
                        display: { xs: 'none', sm: 'flex' },
                        gap: 1.5,
                        fontFamily: "'JetBrains Mono', monospace",
                        color: subtleText,
                      }}
                    >
                      <span>⌘S</span>
                      <span>·</span>
                      <span>{t.emptyState.hintLink}</span>
                      <span>·</span>
                      <span>{t.emptyState.hintTag}</span>
                      <span>·</span>
                      <span>{t.emptyState.hintLatex}</span>
                    </Box>
                  </Stack>

                  {canShowGraph && (
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 28 }}
                    >
                      <Button
                        size="small"
                        startIcon={<AccountTreeIcon sx={{ fontSize: 15 }} />}
                        onClick={handleOpenGraph}
                        sx={{
                          textTransform: 'none',
                          fontSize: '12px',
                          fontWeight: 500,
                          color: fgColor,
                          px: 1.5,
                          py: 0.4,
                          borderRadius: '8px',
                          bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)',
                          '&:hover': {
                            bgcolor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)',
                          },
                        }}
                      >
                        {t.emptyState.openGraph}
                      </Button>
                    </motion.div>
                  )}
                </Box>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>

      {onProjectSelect && (
        <CreateProjectDialog
          handleCloseDialog={() => setOpenCreateProjectDialog(false)}
          onProjectSelect={onProjectSelect}
          openDialog={openCreateProjectDialog}
        />
      )}

      {inProject && !readOnly && (
        <CreateElementDialog
          openDialog={openCreateNoteDialog}
          setOpenDialog={setOpenCreateNoteDialog}
          isCreatingFolder={false}
          createParentId={createParentId}
          onFileSelect={onFileSelect}
          setExpanded={setExpanded}
          setCreateParentId={setCreateParentId}
        />
      )}

      <Dialog
        fullScreen
        open={showGraph}
        onClose={() => setShowGraph(false)}
        slotProps={{
          backdrop: {
            sx: { backgroundColor: 'rgba(0, 0, 0, 0)' },
          },
        }}
        PaperProps={{
          sx: {
            bgcolor: isDark
              ? 'rgba(12, 12, 12, 0.7) !important'
              : 'rgba(230, 230, 230, 0.7) !important',
            background: isDark
              ? 'rgba(27, 27, 27, 0.7) !important'
              : 'rgba(230, 230, 230, 0.7) !important',
            backdropFilter: enhancedMotion ? 'blur(12px) !important' : undefined,
            color: isDark ? 'white !important' : 'black !important',
          },
        }}
      >
        <IconButton
          onClick={() => setShowGraph(false)}
          sx={{ position: 'absolute', top: 20, right: 20, zIndex: 999 }}
        >
          <CloseIcon />
        </IconButton>

        <GraphView
          files={inProject ? projectFiles : allFilesForGraph}
          projects={projects}
          onNodeClick={(id) => {
            onFileSelect(id);
            setShowGraph(false);
          }}
        />
      </Dialog>
    </motion.div>
  );
}

export default StartedSkeleton;
