import {COLORS} from '../config';

interface LogoMarkProps {
  size?: number;
}

export const LogoMark: React.FC<LogoMarkProps> = ({size = 48}) => {
  return (
    <div
      style={{
        position: 'relative',
        width: size,
        height: size,
        borderRadius: size * 0.3,
        background: `linear-gradient(140deg, ${COLORS.goldSoft} 0%, ${COLORS.gold} 46%, #c58a16 100%)`,
        boxShadow: '0 12px 30px rgba(246,196,83,0.28)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 32 32" fill="none">
        <path
          d="M5.5 7.5c4.2-.5 7.7.3 10.5 2.5 2.8-2.2 6.3-3 10.5-2.5v16c-4.1-.4-7.6.5-10.5 2.6-2.9-2.1-6.4-3-10.5-2.6v-16Z"
          stroke="#341f00"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path d="M16 10v16" stroke="#341f00" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M9 12.5c1.7 0 3.2.3 4.4 1M9 17c1.7 0 3.2.3 4.4 1" stroke="#341f00" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <span
        style={{
          position: 'absolute',
          right: size * 0.03,
          top: size * 0.03,
          width: size * 0.21,
          height: size * 0.21,
          borderRadius: '50%',
          background: COLORS.mint,
          boxShadow: '0 0 16px rgba(125,255,196,0.95)',
        }}
      />
    </div>
  );
};
