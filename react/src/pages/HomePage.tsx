import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { CiphraLogoMark } from '../components/common/CiphraLogo';
import { useLanguage } from '../components/context/LanguageContext';
import './HomePage.css';

const GITHUB_URL = 'https://github.com/unmappt/ciphra';
const CIPHER_CHARS = '0123456789ABCDEF#%&*';

interface GraphEdge {
  from: string;
  to: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface HeroDoc {
  id: string;
  folder: string;
  name: string;
  nodeId: string;
  headingEn: string;
  headingRu: string;
  bodyEn: string;
  bodyRu: string;
  mathOrCode: string;
  ciphertextPreview: string;
}

interface Mod01NodeMeta {
  id: string;
  label: string;
  links: number;
  statusEn: string;
  statusRu: string;
}

interface TimelineSnapshot {
  id: string;
  time: string;
  authorEn: string;
  authorRu: string;
  diff: string;
  iv: string;
}

interface PipelinePreset {
  labelEn: string;
  labelRu: string;
  textEn: string;
  textRu: string;
}

const HERO_DOCS: HeroDoc[] = [
  {
    id: 'welcome',
    folder: 'ROOT',
    name: 'Welcome.md',
    nodeId: 'welcome',
    headingEn: 'Welcome to Ciphra',
    headingRu: 'Добро пожаловать в Ciphra',
    bodyEn:
      'Everything you write is encrypted with AES-256-GCM inside your browser before a single byte leaves your device.',
    bodyRu:
      'Всё, что вы пишете, шифруется по алгоритму AES-256-GCM прямо в браузере ещё до отправки на сервер.',
    mathOrCode:
      'K_master = PBKDF2(password, salt, 100_000, SHA-256)\nIV       = crypto.getRandomValues(new Uint8Array(12))',
    ciphertextPreview:
      'v1:AES-GCM:iv=8f3a91c204e711d0ab42f91e:tag=991c7e4a:payload=QmFzZTY0RW5jcnlwdGVkUGF5bG9hZEZvcldlbGNvbWVOb3RlV2l0aEFFUzI1NkdDTQ==',
  },
  {
    id: 'group-axioms',
    folder: 'ALGEBRA',
    name: 'Group Axioms.md',
    nodeId: 'math',
    headingEn: 'Group Axioms & Symmetry',
    headingRu: 'Аксиомы групп и симметрия',
    bodyEn:
      'A group (G, *) satisfies closure, associativity, identity element e, and inverse a^-1 for every element a in G.',
    bodyRu:
      'Группа (G, *) удовлетворяет замкнутости, ассоциативности, наличию единицы e и обратного элемента a^-1.',
    mathOrCode: '∀ a, b, c ∈ G : (a * b) * c = a * (b * c)\n∃ e ∈ G : e * a = a * e = a',
    ciphertextPreview:
      'v1:AES-GCM:iv=4d2e88a1c7f09312e5b108ca:tag=72b0f1d3:payload=R3JvdXBBeGlvbXNFbmNyeXB0ZWRDbGllbnRTaWRlV2l0aFBlclByb2plY3RLZXk=',
  },
  {
    id: 'vector-spaces',
    folder: 'LINEAR ALGEBRA',
    name: 'Vector Spaces.md',
    nodeId: 'linear',
    headingEn: 'Vector Spaces over Field F',
    headingRu: 'Векторные пространства над полем F',
    bodyEn:
      'Linear combinations and span define subspaces; basis cardinality gives the invariant dimension dim(V).',
    bodyRu:
      'Линейные комбинации задают подпространства, а мощность базиса определяет инвариантную размерность dim(V).',
    mathOrCode: 'dim(V) = dim(ker T) + dim(im T)  // Rank-Nullity\n⟨u, v⟩ = ∑ u_i · v̄_i',
    ciphertextPreview:
      'v1:AES-GCM:iv=1c90a4f8e23b66d17802be44:tag=41e9a82c:payload=VmVjdG9yU3BhY2VzQW5kTGluZWFyTWFwc0VuY3J5cHRlZEluQnJvd3Nlcg==',
  },
  {
    id: 'spectral-theorem',
    folder: 'ORTHOGONALITY',
    name: 'Spectral Theorem.md',
    nodeId: 'references',
    headingEn: 'Spectral Decomposition',
    headingRu: 'Спектральное разложение',
    bodyEn:
      'Every real symmetric matrix admits an orthonormal eigenbasis such that A = Q Λ Qᵀ with real eigenvalues.',
    bodyRu:
      'Каждая вещественная симметричная матрица приводится к диагональному виду A = Q Λ Qᵀ в ортонормированном базисе.',
    mathOrCode: 'A = Q · diag(λ₁, λ₂, …, λₙ) · Qᵀ\nQᵀ Q = I',
    ciphertextPreview:
      'v1:AES-GCM:iv=7b55d102a984fc1360e9112b:tag=c804e17a:payload=U3BlY3RyYWxUaGVvcmVtT3J0aG9nb25hbEVpZ2VuYmFzaXNDaXBoZXJ0ZXh0',
  },
];

const HERO_GRAPH_EDGES: GraphEdge[] = [
  { from: 'welcome', to: 'math', x1: 170, y1: 148, x2: 92, y2: 86 },
  { from: 'welcome', to: 'physics', x1: 170, y1: 148, x2: 262, y2: 92 },
  { from: 'welcome', to: 'notes', x1: 170, y1: 148, x2: 78, y2: 226 },
  { from: 'welcome', to: 'ideas', x1: 170, y1: 148, x2: 266, y2: 218 },
  { from: 'math', to: 'linear', x1: 92, y1: 86, x2: 164, y2: 306 },
  { from: 'notes', to: 'linear', x1: 78, y1: 226, x2: 164, y2: 306 },
  { from: 'ideas', to: 'archive', x1: 266, y1: 218, x2: 252, y2: 342 },
  { from: 'linear', to: 'references', x1: 164, y1: 306, x2: 124, y2: 418 },
  { from: 'archive', to: 'references', x1: 252, y1: 342, x2: 124, y2: 418 },
];

const HERO_PULSE_PATHS = [
  'M 170 148 L 92 86 L 164 306',
  'M 170 148 L 266 218 L 252 342',
  'M 78 226 L 164 306 L 124 418',
];

const MOD01_GRAPH_EDGES: GraphEdge[] = [
  { from: 'n1', to: 'n2', x1: 120, y1: 90, x2: 265, y2: 120 },
  { from: 'n2', to: 'n3', x1: 265, y1: 120, x2: 430, y2: 85 },
  { from: 'n2', to: 'n4', x1: 265, y1: 120, x2: 180, y2: 230 },
  { from: 'n2', to: 'n5', x1: 265, y1: 120, x2: 350, y2: 220 },
  { from: 'n4', to: 'n6', x1: 180, y1: 230, x2: 90, y2: 290 },
  { from: 'n5', to: 'n7', x1: 350, y1: 220, x2: 465, y2: 265 },
  { from: 'n4', to: 'n8', x1: 180, y1: 230, x2: 290, y2: 305 },
  { from: 'n5', to: 'n8', x1: 350, y1: 220, x2: 290, y2: 305 },
];

const MOD01_PULSE_PATHS = [
  'M 120 90 L 265 120 L 430 85',
  'M 265 120 L 180 230 L 290 305',
  'M 265 120 L 350 220 L 465 265',
];

const MOD01_NODE_META: Record<string, Mod01NodeMeta> = {
  n1: { id: 'n1', label: 'CRYPTO_SPEC', links: 12, statusEn: 'DECRYPTED', statusRu: 'РАСШИФРОВАНО' },
  n2: { id: 'n2', label: 'CORE_HUB', links: 24, statusEn: 'DECRYPTED', statusRu: 'РАСШИФРОВАНО' },
  n3: { id: 'n3', label: 'KATEX_MATH', links: 8, statusEn: 'DECRYPTED', statusRu: 'РАСШИФРОВАНО' },
  n4: { id: 'n4', label: 'HISTORY_LOG', links: 6, statusEn: 'DECRYPTED', statusRu: 'РАСШИФРОВАНО' },
  n5: { id: 'n5', label: 'TAG_INDEX', links: 17, statusEn: 'HASHED', statusRu: 'ХЕШ SHA-256' },
  n6: { id: 'n6', label: 'ARCHIVE_03', links: 3, statusEn: 'SEALED', statusRu: 'ЗАШИФРОВАНО' },
  n7: { id: 'n7', label: 'SHARE_LINK', links: 2, statusEn: 'PUBLIC_KEY', statusRu: 'ПУБЛИЧНАЯ' },
  n8: { id: 'n8', label: 'RSA_VAULT', links: 5, statusEn: 'WRAPPED', statusRu: 'RSA-ОБЁРТКА' },
};

const TIMELINE_SNAPSHOTS: TimelineSnapshot[] = [
  {
    id: 's1',
    time: '23:08',
    authorEn: 'You · Encrypted snapshot',
    authorRu: 'Вы · Шифрованный снимок',
    diff: '+142B',
    iv: '8f3a...1c',
  },
  {
    id: 's2',
    time: '22:41',
    authorEn: 'You · Encrypted snapshot',
    authorRu: 'Вы · Шифрованный снимок',
    diff: '+88B',
    iv: '4d2e...09',
  },
  {
    id: 's3',
    time: '22:14',
    authorEn: 'You · Encrypted snapshot',
    authorRu: 'Вы · Шифрованный снимок',
    diff: '+310B',
    iv: '1c90...7a',
  },
  {
    id: 's4',
    time: '21:52',
    authorEn: 'You · Initial revision',
    authorRu: 'Вы · Первая версия',
    diff: '+64B',
    iv: '7b55...e2',
  },
];

const PIPELINE_PRESETS: PipelinePreset[] = [
  {
    labelEn: 'Math Note',
    labelRu: 'Математика',
    textEn:
      'Linear Algebra\nStudy notes and references.\nVector spaces, eigenvalues, and orthogonal proofs.',
    textRu:
      'Линейная алгебра\nКонспект и ссылки.\nВекторные пространства, собственные значения и ортогональность.',
  },
  {
    labelEn: 'API Secret',
    labelRu: 'Секрет API',
    textEn:
      '# Production Vault\nROTATION_KEY=ciphra_live_9481a0f3\nOWNER=security@ciphra.dev',
    textRu:
      '# Рабочий сейф\nROTATION_KEY=ciphra_live_9481a0f3\nOWNER=security@ciphra.dev',
  },
  {
    labelEn: 'Zero-Knowledge',
    labelRu: 'Zero-Knowledge',
    textEn:
      'Only AES-256-GCM ciphertext and a random 96-bit IV ever reach the server.',
    textRu:
      'На сервер попадает только шифротекст AES-256-GCM и случайный 96-битный IV.',
  },
];

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

function generateShareFragment(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    const bytes = new Uint8Array(9);
    window.crypto.getRandomValues(bytes);
    return bytesToBase64(bytes).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  return 'k9xQ7mP2vR4n';
}

function randomHexIv(): string {
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    return bytesToHex(window.crypto.getRandomValues(new Uint8Array(12)));
  }
  return '8f3a91c204e711d0ab42f91e';
}

function chunkString(str: string, size: number): string[] {
  const rows: string[] = [];
  for (let i = 0; i < str.length; i += size) {
    rows.push(str.slice(i, i + size));
  }
  return rows;
}

function FileDocIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
    </svg>
  );
}

function HomePage() {
  const { language, setLanguage } = useLanguage();
  const isRu = language === 'ru';
  const cipherTarget = isRu ? 'нечитаемыми.' : 'unreadable.';

  const rootRef = useRef<HTMLDivElement>(null);
  const hudCoordsRef = useRef<HTMLSpanElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const pipelineWrapRef = useRef<HTMLDivElement>(null);
  const pipeRouteRef = useRef<SVGPathElement>(null);
  const aesKeyRef = useRef<CryptoKey | null>(null);
  const scrambleTimerRef = useRef<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const syncTimerRef = useRef<number | null>(null);
  const restoreTimerRef = useRef<number | null>(null);

  const [scrambledText, setScrambledText] = useState<string | null>(null);
  const [activeDocId, setActiveDocId] = useState<string>('welcome');
  const [showHeroCipher, setShowHeroCipher] = useState(false);
  const [heroSyncing, setHeroSyncing] = useState(false);
  const [heroIv, setHeroIv] = useState('8f3a91c204e7');
  const [hoveredHeroNode, setHoveredHeroNode] = useState<string | null>(null);

  const [selectedMod01Node, setSelectedMod01Node] = useState<string>('n2');
  const [hoveredMod01Node, setHoveredMod01Node] = useState<string | null>(null);
  const [mod02Mode, setMod02Mode] = useState<'preview' | 'source'>('preview');
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string>('s1');
  const [restoredSnapshotId, setRestoredSnapshotId] = useState<string | null>(null);
  const [shareFragment, setShareFragment] = useState<string>('k9xQ7mP2vR4n');
  const [copied, setCopied] = useState(false);
  const [mod05PerfMode, setMod05PerfMode] = useState(false);

  const [livePlaintext, setLivePlaintext] = useState<string>(
    isRu ? PIPELINE_PRESETS[0].textRu : PIPELINE_PRESETS[0].textEn,
  );
  const [liveCiphertext, setLiveCiphertext] = useState<string>(
    'QmFzZTY0LWVuY2lwaGVyZWQgYmxvY2s9a8f2c1e9d4b7a0f3c6e8d1a4b7f0cmVuZGVyZWQi',
  );
  const [liveIvHex, setLiveIvHex] = useState<string>('8f3a91c204e711d0ab42f91e');
  const [liveByteLen, setLiveByteLen] = useState<number>(96);
  const [isEncrypting, setIsEncrypting] = useState(false);

  const isAuthenticated = Boolean(localStorage.getItem('token'));
  const displayHost =
    typeof window !== 'undefined' && window.location.host ? window.location.host : 'ciphra.app';
  const workspaceRoute = isAuthenticated ? '/editor' : '/register';
  const signInRoute = isAuthenticated ? '/editor' : '/login';

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const { scrollYProgress: heroScrollProgress } = useScroll({
    target: heroStageRef,
    offset: ['start end', 'center center'],
  });
  const stageRotateX = useTransform(heroScrollProgress, [0, 1], [7, 0]);
  const stageScale = useTransform(heroScrollProgress, [0, 1], [0.96, 1]);

  const activeDoc = useMemo(
    () => HERO_DOCS.find((doc) => doc.id === activeDocId) ?? HERO_DOCS[0],
    [activeDocId],
  );

  const activeHeroNode = hoveredHeroNode ?? activeDoc.nodeId;
  const activeMod01NodeKey = hoveredMod01Node ?? selectedMod01Node;
  const activeMod01Meta = MOD01_NODE_META[activeMod01NodeKey] ?? MOD01_NODE_META.n2;
  const activeSnapshot =
    TIMELINE_SNAPSHOTS.find((item) => item.id === selectedSnapshotId) ?? TIMELINE_SNAPSHOTS[0];

  const handleRootPointerMove = useCallback((e: PointerEvent<HTMLDivElement>) => {
    const root = rootRef.current;
    if (root) {
      root.style.setProperty('--cx', `${e.clientX}px`);
      root.style.setProperty('--cy', `${e.clientY}px`);
    }
    if (hudCoordsRef.current) {
      const xStr = String(Math.round(e.clientX)).padStart(4, '0');
      const yStr = String(Math.round(e.clientY)).padStart(4, '0');
      hudCoordsRef.current.textContent = `X:${xStr} Y:${yStr}`;
    }
  }, []);

  const handleGlassPointerMove = useCallback((e: PointerEvent<HTMLElement>) => {
    const panel = e.currentTarget;
    const rect = panel.getBoundingClientRect();
    panel.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    panel.style.setProperty('--my', `${e.clientY - rect.top}px`);
  }, []);

  const selectHeroDoc = useCallback((docId: string) => {
    setActiveDocId(docId);
    setHeroSyncing(true);
    setHeroIv(randomHexIv().slice(0, 12));
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      setHeroSyncing(false);
    }, 360);
  }, []);

  const handleHeroNodeClick = useCallback(
    (nodeId: string) => {
      const matched = HERO_DOCS.find((doc) => doc.nodeId === nodeId);
      if (matched) {
        selectHeroDoc(matched.id);
      }
    },
    [selectHeroDoc],
  );

  const runScramble = useCallback(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setScrambledText(null);
      return;
    }

    if (scrambleTimerRef.current !== null) {
      window.clearInterval(scrambleTimerRef.current);
      scrambleTimerRef.current = null;
    }

    let frame = 0;
    const totalFrames = 18;
    scrambleTimerRef.current = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor((frame / totalFrames) * cipherTarget.length);
      let out = '';
      for (let i = 0; i < cipherTarget.length; i += 1) {
        if (i < revealed) {
          out += cipherTarget[i];
        } else {
          out += CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
        }
      }
      setScrambledText(out);
      if (frame >= totalFrames) {
        setScrambledText(null);
        if (scrambleTimerRef.current !== null) {
          window.clearInterval(scrambleTimerRef.current);
          scrambleTimerRef.current = null;
        }
      }
    }, 32);
  }, [cipherTarget]);

  const computeEncryptedPayload = useCallback(async (text: string) => {
    const encoder = new TextEncoder();
    const encoded = encoder.encode(text);

    try {
      if (typeof window !== 'undefined' && window.crypto?.subtle) {
        if (!aesKeyRef.current) {
          aesKeyRef.current = await window.crypto.subtle.generateKey(
            { name: 'AES-GCM', length: 256 },
            false,
            ['encrypt'],
          );
        }

        const iv = window.crypto.getRandomValues(new Uint8Array(12));
        const encrypted = await window.crypto.subtle.encrypt(
          { name: 'AES-GCM', iv: iv as unknown as BufferSource },
          aesKeyRef.current,
          encoded as unknown as BufferSource,
        );

        const cipherBytes = new Uint8Array(encrypted);
        return {
          ivHex: bytesToHex(iv),
          byteLen: cipherBytes.byteLength,
          ciphertext: bytesToBase64(cipherBytes),
        };
      }
    } catch (err) {
      void err;
    }

    const fallbackBase64 = bytesToBase64(encoded);
    return {
      ivHex: randomHexIv(),
      byteLen: encoded.byteLength + 16,
      ciphertext: fallbackBase64 || 'AAECAwQFBgcICQoLDA0ODw==',
    };
  }, []);

  const handleLivePlaintextChange = useCallback(
    (nextText: string) => {
      setLivePlaintext(nextText);
      setIsEncrypting(true);
      void computeEncryptedPayload(nextText)
        .then((res) => {
          setLiveIvHex(res.ivHex);
          setLiveByteLen(res.byteLen);
          setLiveCiphertext(res.ciphertext);
        })
        .finally(() => {
          setIsEncrypting(false);
        });
    },
    [computeEncryptedPayload],
  );

  const handleLanguageSwitch = useCallback(
    (nextLang: 'en' | 'ru') => {
      setScrambledText(null);
      setLanguage(nextLang);
    },
    [setLanguage],
  );

  useEffect(() => {
    const previousScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'smooth';
    return () => {
      document.documentElement.style.scrollBehavior = previousScrollBehavior;
    };
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }

    const timeoutId = window.setTimeout(runScramble, 560);
    return () => {
      window.clearTimeout(timeoutId);
      if (scrambleTimerRef.current !== null) {
        window.clearInterval(scrambleTimerRef.current);
      }
    };
  }, [runScramble]);

  useEffect(() => {
    let cancelled = false;
    void computeEncryptedPayload(
      isRu ? PIPELINE_PRESETS[0].textRu : PIPELINE_PRESETS[0].textEn,
    ).then((res) => {
      if (!cancelled) {
        setLiveIvHex(res.ivHex);
        setLiveByteLen(res.byteLen);
        setLiveCiphertext(res.ciphertext);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [computeEncryptedPayload, isRu]);

  useEffect(() => {
    const routePath = pipeRouteRef.current;
    const pipelineWrap = pipelineWrapRef.current;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!routePath || !pipelineWrap || prefersReduced) {
      return undefined;
    }

    const len = routePath.getTotalLength();
    routePath.style.strokeDasharray = `${len}`;
    routePath.style.strokeDashoffset = `${len}`;

    const updateRoute = () => {
      const rect = pipelineWrap.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.min(1, Math.max(0, (vh * 0.78 - rect.top) / (vh * 0.48)));
      routePath.style.strokeDashoffset = `${len * (1 - progress)}`;
    };

    window.addEventListener('scroll', updateRoute, { passive: true });
    updateRoute();

    return () => {
      window.removeEventListener('scroll', updateRoute);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (syncTimerRef.current !== null) window.clearTimeout(syncTimerRef.current);
      if (restoreTimerRef.current !== null) window.clearTimeout(restoreTimerRef.current);
    };
  }, []);

  const handleCopyShareLink = useCallback(() => {
    if (navigator.clipboard) {
      navigator.clipboard
        .writeText(`https://${displayHost}/share/8f4e#${shareFragment}`)
        .catch(() => {});
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 1600);
  }, [displayHost, shareFragment]);

  const handleRotateShareKey = useCallback(() => {
    setShareFragment(generateShareFragment());
    setCopied(false);
  }, []);

  const handleRestoreSnapshot = useCallback(() => {
    setRestoredSnapshotId(selectedSnapshotId);
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
    }
    restoreTimerRef.current = window.setTimeout(() => {
      setRestoredSnapshotId(null);
    }, 1600);
  }, [selectedSnapshotId]);

  const cipherRows = useMemo(() => {
    const chunks = chunkString(liveCiphertext, 54);
    return chunks.length > 0 ? chunks : ['AAECAwQFBgcICQoLDA0ODw=='];
  }, [liveCiphertext]);

  return (
    <div className="ciphra-landing" ref={rootRef} onPointerMove={handleRootPointerMove}>
      <motion.div className="scroll-progress-bar" style={{ scaleX }} aria-hidden="true" />
      <div className="blueprint-bg" aria-hidden="true" />
      <div className="blueprint-spotlight" aria-hidden="true" />
      <div className="ambient-orb orb-1" aria-hidden="true" />
      <div className="ambient-orb orb-2" aria-hidden="true" />

      <div className="page-wrap">
        <header className="nav-outer">
          <nav className="navbar" aria-label="Primary">
            <a href="#workspace" className="nav-brand">
              <CiphraLogoMark width={26} height={24} />
              <span className="brand-wordmark">CIPHRA</span>
              <span className="brand-version">v1.0 // E2EE</span>
            </a>

            <ul className="nav-links">
              <li>
                <a href="#workspace" className="nav-link">
                  [01] {isRu ? 'РЕДАКТОР' : 'WORKSPACE'}
                </a>
              </li>
              <li>
                <a href="#capabilities" className="nav-link">
                  [02] {isRu ? 'ГРАФ' : 'GRAPH'}
                </a>
              </li>
              <li>
                <a href="#pipeline" className="nav-link">
                  [03] {isRu ? 'ШИФР' : 'CRYPTO'}
                </a>
              </li>
              <li>
                <a href="#specs" className="nav-link">
                  [04] {isRu ? 'СТЕК' : 'SPECS'}
                </a>
              </li>
            </ul>

            <div className="nav-actions">
              <span className="nav-hud" ref={hudCoordsRef} aria-hidden="true">
                X:0000 Y:0000
              </span>

              <div className="nav-lang-switch" role="group" aria-label="Language switcher">
                <button
                  type="button"
                  onClick={() => handleLanguageSwitch('en')}
                  className={`nav-lang-btn${!isRu ? ' active' : ''}`}
                >
                  EN
                </button>
                <span className="nav-lang-sep">/</span>
                <button
                  type="button"
                  onClick={() => handleLanguageSwitch('ru')}
                  className={`nav-lang-btn${isRu ? ' active' : ''}`}
                >
                  RU
                </button>
              </div>

              <Link to={signInRoute} className="nav-signin">
                {isAuthenticated ? (isRu ? 'Редактор' : 'Workspace') : isRu ? 'Войти' : 'Sign In'}
              </Link>
              <Link to={workspaceRoute} className="nav-launch">
                {isRu ? 'Открыть' : 'Launch App'}
              </Link>
            </div>
          </nav>
        </header>

        <main>
          <section className="hero" id="workspace">
            <motion.div
              className="hero-header"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="eyebrow-pill">
                <span className="live-pulse-dot" aria-hidden="true" />
                <span>
                  {isRu
                    ? 'FIG. 00 // ZERO-KNOWLEDGE MARKDOWN ДВИЖОК'
                    : 'FIG. 00 // ZERO-KNOWLEDGE MARKDOWN ENGINE'}
                </span>
              </div>

              <h1 className="hero-headline">
                <span className="hero-line-mask hero-line-gradient">
                  {isRu ? 'Личные заметки.' : 'Private knowledge.'}
                </span>
                <span className="hero-line-mask">
                  <span className="hero-line-gradient">
                    {isRu ? 'Созданы оставаться ' : 'Engineered to stay '}
                  </span>
                  <span className="hero-cipher-word" onMouseEnter={runScramble}>
                    {scrambledText ?? cipherTarget}
                  </span>
                </span>
              </h1>

              <p className="hero-sub">
                {isRu
                  ? 'Markdown-заметки с клиентским шифрованием, интерактивный 2D-граф знаний и история версий — на нативном Web Crypto API.'
                  : 'Client-side encrypted Markdown notes, 2D force-directed knowledge graphs, and version history — built on native Web Crypto API.'}
              </p>

              <div className="hero-cta-row">
                <Link to={workspaceRoute} className="btn-primary">
                  {isRu ? 'Начать работу' : 'Start Writing'} <span className="arrow">→</span>
                </Link>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  {isRu ? 'Исходный код GitHub' : 'GitHub Source'}
                </a>
              </div>
            </motion.div>

            <div className="hero-workspace-perspective" ref={heroStageRef}>
              <motion.div
                className="hero-workspace-stage"
                style={{ rotateX: stageRotateX, scale: stageScale }}
              >
                <span className="draft-corner tl" aria-hidden="true" />
                <span className="draft-corner tr" aria-hidden="true" />
                <span className="draft-corner bl" aria-hidden="true" />
                <span className="draft-corner br" aria-hidden="true" />

                <div className="dim-right" aria-hidden="true">
                  <div className="dim-right-line" />
                  <span className="dim-right-label">500px</span>
                </div>

                <div className="dim-bottom" aria-hidden="true">
                  <div className="dim-bottom-line" />
                  <span className="dim-fig">
                    {isRu ? 'FIG. 01 // ЖИВОЕ ПРЕВЬЮ РЕДАКТОРА' : 'FIG. 01 // LIVE WORKSPACE PREVIEW'}
                  </span>
                  <span className="dim-bottom-label">1120px</span>
                </div>

                <div
                  className="glass-panel workspace-frame"
                  role="region"
                  aria-label="Ciphra encrypted workspace preview"
                  onPointerMove={handleGlassPointerMove}
                >
                  <div className="ws-titlebar">
                    <div className="ws-dots" aria-hidden="true">
                      <span className="ws-dot" />
                      <span className="ws-dot" />
                      <span className="ws-dot" />
                    </div>
                    <div className="ws-url">
                      <svg
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.75"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <rect x="5" y="11" width="14" height="10" rx="2" />
                        <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                      </svg>
                      <span>{displayHost}</span>
                    </div>
                    <button
                      type="button"
                      className={`ws-cipher-toggle${showHeroCipher ? ' active' : ''}`}
                      onClick={() => setShowHeroCipher((prev) => !prev)}
                    >
                      {showHeroCipher ? (isRu ? 'ТЕКСТ' : 'PLAINTEXT') : isRu ? 'ШИФР' : 'RAW CIPHER'}
                    </button>
                  </div>

                  <div className="ws-body">
                    <aside className="ws-tree" aria-label="Workspace files">
                      <div className="ws-search">
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <circle cx="11" cy="11" r="7" />
                          <line x1="20" y1="20" x2="16.5" y2="16.5" />
                        </svg>
                        <span>{isRu ? 'Поиск заметок...' : 'Search notes...'}</span>
                      </div>

                      <div className="ws-folder">WORKSPACE</div>
                      <button
                        type="button"
                        className={`ws-file${activeDocId === 'welcome' ? ' selected' : ''}`}
                        onClick={() => selectHeroDoc('welcome')}
                      >
                        <span className="ws-file-left">
                          <FileDocIcon />
                          <span className="ws-file-name">Welcome.md</span>
                        </span>
                      </button>

                      <div className="ws-folder">ALGEBRA</div>
                      <div className="ws-file readonly" aria-disabled="true">
                        <div className="ws-file-left">
                          <span className="ro-ring" />
                          <span className="ws-file-name">Categories.md</span>
                        </div>
                        <span className="ro-badge">RO</span>
                      </div>
                      <button
                        type="button"
                        className={`ws-file${activeDocId === 'group-axioms' ? ' selected' : ''}`}
                        onClick={() => selectHeroDoc('group-axioms')}
                      >
                        <span className="ws-file-left">
                          <FileDocIcon />
                          <span className="ws-file-name">Group Axioms.md</span>
                        </span>
                      </button>

                      <div className="ws-folder">LINEAR ALGEBRA</div>
                      <button
                        type="button"
                        className={`ws-file${activeDocId === 'vector-spaces' ? ' selected' : ''}`}
                        onClick={() => selectHeroDoc('vector-spaces')}
                      >
                        <span className="ws-file-left">
                          <FileDocIcon />
                          <span className="ws-file-name">Vector Spaces.md</span>
                        </span>
                      </button>

                      <div className="ws-folder">ORTHOGONALITY</div>
                      <button
                        type="button"
                        className={`ws-file${activeDocId === 'spectral-theorem' ? ' selected' : ''}`}
                        onClick={() => selectHeroDoc('spectral-theorem')}
                      >
                        <span className="ws-file-left">
                          <FileDocIcon />
                          <span className="ws-file-name">Spectral Theorem.md</span>
                        </span>
                      </button>
                    </aside>

                    <div className="ws-editor">
                      <div className="ws-editor-top">
                        <div className="ws-doc-title">
                          <span>{activeDoc.name}</span>
                          <span className="ws-caret" aria-hidden="true" />
                        </div>
                        <span className="ws-doc-badge">
                          {showHeroCipher
                            ? isRu
                              ? 'ДАННЫЕ НА СЕРВЕРЕ'
                              : 'SERVER BLOB'
                            : `${activeDoc.folder} · AES-GCM`}
                        </span>
                      </div>

                      <div className="ws-toolbar" aria-hidden="true">
                        <span className="ws-tool-btn">H1</span>
                        <span className="ws-tool-btn">B</span>
                        <span className="ws-tool-btn">I</span>
                        <span className="ws-tool-btn active">∑</span>
                        <span className="ws-tool-btn">&lt;&gt;</span>
                        <span className="ws-tool-btn">≡</span>
                        <span className="ws-tool-btn">⌘</span>
                        <span className="ws-tool-btn">↗</span>
                      </div>

                      {showHeroCipher ? (
                        <div className="ws-cipher-box">
                          <div className="ws-cipher-label">
                            {isRu
                              ? `ПЕРЕДАННЫЙ ШИФР // IV ${heroIv}`
                              : `TRANSMITTED PAYLOAD // IV ${heroIv}`}
                          </div>
                          <div>{activeDoc.ciphertextPreview}</div>
                        </div>
                      ) : (
                        <motion.div
                          key={activeDoc.id}
                          className="ws-doc-content"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <h3>{isRu ? activeDoc.headingRu : activeDoc.headingEn}</h3>
                          <p>{isRu ? activeDoc.bodyRu : activeDoc.bodyEn}</p>
                          <pre className="ws-doc-code">{activeDoc.mathOrCode}</pre>
                        </motion.div>
                      )}
                    </div>

                    <div className="ws-graph" aria-label="2D knowledge graph">
                      <svg viewBox="0 0 348 488">
                        {HERO_GRAPH_EDGES.map((edge) => {
                          const isHighlighted =
                            edge.from === activeHeroNode || edge.to === activeHeroNode;
                          return (
                            <line
                              key={`${edge.from}-${edge.to}`}
                              className={`graph-edge${isHighlighted ? ' highlighted' : ''}`}
                              x1={edge.x1}
                              y1={edge.y1}
                              x2={edge.x2}
                              y2={edge.y2}
                            />
                          );
                        })}

                        {HERO_PULSE_PATHS.map((path, idx) => (
                          <circle className="graph-pulse" r="2.2" key={path}>
                            <animateMotion
                              dur={`${3.1 + idx * 0.7}s`}
                              repeatCount="indefinite"
                              path={path}
                            />
                          </circle>
                        ))}

                        <g
                          className={`graph-node-group${activeHeroNode === 'welcome' ? ' active' : ''}`}
                          transform="translate(156, 134)"
                          onMouseEnter={() => setHoveredHeroNode('welcome')}
                          onMouseLeave={() => setHoveredHeroNode(null)}
                          onClick={() => handleHeroNodeClick('welcome')}
                        >
                          <g className="graph-node-float">
                            <rect className="graph-node-box" width="28" height="28" rx="4" />
                            <path
                              d="M10 9h8M10 14h8M10 19h5"
                              stroke="#ffffff"
                              strokeWidth="1.4"
                              strokeLinecap="round"
                            />
                            <text className="graph-node-label" x="14" y="42" textAnchor="middle">
                              Welcome
                            </text>
                          </g>
                        </g>

                        <g
                          className={`graph-node-group${activeHeroNode === 'math' ? ' active' : ''}`}
                          transform="translate(78, 72)"
                          onMouseEnter={() => setHoveredHeroNode('math')}
                          onMouseLeave={() => setHoveredHeroNode(null)}
                          onClick={() => handleHeroNodeClick('math')}
                        >
                          <g className="graph-node-float" style={{ animationDelay: '-1.5s' }}>
                            <rect className="graph-node-box" width="28" height="28" rx="4" />
                            <path
                              d="M10 10h8l-4 4 4 4h-8"
                              stroke="#a3a3a3"
                              strokeWidth="1.3"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <text className="graph-node-label" x="14" y="42" textAnchor="middle">
                              Group Axioms
                            </text>
                          </g>
                        </g>

                        <g
                          className={`graph-node-group${activeHeroNode === 'physics' ? ' active' : ''}`}
                          transform="translate(248, 78)"
                          onMouseEnter={() => setHoveredHeroNode('physics')}
                          onMouseLeave={() => setHoveredHeroNode(null)}
                        >
                          <g className="graph-node-float" style={{ animationDelay: '-2.7s' }}>
                            <rect className="graph-node-box" width="28" height="28" rx="4" />
                            <circle
                              cx="14"
                              cy="14"
                              r="4.5"
                              stroke="#a3a3a3"
                              strokeWidth="1.3"
                              fill="none"
                            />
                            <text className="graph-node-label" x="14" y="42" textAnchor="middle">
                              Crypto
                            </text>
                          </g>
                        </g>

                        <g
                          className={`graph-node-group${activeHeroNode === 'notes' ? ' active' : ''}`}
                          transform="translate(64, 212)"
                          onMouseEnter={() => setHoveredHeroNode('notes')}
                          onMouseLeave={() => setHoveredHeroNode(null)}
                        >
                          <g className="graph-node-float" style={{ animationDelay: '-0.8s' }}>
                            <rect className="graph-node-box" width="28" height="28" rx="4" />
                            <rect
                              x="9"
                              y="9"
                              width="10"
                              height="10"
                              rx="1.5"
                              stroke="#a3a3a3"
                              strokeWidth="1.3"
                              fill="none"
                            />
                            <text className="graph-node-label" x="14" y="42" textAnchor="middle">
                              Notes
                            </text>
                          </g>
                        </g>

                        <g
                          className={`graph-node-group${activeHeroNode === 'ideas' ? ' active' : ''}`}
                          transform="translate(252, 204)"
                          onMouseEnter={() => setHoveredHeroNode('ideas')}
                          onMouseLeave={() => setHoveredHeroNode(null)}
                        >
                          <g className="graph-node-float" style={{ animationDelay: '-3.4s' }}>
                            <rect className="graph-node-box" width="28" height="28" rx="4" />
                            <path
                              d="M14 9v10M9 14h10"
                              stroke="#a3a3a3"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                            <text className="graph-node-label" x="14" y="42" textAnchor="middle">
                              #tags
                            </text>
                          </g>
                        </g>

                        <g
                          className={`graph-node-group${activeHeroNode === 'linear' ? ' active' : ''}`}
                          transform="translate(150, 292)"
                          onMouseEnter={() => setHoveredHeroNode('linear')}
                          onMouseLeave={() => setHoveredHeroNode(null)}
                          onClick={() => handleHeroNodeClick('linear')}
                        >
                          <g className="graph-node-float" style={{ animationDelay: '-2.1s' }}>
                            <rect className="graph-node-box" width="28" height="28" rx="4" />
                            <path
                              d="M9 18l5-8 5 8"
                              stroke="#a3a3a3"
                              strokeWidth="1.3"
                              fill="none"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                            <text className="graph-node-label" x="14" y="42" textAnchor="middle">
                              Vector Spaces
                            </text>
                          </g>
                        </g>

                        <g
                          className={`graph-node-group${activeHeroNode === 'archive' ? ' active' : ''}`}
                          transform="translate(238, 328)"
                          onMouseEnter={() => setHoveredHeroNode('archive')}
                          onMouseLeave={() => setHoveredHeroNode(null)}
                        >
                          <g className="graph-node-float" style={{ animationDelay: '-4.2s' }}>
                            <rect className="graph-node-box" width="28" height="28" rx="4" />
                            <path
                              d="M9 11h10v7H9zM8 9h12"
                              stroke="#a3a3a3"
                              strokeWidth="1.3"
                              fill="none"
                              strokeLinecap="round"
                            />
                            <text className="graph-node-label" x="14" y="42" textAnchor="middle">
                              History
                            </text>
                          </g>
                        </g>

                        <g
                          className={`graph-node-group${activeHeroNode === 'references' ? ' active' : ''}`}
                          transform="translate(110, 404)"
                          onMouseEnter={() => setHoveredHeroNode('references')}
                          onMouseLeave={() => setHoveredHeroNode(null)}
                          onClick={() => handleHeroNodeClick('references')}
                        >
                          <g className="graph-node-float" style={{ animationDelay: '-1.1s' }}>
                            <rect className="graph-node-box" width="28" height="28" rx="4" />
                            <path
                              d="M10 10h8v9l-4-2.5L10 19z"
                              stroke="#a3a3a3"
                              strokeWidth="1.3"
                              fill="none"
                              strokeLinejoin="round"
                            />
                            <text className="graph-node-label" x="14" y="42" textAnchor="middle">
                              Spectral Thm
                            </text>
                          </g>
                        </g>
                      </svg>
                    </div>
                  </div>

                  <div className="ws-statusbar">
                    <div className="ws-status-left">
                      <span>{isRu ? 'ЗАШИФРОВАНО' : 'ENCRYPTED'}</span>
                      <span>IV {heroIv}</span>
                    </div>
                    <div>AES-256-GCM · {activeDoc.name}</div>
                    <div className="ws-status-right">
                      {heroSyncing ? (
                        <>
                          <span className="ws-spinner" aria-hidden="true" />
                          <span>{isRu ? 'ШИФРУЕМ' : 'ENCRYPTING'}</span>
                        </>
                      ) : (
                        <>
                          <span className="ws-status-dot" aria-hidden="true" />
                          <span>{isRu ? 'СИНХРОНИЗИРОВАНО' : 'SYNCED'}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          <section className="section-bento" id="capabilities">
            <div className="container">
              <div className="eyebrow">
                {isRu ? 'SECTION 01 // ВОЗМОЖНОСТИ' : 'SECTION 01 // CAPABILITIES'}
              </div>
              <h2 className="section-title">
                {isRu ? (
                  <>
                    Полноценная база знаний.
                    <br />
                    Сквозное шифрование. Ноль открытого текста.
                  </>
                ) : (
                  <>
                    A complete knowledge system.
                    <br />
                    End-to-end encrypted. Zero plaintext.
                  </>
                )}
              </h2>

              <div className="bento-grid">
                <motion.article
                  className="glass-panel bento-card mod-01"
                  onPointerMove={handleGlassPointerMove}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mod-01-copy">
                    <div>
                      <div className="bento-tag">
                        {isRu ? 'MOD. 01 — 2D-ГРАФ ЗНАНИЙ' : 'MOD. 01 — 2D KNOWLEDGE GRAPH'}
                      </div>
                      <h3 className="bento-title">
                        {isRu ? (
                          <>
                            Визуализация связей
                            <br />в реальном времени.
                          </>
                        ) : (
                          <>
                            Visualize how your knowledge
                            <br />
                            connects in real-time.
                          </>
                        )}
                      </h3>
                      <p className="bento-desc">
                        {isRu
                          ? 'Силовой 2D-граф связывает проекты, заметки, обратные ссылки и теги прямо в браузере с настройкой физики.'
                          : 'Force-directed 2D graph visualizes your projects, notes, bi-directional links, and tags in real time — decrypted purely in your browser with tunable physics.'}
                      </p>
                    </div>

                    <div className="mod01-telemetry">
                      <span>
                        {isRu ? 'УЗЕЛ' : 'NODE'}: <strong>{activeMod01Meta.label}</strong>
                      </span>
                      <span>
                        {activeMod01Meta.links} {isRu ? 'СВЯЗЕЙ' : 'LINKS'} ·{' '}
                        {isRu ? activeMod01Meta.statusRu : activeMod01Meta.statusEn}
                      </span>
                    </div>
                  </div>

                  <div className="mod-01-visual" aria-label="Interactive 2D knowledge graph schematic">
                    <svg viewBox="0 0 560 360">
                      <circle className="orbital-ring" cx="280" cy="180" r="118" />
                      <circle
                        className="orbital-ring"
                        cx="280"
                        cy="180"
                        r="168"
                        style={{ animationDirection: 'reverse', animationDuration: '58s' }}
                      />

                      {MOD01_GRAPH_EDGES.map((edge) => {
                        const isHighlighted =
                          edge.from === activeMod01NodeKey || edge.to === activeMod01NodeKey;
                        return (
                          <line
                            key={`${edge.from}-${edge.to}`}
                            className={`mod01-edge${isHighlighted ? ' highlighted' : ''}`}
                            x1={edge.x1}
                            y1={edge.y1}
                            x2={edge.x2}
                            y2={edge.y2}
                          />
                        );
                      })}

                      {MOD01_PULSE_PATHS.map((path, idx) => (
                        <circle className="graph-pulse" r="2.2" key={path}>
                          <animateMotion
                            dur={`${3.5 + idx * 0.8}s`}
                            repeatCount="indefinite"
                            path={path}
                          />
                        </circle>
                      ))}

                      <g
                        className={`graph-node-group${activeMod01NodeKey === 'n1' ? ' active' : ''}`}
                        transform="translate(104, 74)"
                        onMouseEnter={() => setHoveredMod01Node('n1')}
                        onMouseLeave={() => setHoveredMod01Node(null)}
                        onClick={() => setSelectedMod01Node('n1')}
                      >
                        <rect className="graph-node-box" width="32" height="32" rx="4" />
                        <path
                          d="M12 10h8v12h-8z"
                          stroke="#a3a3a3"
                          strokeWidth="1.3"
                          fill="none"
                        />
                        <rect
                          x="24"
                          y="-6"
                          width="18"
                          height="14"
                          rx="2"
                          fill="#0a0a0c"
                          stroke="#2a2a2e"
                          strokeWidth="1"
                        />
                        <text
                          x="33"
                          y="4"
                          textAnchor="middle"
                          fill="#6f6f73"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                        >
                          12
                        </text>
                      </g>

                      <g
                        className={`graph-node-group${activeMod01NodeKey === 'n2' ? ' active' : ''}`}
                        transform="translate(249, 104)"
                        onMouseEnter={() => setHoveredMod01Node('n2')}
                        onMouseLeave={() => setHoveredMod01Node(null)}
                        onClick={() => setSelectedMod01Node('n2')}
                      >
                        <rect className="graph-node-box" width="32" height="32" rx="4" />
                        <path
                          d="M16 10v12M10 16h12"
                          stroke="#ffffff"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                        />
                        <rect
                          x="24"
                          y="-6"
                          width="18"
                          height="14"
                          rx="2"
                          fill="#0a0a0c"
                          stroke="#2a2a2e"
                          strokeWidth="1"
                        />
                        <text
                          x="33"
                          y="4"
                          textAnchor="middle"
                          fill="#ffffff"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                        >
                          24
                        </text>
                        <g transform="translate(-14, -28)">
                          <rect
                            width="60"
                            height="18"
                            rx="3"
                            fill="#0c0c0e"
                            stroke="#2a2a2e"
                            strokeWidth="1"
                          />
                          <text
                            x="30"
                            y="12"
                            textAnchor="middle"
                            fill="#a3a3a3"
                            fontFamily="JetBrains Mono, monospace"
                            fontSize="9"
                          >
                            Core
                          </text>
                        </g>
                      </g>

                      <g
                        className={`graph-node-group${activeMod01NodeKey === 'n3' ? ' active' : ''}`}
                        transform="translate(414, 69)"
                        onMouseEnter={() => setHoveredMod01Node('n3')}
                        onMouseLeave={() => setHoveredMod01Node(null)}
                        onClick={() => setSelectedMod01Node('n3')}
                      >
                        <rect className="graph-node-box" width="32" height="32" rx="4" />
                        <path
                          d="M11 12h10M11 16h10M11 20h6"
                          stroke="#a3a3a3"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                        />
                        <rect
                          x="24"
                          y="-6"
                          width="16"
                          height="14"
                          rx="2"
                          fill="#0a0a0c"
                          stroke="#2a2a2e"
                          strokeWidth="1"
                        />
                        <text
                          x="32"
                          y="4"
                          textAnchor="middle"
                          fill="#6f6f73"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                        >
                          8
                        </text>
                      </g>

                      <g
                        className={`graph-node-group${activeMod01NodeKey === 'n4' ? ' active' : ''}`}
                        transform="translate(164, 214)"
                        onMouseEnter={() => setHoveredMod01Node('n4')}
                        onMouseLeave={() => setHoveredMod01Node(null)}
                        onClick={() => setSelectedMod01Node('n4')}
                      >
                        <rect className="graph-node-box" width="32" height="32" rx="4" />
                        <circle
                          cx="16"
                          cy="16"
                          r="5"
                          stroke="#a3a3a3"
                          strokeWidth="1.3"
                          fill="none"
                        />
                        <path
                          d="M16 13v3l2 1.5"
                          stroke="#a3a3a3"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                        />
                        <rect
                          x="24"
                          y="-6"
                          width="16"
                          height="14"
                          rx="2"
                          fill="#0a0a0c"
                          stroke="#2a2a2e"
                          strokeWidth="1"
                        />
                        <text
                          x="32"
                          y="4"
                          textAnchor="middle"
                          fill="#6f6f73"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                        >
                          6
                        </text>
                      </g>

                      <g
                        className={`graph-node-group${activeMod01NodeKey === 'n5' ? ' active' : ''}`}
                        transform="translate(334, 204)"
                        onMouseEnter={() => setHoveredMod01Node('n5')}
                        onMouseLeave={() => setHoveredMod01Node(null)}
                        onClick={() => setSelectedMod01Node('n5')}
                      >
                        <rect className="graph-node-box" width="32" height="32" rx="4" />
                        <path
                          d="M16 10l1.8 4 4.2.5-3 2.8.8 4.2-3.8-2-3.8 2 .8-4.2-3-2.8 4.2-.5z"
                          stroke="#a3a3a3"
                          strokeWidth="1.2"
                          fill="none"
                          strokeLinejoin="round"
                        />
                        <rect
                          x="24"
                          y="-6"
                          width="18"
                          height="14"
                          rx="2"
                          fill="#0a0a0c"
                          stroke="#2a2a2e"
                          strokeWidth="1"
                        />
                        <text
                          x="33"
                          y="4"
                          textAnchor="middle"
                          fill="#6f6f73"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                        >
                          17
                        </text>
                      </g>

                      <g
                        className={`graph-node-group${activeMod01NodeKey === 'n6' ? ' active' : ''}`}
                        transform="translate(74, 274)"
                        onMouseEnter={() => setHoveredMod01Node('n6')}
                        onMouseLeave={() => setHoveredMod01Node(null)}
                        onClick={() => setSelectedMod01Node('n6')}
                      >
                        <rect className="graph-node-box" width="32" height="32" rx="4" />
                        <path
                          d="M11 11h10v10H11z"
                          stroke="#a3a3a3"
                          strokeWidth="1.3"
                          fill="none"
                        />
                        <rect
                          x="24"
                          y="-6"
                          width="16"
                          height="14"
                          rx="2"
                          fill="#0a0a0c"
                          stroke="#2a2a2e"
                          strokeWidth="1"
                        />
                        <text
                          x="32"
                          y="4"
                          textAnchor="middle"
                          fill="#6f6f73"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                        >
                          3
                        </text>
                      </g>

                      <g
                        className={`graph-node-group${activeMod01NodeKey === 'n7' ? ' active' : ''}`}
                        transform="translate(449, 249)"
                        onMouseEnter={() => setHoveredMod01Node('n7')}
                        onMouseLeave={() => setHoveredMod01Node(null)}
                        onClick={() => setSelectedMod01Node('n7')}
                      >
                        <rect className="graph-node-box" width="32" height="32" rx="4" />
                        <path
                          d="M12 16l3 3 6-6"
                          stroke="#a3a3a3"
                          strokeWidth="1.3"
                          fill="none"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <rect
                          x="24"
                          y="-6"
                          width="16"
                          height="14"
                          rx="2"
                          fill="#0a0a0c"
                          stroke="#2a2a2e"
                          strokeWidth="1"
                        />
                        <text
                          x="32"
                          y="4"
                          textAnchor="middle"
                          fill="#6f6f73"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                        >
                          2
                        </text>
                      </g>

                      <g
                        className={`graph-node-group${activeMod01NodeKey === 'n8' ? ' active' : ''}`}
                        transform="translate(274, 289)"
                        onMouseEnter={() => setHoveredMod01Node('n8')}
                        onMouseLeave={() => setHoveredMod01Node(null)}
                        onClick={() => setSelectedMod01Node('n8')}
                      >
                        <rect className="graph-node-box" width="32" height="32" rx="4" />
                        <path
                          d="M10 12h12v9H10zM13 12v-2h6v2"
                          stroke="#a3a3a3"
                          strokeWidth="1.2"
                          fill="none"
                        />
                        <rect
                          x="24"
                          y="-6"
                          width="16"
                          height="14"
                          rx="2"
                          fill="#0a0a0c"
                          stroke="#2a2a2e"
                          strokeWidth="1"
                        />
                        <text
                          x="32"
                          y="4"
                          textAnchor="middle"
                          fill="#6f6f73"
                          fontFamily="Inter, sans-serif"
                          fontSize="9"
                        >
                          5
                        </text>
                      </g>
                    </svg>
                  </div>
                </motion.article>

                <motion.article
                  className="glass-panel bento-card mod-02"
                  onPointerMove={handleGlassPointerMove}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div>
                    <div className="bento-head-row">
                      <div className="bento-tag">MOD. 02 — MARKDOWN &amp; KATEX</div>
                      <div className="bento-toggle-group" role="group" aria-label="Markdown mode">
                        <button
                          type="button"
                          className={`bento-toggle-btn${mod02Mode === 'preview' ? ' active' : ''}`}
                          onClick={() => setMod02Mode('preview')}
                        >
                          {isRu ? 'ПРОСМОТР' : 'PREVIEW'}
                        </button>
                        <button
                          type="button"
                          className={`bento-toggle-btn${mod02Mode === 'source' ? ' active' : ''}`}
                          onClick={() => setMod02Mode('source')}
                        >
                          {isRu ? 'КОД' : 'SOURCE'}
                        </button>
                      </div>
                    </div>
                    <h3 className="bento-title">
                      {isRu ? (
                        <>
                          Markdown с живыми
                          <br />
                          формулами KaTeX.
                        </>
                      ) : (
                        <>
                          Full Markdown with
                          <br />
                          live KaTeX math.
                        </>
                      )}
                    </h3>
                    <p className="bento-desc">
                      {isRu
                        ? 'Редактор CodeMirror 6 с GFM, подсветкой кода и рендером формул KaTeX — шифруется до синхронизации.'
                        : 'CodeMirror 6 editor with GitHub Flavored Markdown, syntax-highlighted code blocks, and live KaTeX math — encrypted before sync.'}
                    </p>
                  </div>

                  <div className="mod02-preview-box">
                    {mod02Mode === 'preview' ? (
                      <>
                        <div className="katex-main">f(x) = ∫ e^(-t²/2) dt</div>
                        <div className="katex-sub">√(a² + b²) = c · rehype-katex</div>
                      </>
                    ) : (
                      <pre className="mod02-code">
                        {'## Gaussian Integral\n$$f(x) = \\int e^{-t^2/2}\\,dt$$'}
                      </pre>
                    )}
                  </div>
                </motion.article>

                <motion.article
                  className="glass-panel bento-card mod-03"
                  onPointerMove={handleGlassPointerMove}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div>
                    <div className="bento-tag">
                      {isRu ? 'MOD. 03 — ШИФРОВАННАЯ ИСТОРИЯ' : 'MOD. 03 — ENCRYPTED HISTORY'}
                    </div>
                    <h3 className="bento-title">
                      {isRu ? (
                        <>
                          Каждая правка сохранена.
                          <br />И надёжно зашифрована.
                        </>
                      ) : (
                        <>
                          Every edit preserved.
                          <br />
                          Every edit secure.
                        </>
                      )}
                    </h3>
                    <p className="bento-desc">
                      {isRu
                        ? 'Зашифрованные снимки версий с временем и автором. Откатывайте документ на стороне клиента.'
                        : 'Encrypted revision snapshots stored with timestamps and author metadata. Browse history and restore any state client-side.'}
                    </p>
                  </div>

                  <div className="timeline-box">
                    <div className="timeline-spine" aria-hidden="true" />
                    <ul className="timeline-list">
                      {TIMELINE_SNAPSHOTS.map((snap) => (
                        <li key={snap.id}>
                          <button
                            type="button"
                            className={`timeline-item-btn${selectedSnapshotId === snap.id ? ' selected' : ''}`}
                            onClick={() => {
                              setSelectedSnapshotId(snap.id);
                              setRestoredSnapshotId(null);
                            }}
                          >
                            <span className="timeline-ring" />
                            <span className="timeline-meta">
                              <span className="timeline-time">{snap.time}</span>
                              <span className="timeline-author">
                                {isRu ? snap.authorRu : snap.authorEn}
                              </span>
                            </span>
                            <span className="timeline-diff-chip">{snap.diff}</span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="timeline-restore-bar">
                      <span className="timeline-restore-meta">
                        IV: {activeSnapshot.iv} · {activeSnapshot.time}
                      </span>
                      <button
                        type="button"
                        className="timeline-restore-btn"
                        onClick={handleRestoreSnapshot}
                      >
                        {restoredSnapshotId === selectedSnapshotId
                          ? isRu
                            ? 'Восстановлено ✓'
                            : 'Restored ✓'
                          : isRu
                          ? 'Откатить'
                          : 'Restore'}
                      </button>
                    </div>
                  </div>
                </motion.article>

                <motion.article
                  className="glass-panel bento-card mod-04"
                  onPointerMove={handleGlassPointerMove}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div>
                    <div className="bento-tag">
                      {isRu ? 'MOD. 04 — ZERO-KNOWLEDGE ДОСТУП' : 'MOD. 04 — ZERO-KNOWLEDGE SHARE'}
                    </div>
                    <h3 className="bento-title">
                      {isRu ? (
                        <>
                          Делитесь проектами, не раскрывая
                          <br />
                          ключ шифрования серверу.
                        </>
                      ) : (
                        <>
                          Share notes without exposing
                          <br />
                          your encryption key.
                        </>
                      )}
                    </h3>
                    <p className="bento-desc">
                      {isRu
                        ? 'Публичные ссылки передают ключ AES-256-GCM только в URL-фрагменте (#), а соавторы получают доступ через RSA-OAEP 2048.'
                        : 'Share read-only projects via links where the AES-256-GCM key lives only in the URL fragment, or invite collaborators via RSA-OAEP 2048 key wrapping.'}
                    </p>
                  </div>

                  <div>
                    <div className="share-example-box">
                      <div>
                        <div className="share-label">
                          {isRu ? 'КЛИЕНТСКАЯ ССЫЛКА' : 'CLIENT-ONLY SHARE URL'}
                        </div>
                        <div className="share-url-display">
                          {displayHost}/share/8f4e
                          <span className="hash-key">#{shareFragment}</span>
                        </div>
                      </div>
                      <div className="share-divider" aria-hidden="true" />
                      <div>
                        <div className="share-label">
                          {isRu ? 'ГАРАНТИЯ ПРИВАТНОСТИ' : 'SECURITY GUARANTEE'}
                        </div>
                        <p className="share-security-text">
                          {isRu
                            ? `Браузер никогда не отправляет фрагмент #${shareFragment} на сервер — расшифровка идёт только на стороне получателя.`
                            : `Browsers never send the #${shareFragment} fragment in HTTP requests. Decryption happens exclusively inside the recipient's browser.`}
                        </p>
                      </div>
                    </div>

                    <div className="share-bar-row">
                      <div className="share-field">
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#76767b"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                        <span className="share-field-prefix">{displayHost}/share/</span>
                        <span className="share-field-id">8f4e#{shareFragment}</span>
                        <span className="share-caret" aria-hidden="true" />
                      </div>
                      <button
                        type="button"
                        className="share-rotate-btn"
                        onClick={handleRotateShareKey}
                      >
                        {isRu ? 'НОВЫЙ КЛЮЧ' : 'ROTATE KEY'}
                      </button>
                      <button
                        type="button"
                        className="share-copy-btn"
                        onClick={handleCopyShareLink}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <rect x="9" y="9" width="13" height="13" rx="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                        <span>
                          {copied ? (isRu ? 'СКОПИРОВАНО' : 'COPIED') : isRu ? 'КОПИРОВАТЬ' : 'COPY'}
                        </span>
                      </button>
                    </div>
                  </div>
                </motion.article>

                <motion.article
                  className="glass-panel bento-card mod-05"
                  onPointerMove={handleGlassPointerMove}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="mod-05-copy">
                    <div className="bento-tag">
                      {isRu
                        ? 'MOD. 05 — СОВМЕСТНАЯ РАБОТА И ТЕМЫ'
                        : 'MOD. 05 — COLLABORATION & THEMES'}
                    </div>
                    <h3 className="bento-title">
                      {isRu ? (
                        <>
                          Обмен ключами по RSA.
                          <br />
                          Кастомные темы и Performance Mode.
                        </>
                      ) : (
                        <>
                          RSA-wrapped collaboration.
                          <br />
                          Custom themes &amp; Performance Mode.
                        </>
                      )}
                    </h3>
                    <p className="bento-desc">
                      {isRu
                        ? 'Ключи проектов оборачиваются 2048-битным RSA-OAEP для соавторов. Настраивайте цвета или включайте лёгкий режим без блюра.'
                        : "Wrap per-project AES keys with collaborators' 2048-bit RSA-OAEP public keys. Customize ambient accent hues or switch to lightweight Performance Mode."}
                    </p>
                  </div>

                  <div className="mod-05-cmd">
                    <div className="kbd-row" aria-label="Cryptographic primitives RSA-OAEP 2048 AES-GCM">
                      <kbd className="kbd-key">RSA-OAEP</kbd>
                      <kbd className="kbd-key">2048</kbd>
                      <kbd className="kbd-key">AES-GCM</kbd>
                    </div>

                    <div className={`mod05-preview ${mod05PerfMode ? 'mode-perf' : 'mode-glass'}`}>
                      <div className="mod05-preview-text">
                        <div className="cmd-title">
                          {mod05PerfMode
                            ? isRu
                              ? 'Performance Mode (без блюра)'
                              : 'Performance Mode (0px blur)'
                            : isRu
                            ? 'Стеклянная поверхность'
                            : 'Frosted Glass Surface'}
                        </div>
                        <div className="cmd-sub">
                          {mod05PerfMode
                            ? isRu
                              ? 'Облегчённый рендер без backdrop-filter'
                              : 'Zero-backdrop-filter solid pass'
                            : isRu
                            ? 'Размытие 20px · Зеркальная грань'
                            : '20px blur · Specular rim'}
                        </div>
                      </div>
                      <div className="bento-toggle-group" role="group" aria-label="Render mode">
                        <button
                          type="button"
                          className={`bento-toggle-btn${!mod05PerfMode ? ' active' : ''}`}
                          onClick={() => setMod05PerfMode(false)}
                        >
                          {isRu ? 'СТЕКЛО' : 'GLASS'}
                        </button>
                        <button
                          type="button"
                          className={`bento-toggle-btn${mod05PerfMode ? ' active' : ''}`}
                          onClick={() => setMod05PerfMode(true)}
                        >
                          PERF
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.article>
              </div>
            </div>
          </section>

          <section className="section-pipeline" id="pipeline">
            <div className="container">
              <div className="eyebrow">
                {isRu
                  ? 'SECTION 02 // ЖИВОЙ ZERO-KNOWLEDGE ПАЙПЛАЙН'
                  : 'SECTION 02 // LIVE ZERO-KNOWLEDGE PIPELINE'}
              </div>
              <h2 className="section-title">
                {isRu ? (
                  <>
                    Ваш ключ никогда не покидает
                    <br />
                    браузер. Проверьте сами.
                  </>
                ) : (
                  <>
                    Your key never leaves
                    <br />
                    your browser. Test it live.
                  </>
                )}
              </h2>

              <div className="pipeline-wrap" ref={pipelineWrapRef}>
                <div className="pipeline-cards">
                  <motion.div
                    className="glass-panel pipe-card"
                    onPointerMove={handleGlassPointerMove}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4 }}
                  >
                    <span className="pipe-corner tl" aria-hidden="true" />
                    <span className="pipe-corner tr" aria-hidden="true" />
                    <span className="pipe-corner bl" aria-hidden="true" />
                    <span className="pipe-corner br" aria-hidden="true" />
                    <div className="pipe-card-label">
                      {isRu ? '01. БРАУЗЕР КЛИЕНТА' : '01. CLIENT BROWSER'}
                    </div>
                    <div className="pipe-card-icon" aria-hidden="true">
                      <svg
                        width="68"
                        height="68"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <circle cx="7.5" cy="15.5" r="4.5" />
                        <path d="M11 12l9-9" />
                        <path d="M17 6l3 3" />
                        <path d="M14 9l2.5 2.5" />
                      </svg>
                    </div>
                    <div className="pipe-card-sub">PBKDF2 + AES-256-GCM</div>
                  </motion.div>

                  <motion.div
                    className="glass-panel pipe-card"
                    onPointerMove={handleGlassPointerMove}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: 0.08 }}
                  >
                    <span className="pipe-corner tl" aria-hidden="true" />
                    <span className="pipe-corner tr" aria-hidden="true" />
                    <span className="pipe-corner bl" aria-hidden="true" />
                    <span className="pipe-corner br" aria-hidden="true" />
                    <div className="pipe-card-label">
                      {isRu ? '02. ШИФРОВАННАЯ ПЕРЕДАЧА' : '02. ENCRYPTED TRANSIT'}
                    </div>
                    <div className="pipe-card-icon" aria-hidden="true">
                      <svg
                        width="68"
                        height="68"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                      </svg>
                    </div>
                    <div className="pipe-card-sub">CIPHERTEXT + 96-BIT IV</div>
                  </motion.div>

                  <motion.div
                    className="glass-panel pipe-card"
                    onPointerMove={handleGlassPointerMove}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: 0.16 }}
                  >
                    <span className="pipe-corner tl" aria-hidden="true" />
                    <span className="pipe-corner tr" aria-hidden="true" />
                    <span className="pipe-corner bl" aria-hidden="true" />
                    <span className="pipe-corner br" aria-hidden="true" />
                    <div className="pipe-card-label">
                      {isRu ? '03. СЛЕПОЙ СЕРВЕР' : '03. BLIND SERVER'}
                    </div>
                    <div className="pipe-card-icon" aria-hidden="true">
                      <svg
                        width="68"
                        height="68"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <ellipse cx="12" cy="5" rx="8" ry="3" />
                        <path d="M4 5v6c0 1.66 3.58 3 8 3s8-1.34 8-3V5" />
                        <path d="M4 11v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" />
                      </svg>
                    </div>
                    <div className="pipe-card-sub">
                      {isRu ? 'НОЛЬ ОТКРЫТОГО ТЕКСТА' : 'ZERO PLAINTEXT'}
                    </div>
                  </motion.div>
                </div>

                <svg
                  className="pipeline-routes"
                  viewBox="0 0 1252 76"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    className="route-bg"
                    d="M 206 0 L 206 38 L 626 38 L 626 0 M 626 38 L 1046 38 L 1046 0"
                  />
                  <path
                    className="route-active"
                    ref={pipeRouteRef}
                    d="M 206 0 L 206 38 L 626 38 L 1046 38 L 1046 0"
                  />

                  <rect x="203" y="35" width="6" height="6" fill="#ffffff" />
                  <rect x="623" y="35" width="6" height="6" fill="#ffffff" />
                  <rect x="1043" y="35" width="6" height="6" fill="#ffffff" />

                  <g stroke="#525252" strokeWidth="1">
                    <line x1="416" y1="33" x2="416" y2="43" />
                    <line x1="411" y1="38" x2="421" y2="38" />
                    <line x1="836" y1="33" x2="836" y2="43" />
                    <line x1="831" y1="38" x2="841" y2="38" />
                  </g>

                  <circle className="route-pulse" r="3">
                    <animateMotion
                      dur="3.4s"
                      repeatCount="indefinite"
                      path="M 206 0 L 206 38 L 626 38 L 1046 38 L 1046 0"
                    />
                  </circle>
                </svg>

                <div className="inspection-grid">
                  <div className="inspect-pane">
                    <div className="inspect-header">
                      <span>
                        {isRu
                          ? 'ОТКРЫТЫЙ ТЕКСТ (ТОЛЬКО ЛОКАЛЬНО — ВВЕДИТЕ ТЕКСТ)'
                          : 'PLAINTEXT (LOCAL ONLY — TYPE TO ENCRYPT)'}
                      </span>
                      <span className="inspect-header-tag">
                        {isRu ? 'ПАМЯТЬ БРАУЗЕРА' : 'BROWSER RAM'}
                      </span>
                    </div>
                    <div className="inspect-presets">
                      {PIPELINE_PRESETS.map((preset) => (
                        <button
                          key={preset.labelEn}
                          type="button"
                          className="inspect-preset-btn"
                          onClick={() =>
                            handleLivePlaintextChange(isRu ? preset.textRu : preset.textEn)
                          }
                        >
                          {isRu ? preset.labelRu : preset.labelEn}
                        </button>
                      ))}
                    </div>
                    <textarea
                      className="inspect-textarea"
                      value={livePlaintext}
                      onChange={(e) => handleLivePlaintextChange(e.target.value)}
                      placeholder={
                        isRu
                          ? 'Введите любой текст — он шифруется на лету через window.crypto.subtle...'
                          : 'Type anything here — encrypted live with window.crypto.subtle...'
                      }
                      aria-label="Live plaintext input for real Web Crypto AES-256-GCM encryption"
                      spellCheck={false}
                    />
                  </div>

                  <div className="inspect-pane">
                    <div className="inspect-header">
                      <span>
                        {isRu ? 'ХРАНИЛИЩЕ СЕРВЕРА (ШИФР)' : 'SERVER STORAGE (OPAQUE BLOB)'}
                      </span>
                      <span className="inspect-header-tag">
                        {isEncrypting
                          ? isRu
                            ? 'ШИФРУЕМ...'
                            : 'ENCRYPTING...'
                          : 'REAL AES-256-GCM'}
                      </span>
                    </div>
                    <div className="inspect-meta-strip">
                      <span>
                        IV (96-BIT): <strong>{liveIvHex}</strong>
                      </span>
                      <span>
                        {isRu ? 'РАЗМЕР' : 'PAYLOAD'}: <strong>{liveByteLen} BYTES</strong>
                      </span>
                    </div>
                    <div className="inspect-ciphertext" aria-label="Encrypted Base64 ciphertext blob">
                      <div className="scanline-bar" aria-hidden="true" />
                      {cipherRows.map((row, idx) => (
                        <div className="cipher-row" key={`${idx}-${row.slice(0, 8)}`}>
                          {row}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="section-specs" id="specs">
            <div className="container">
              <div className="eyebrow">
                {isRu
                  ? 'SECTION 03 // ТЕХНИЧЕСКИЕ СПЕЦИФИКАЦИИ'
                  : 'SECTION 03 // TECHNICAL SPECIFICATIONS'}
              </div>
              <h2 className="section-title">
                {isRu ? (
                  <>
                    Криптографическая архитектура.
                    <br />
                    Только стандартные примитивы.
                  </>
                ) : (
                  <>
                    Cryptographic architecture.
                    <br />
                    Audited primitives only.
                  </>
                )}
              </h2>

              <motion.div
                className="spec-matrix"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45 }}
              >
                <div className="glass-panel spec-cell" onPointerMove={handleGlassPointerMove}>
                  <div className="spec-label-strip">
                    <span className="spec-idx">[01]</span>
                    {isRu ? 'ШИФР' : 'CIPHER'}
                  </div>
                  <div className="spec-value-row">
                    <span className="spec-value">AES-256-GCM</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#76767b"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                  <p className="spec-note">
                    {isRu
                      ? 'Отдельные 256-битные ключи для каждого проекта со случайным 96-битным IV и GCM-тегом.'
                      : 'Per-project 256-bit symmetric keys with random 96-bit IVs and 128-bit GCM auth tags.'}
                  </p>
                </div>

                <div className="glass-panel spec-cell" onPointerMove={handleGlassPointerMove}>
                  <div className="spec-label-strip">
                    <span className="spec-idx">[02]</span>
                    {isRu ? 'ОБМЕН КЛЮЧАМИ' : 'KEY EXCHANGE'}
                  </div>
                  <div className="spec-value-row">
                    <span className="spec-value">RSA-OAEP 2048</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#76767b"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="6 9 12 15 18 9" />
                    </svg>
                  </div>
                  <p className="spec-note">
                    {isRu
                      ? 'Асимметричная обёртка ключей SHA-256 для участников; приватные ключи PKCS#8 шифруются мастер-ключом.'
                      : 'SHA-256 asymmetric key wrapping for collaborators; PKCS#8 private keys encrypted with your Master Key.'}
                  </p>
                </div>

                <div className="glass-panel spec-cell" onPointerMove={handleGlassPointerMove}>
                  <div className="spec-label-strip">
                    <span className="spec-idx">[03]</span>KDF
                  </div>
                  <div className="spec-value-row">
                    <span className="spec-value">PBKDF2-SHA256</span>
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#76767b"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="9 18 15 12 9 6" />
                    </svg>
                  </div>
                  <p className="spec-note">
                    {isRu
                      ? '100 000 итераций с уникальной солью пользователя. Выводит 256-битный мастер-ключ локально.'
                      : '100,000 iterations with per-user unique salt. Derives your 256-bit Master Key locally.'}
                  </p>
                </div>

                <div className="glass-panel spec-cell" onPointerMove={handleGlassPointerMove}>
                  <div className="spec-label-strip">
                    <span className="spec-idx">[04]</span>
                    {isRu ? 'ХРАНЕНИЕ' : 'STORAGE'}
                  </div>
                  <div className="spec-value-row">
                    <span className="spec-value">IndexedDB (CryptoDB)</span>
                  </div>
                  <p className="spec-note">
                    {isRu
                      ? 'Мастер-ключ хранится только в IndexedDB браузера. Теги хэшируются через SHA-256 перед индексацией.'
                      : 'Master key stays in browser IndexedDB. Tags are hashed via SHA-256 before server indexing.'}
                  </p>
                </div>

                <div className="glass-panel spec-banner" onPointerMove={handleGlassPointerMove}>
                  <div className="spec-banner-left">
                    <CiphraLogoMark width={26} height={24} />
                    <div>
                      <div className="spec-banner-title">
                        {isRu ? 'Построено на W3C Web Crypto API' : 'Built on W3C Web Crypto API'}
                      </div>
                      <div className="spec-banner-sub">
                        {isRu
                          ? 'Без сторонних крипто-библиотек и рисков цепочки поставок.'
                          : 'No native dependencies. No supply chain risks. Standards-based cryptography.'}
                      </div>
                    </div>
                  </div>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="spec-banner-btn"
                  >
                    {isRu ? 'ОТКРЫТЬ КОД →' : 'READ THE SOURCE →'}
                  </a>
                </div>
              </motion.div>
            </div>
          </section>

          <section className="section-cta" id="cta">
            <div className="container">
              <motion.div
                className="glass-panel cta-frame"
                onPointerMove={handleGlassPointerMove}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5 }}
              >
                <span className="cta-reg tl" aria-hidden="true" />
                <span className="cta-reg tr" aria-hidden="true" />
                <span className="cta-reg bl" aria-hidden="true" />
                <span className="cta-reg br" aria-hidden="true" />

                <h2 className="cta-title">
                  {isRu ? (
                    <>
                      Владейте своими знаниями
                      <br />
                      математически.
                    </>
                  ) : (
                    <>
                      Own your knowledge,
                      <br />
                      mathematically.
                    </>
                  )}
                </h2>
                <p className="cta-sub">
                  {isRu
                    ? 'Мастер-ключ вычисляется локально и никогда не покидает браузер. На сервер уходит только шифротекст.'
                    : 'Your master key is derived locally and never leaves your browser. Only opaque ciphertext reaches our servers.'}
                </p>
                <div className="cta-buttons">
                  <Link to={workspaceRoute} className="btn-primary">
                    {isRu ? 'Создать пространство' : 'Create Free Workspace'}{' '}
                    <span className="arrow">→</span>
                  </Link>
                  <a
                    href={GITHUB_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary"
                  >
                    {isRu ? 'Звезда на GitHub' : 'Star on GitHub'}
                  </a>
                </div>
              </motion.div>
            </div>
          </section>
        </main>

        <footer className="site-footer">
          <div className="container">
            <div className="footer-top-rule">
              <div className="footer-brand">
                <CiphraLogoMark width={24} height={22} />
                <span className="footer-brand-name">CIPHRA</span>
                <span className="footer-version">v1.0.0</span>
              </div>

              <ul className="footer-links">
                <li>
                  <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
                    GITHUB
                  </a>
                </li>
                <li>
                  <a href={`${GITHUB_URL}#readme`} target="_blank" rel="noopener noreferrer">
                    README
                  </a>
                </li>
                <li>
                  <a href="#pipeline">{isRu ? 'БЕЗОПАСНОСТЬ' : 'SECURITY'}</a>
                </li>
              </ul>
            </div>

            <div className="footer-bottom">
              <span>
                {isRu
                  ? '© 2026 CIPHRA · ЗАШИФРОВАННАЯ БАЗА ЗНАНИЙ'
                  : '© 2026 CIPHRA · ZERO-KNOWLEDGE ENCRYPTED WORKSPACE'}
              </span>
              <span>{isRu ? 'ШИФРОВАНИЕ ПО УМОЛЧАНИЮ' : 'ENCRYPTED BY DEFAULT'}</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default HomePage;
