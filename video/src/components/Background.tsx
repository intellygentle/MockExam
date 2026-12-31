import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../config';

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  const drift = Math.sin(frame / 55);
  const pulse = interpolate(Math.sin(frame / 40), [-1, 1], [0.82, 1]);

  return (
    <AbsoluteFill style={{backgroundColor: COLORS.ink, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(1100px 680px at ${13 + drift * 3}% -8%, rgba(29,78,216,0.42), transparent 62%),
            radial-gradient(900px 600px at ${86 - drift * 2}% 4%, rgba(246,196,83,0.20), transparent 64%),
            radial-gradient(1000px 760px at 52% 112%, rgba(67,56,202,0.32), transparent 66%),
            linear-gradient(145deg, #050b16 0%, #08101d 48%, #050914 100%)`,
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.62,
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          maskImage: 'radial-gradient(ellipse at 50% 45%, black 28%, transparent 82%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -160,
          top: 80,
          width: 640,
          height: 640,
          borderRadius: '50%',
          background: 'rgba(29,78,216,0.22)',
          filter: 'blur(120px)',
          transform: `scale(${pulse})`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -130,
          top: 420,
          width: 560,
          height: 560,
          borderRadius: '50%',
          background: 'rgba(246,196,83,0.11)',
          filter: 'blur(130px)',
          transform: `scale(${2 - pulse})`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(2,6,14,0.55) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
