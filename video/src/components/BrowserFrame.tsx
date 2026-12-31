import {Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Chapter} from '../config';

interface BrowserFrameProps {
  chapter: Chapter;
  enterDelay?: number;
}

const FRAME_WIDTH = 1168;
const VIEWPORT_HEIGHT = 738;

export const BrowserFrame: React.FC<BrowserFrameProps> = ({chapter, enterDelay = 10}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const enter = spring({
    frame: frame - enterDelay,
    fps,
    config: {damping: 18, stiffness: 75, mass: 0.9},
  });
  const float = Math.sin((frame + Number(chapter.number) * 19) / 34) * 4;
  const scroll = interpolate(frame, [18, chapter.duration - 8], [chapter.scrollFrom, chapter.scrollTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const renderedHeight = (chapter.imageHeight / chapter.imageWidth) * FRAME_WIDTH;

  return (
    <div
      style={{
        position: 'relative',
        width: FRAME_WIDTH,
        opacity: enter,
        transform: `translateX(${(1 - enter) * 76}px) translateY(${float}px) scale(${0.94 + enter * 0.06})`,
        transformOrigin: '50% 50%',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: -22,
          borderRadius: 38,
          background: `radial-gradient(ellipse at 50% 45%, ${chapter.accent}30, transparent 70%)`,
          filter: 'blur(30px)',
        }}
      />
      <div
        style={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 26,
          border: '1px solid rgba(255,255,255,0.16)',
          backgroundColor: 'rgba(11,18,31,0.92)',
          boxShadow:
            '0 40px 90px rgba(0,0,0,0.58), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.12)',
        }}
      >
        <div
          style={{
            height: 46,
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '0 18px',
            borderBottom: '1px solid rgba(255,255,255,0.09)',
            background: 'linear-gradient(180deg, rgba(34,45,65,0.92), rgba(15,24,39,0.96))',
          }}
        >
          <span style={{width: 10, height: 10, borderRadius: '50%', background: '#ff6b6b'}} />
          <span style={{width: 10, height: 10, borderRadius: '50%', background: '#f7c948'}} />
          <span style={{width: 10, height: 10, borderRadius: '50%', background: '#4ade80'}} />
          <div
            style={{
              marginLeft: 18,
              flex: 1,
              height: 26,
              borderRadius: 99,
              border: '1px solid rgba(255,255,255,0.08)',
              background: 'rgba(5,11,22,0.64)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'rgba(255,255,255,0.45)',
              fontSize: 12,
              letterSpacing: '0.07em',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            scholars-arena.app/{chapter.id}
          </div>
          <div
            style={{
              padding: '4px 9px',
              borderRadius: 99,
              background: 'rgba(246,196,83,0.12)',
              border: '1px solid rgba(246,196,83,0.3)',
              color: '#ffe4b1',
              fontSize: 10,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              fontFamily: 'Arial, sans-serif',
            }}
          >
            Live
          </div>
        </div>
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: VIEWPORT_HEIGHT,
            overflow: 'hidden',
            backgroundColor: '#050b16',
          }}
        >
          <Img
            src={staticFile(chapter.image)}
            style={{
              display: 'block',
              width: FRAME_WIDTH,
              height: 'auto',
              transform: `translateY(${-scroll}px)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              background:
                'linear-gradient(180deg, rgba(5,11,22,0.04) 0%, transparent 16%, transparent 82%, rgba(5,11,22,0.34) 100%)',
            }}
          />
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          left: 24,
          right: 24,
          bottom: -28,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${chapter.accent}66, transparent)`,
          filter: 'blur(1px)',
        }}
      />
    </div>
  );
};
