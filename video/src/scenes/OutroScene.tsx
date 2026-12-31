import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {LogoMark} from '../components/LogoMark';
import {COLORS} from '../config';

export const OutroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({frame, fps, config: {damping: 18, stiffness: 75}});
  const pulse = interpolate(Math.sin(frame / 24), [-1, 1], [0.88, 1]);

  return (
    <AbsoluteFill
      style={{
        fontFamily: 'Arial, sans-serif',
        color: COLORS.white,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 760,
          height: 760,
          borderRadius: '50%',
          border: '1px solid rgba(246,196,83,0.14)',
          boxShadow: '0 0 0 90px rgba(246,196,83,0.025), 0 0 0 180px rgba(29,78,216,0.04)',
          transform: `scale(${pulse})`,
        }}
      />
      <div
        style={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          opacity: enter,
          transform: `translateY(${(1 - enter) * 34}px) scale(${0.94 + enter * 0.06})`,
        }}
      >
        <LogoMark size={72} />
        <div
          style={{
            marginTop: 26,
            fontSize: 13,
            fontWeight: 800,
            letterSpacing: '0.32em',
            textTransform: 'uppercase',
            color: COLORS.gold,
          }}
        >
          Scholars Arena
        </div>
        <h1
          style={{
            margin: '22px 0 0',
            maxWidth: 1120,
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 86,
            lineHeight: 1.05,
            letterSpacing: '-0.045em',
            fontWeight: 700,
          }}
        >
          Your next exam
          <br />
          starts <span style={{color: COLORS.gold}}>here.</span>
        </h1>
        <p
          style={{
            margin: '28px 0 0',
            maxWidth: 760,
            fontSize: 22,
            lineHeight: 1.55,
            color: 'rgba(238,242,255,0.68)',
          }}
        >
          Practice with purpose, recall what matters and watch your progress build —
          one focused session at a time.
        </p>
        <div
          style={{
            marginTop: 38,
            display: 'flex',
            gap: 14,
            alignItems: 'center',
            padding: '16px 24px',
            borderRadius: 99,
            background: `linear-gradient(90deg, ${COLORS.goldSoft}, ${COLORS.gold})`,
            color: '#1d1400',
            fontSize: 18,
            fontWeight: 800,
            boxShadow: '0 18px 46px rgba(246,196,83,0.28)',
          }}
        >
          Study sharper. Enter the Arena.
          <span
            style={{
              width: 31,
              height: 31,
              borderRadius: '50%',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#1d1400',
              color: COLORS.gold,
              fontSize: 18,
            }}
          >
            →
          </span>
        </div>
        <div
          style={{
            marginTop: 36,
            display: 'flex',
            gap: 30,
            color: 'rgba(255,255,255,0.42)',
            fontSize: 13,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          <span>JSS3</span>
          <span style={{color: COLORS.gold}}>·</span>
          <span>SS3</span>
          <span style={{color: COLORS.gold}}>·</span>
          <span>WAEC</span>
          <span style={{color: COLORS.gold}}>·</span>
          <span>NECO</span>
          <span style={{color: COLORS.gold}}>·</span>
          <span>Basic Education</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};
