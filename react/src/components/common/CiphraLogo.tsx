import { Box, Typography } from '@mui/material';

export interface CiphraLogoMarkProps {
  width?: number;
  height?: number;
  strokeWidth?: number;
  className?: string;
}

export function CiphraLogoMark({
  width = 28,
  height = 26,
  strokeWidth = 1.6,
  className,
}: CiphraLogoMarkProps) {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 28 26"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M2 8V2H8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
      <path d="M20 2H26V8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
      <path d="M2 18V24H8" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
      <path d="M20 24H26V18" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="square" />
      <line
        x1="9"
        y1="19"
        x2="19"
        y2="7"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  );
}

const SIZE_MAP = {
  sm: { width: 20, height: 18, strokeWidth: 1.75, fontSize: '0.85rem', gap: 1 },
  md: { width: 26, height: 24, strokeWidth: 1.6, fontSize: '1rem', gap: 1.25 },
  lg: { width: 34, height: 32, strokeWidth: 1.6, fontSize: '1.35rem', gap: 1.5 },
} as const;

export interface CiphraLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  onClick?: () => void;
  color?: string;
}

export function CiphraLogo({
  size = 'md',
  showText = true,
  onClick,
  color,
}: CiphraLogoProps) {
  const dims = SIZE_MAP[size];

  return (
    <Box
      component={onClick ? 'button' : 'div'}
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: dims.gap,
        color: color ?? 'inherit',
        background: 'transparent',
        border: 'none',
        p: 0,
        m: 0,
        cursor: onClick ? 'pointer' : 'default',
        userSelect: 'none',
        transition: 'opacity 150ms ease',
        '&:hover': onClick ? { opacity: 0.82 } : undefined,
      }}
    >
      <CiphraLogoMark
        width={dims.width}
        height={dims.height}
        strokeWidth={dims.strokeWidth}
      />
      {showText && (
        <Typography
          component="span"
          sx={{
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
            fontWeight: 600,
            fontSize: dims.fontSize,
            letterSpacing: '0.08em',
            lineHeight: 1,
            color: 'inherit',
          }}
        >
          CIPHRA
        </Typography>
      )}
    </Box>
  );
}
