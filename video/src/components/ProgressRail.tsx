import {interpolate, useCurrentFrame} from 'remotion';
import {CHAPTERS, COLORS} from '../config';

interface ProgressRailProps {
  activeIndex: number;
  duration: number;
}

export const ProgressRail: React.FC<ProgressRailProps> = ({activeIndex, duration}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 92,
        right: 92,
        bottom: 27,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        zIndex: 20,
        fontFamily: 'Arial, sans-serif',
      }}
    >
      {CHAPTERS.map((chapter, index) => {
        const active = index === activeIndex;
        const complete = index < activeIndex;
        const segmentProgress =
          index === activeIndex ? progress : complete ? 1 : 0;

        return (
          <div key={chapter.id} style={{flex: 1}}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 7,
                color: active ? COLORS.white : 'rgba(255,255,255,0.36)',
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
              }}
            >
              <span>{chapter.number} · {chapter.label}</span>
              {active ? (
                <span style={{color: chapter.accent}}>Now</span>
              ) : (
                <span style={{width: 4}} />
              )}
            </div>
            <div
              style={{
                height: 3,
                borderRadius: 99,
                overflow: 'hidden',
                background: 'rgba(255,255,255,0.12)',
              }}
            >
              <div
                style={{
                  width: `${segmentProgress * 100}%`,
                  height: '100%',
                  borderRadius: 99,
                  background: `linear-gradient(90deg, ${chapter.accent}, ${COLORS.goldSoft})`,
                  boxShadow: active ? `0 0 14px ${chapter.accent}` : 'none',
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};
