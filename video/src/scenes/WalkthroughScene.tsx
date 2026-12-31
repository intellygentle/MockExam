import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {BrowserFrame} from '../components/BrowserFrame';
import {LogoMark} from '../components/LogoMark';
import {ProgressRail} from '../components/ProgressRail';
import {Chapter, COLORS} from '../config';

interface WalkthroughSceneProps {
  chapter: Chapter;
  index: number;
  total: number;
}

export const WalkthroughScene: React.FC<WalkthroughSceneProps> = ({chapter, index, total}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const titleEnter = spring({frame: frame - 8, fps, config: {damping: 18, stiffness: 85}});
  const copyEnter = spring({frame: frame - 18, fps, config: {damping: 18, stiffness: 80}});
  const glow = interpolate(Math.sin(frame / 32), [-1, 1], [0.72, 1]);

  const words = chapter.title.split(' ');
  const tail = words.slice(-2).join(' ');
  const head = words.slice(0, -2).join(' ');

  return (
    <AbsoluteFill style={{fontFamily: 'Arial, sans-serif', color: COLORS.white}}>
      <div
        style={{
          position: 'absolute',
          left: 92,
          right: 92,
          top: 60,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <LogoMark size={40} />
          <div>
            <div
              style={{
                fontSize: 9,
                letterSpacing: '0.38em',
                textTransform: 'uppercase',
                color: 'rgba(255,255,255,0.45)',
                marginBottom: 4,
              }}
            >
              Practice makes perfect
            </div>
            <div style={{fontSize: 23, fontWeight: 800, letterSpacing: '-0.02em'}}>
              Scholars Arena
            </div>
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.42)',
          }}
        >
          <span>Product walkthrough</span>
          <span style={{width: 44, height: 1, background: 'rgba(255,255,255,0.18)'}} />
          <span style={{color: chapter.accent}}>
            {chapter.number} / {String(total).padStart(2, '0')}
          </span>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 92,
          top: 242,
          width: 530,
          opacity: titleEnter,
          transform: `translateY(${(1 - titleEnter) * 34}px)`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            marginBottom: 24,
            color: chapter.accent,
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 34,
              height: 34,
              borderRadius: 12,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: `1px solid ${chapter.accent}66`,
              background: `${chapter.accent}16`,
              letterSpacing: 0,
              fontSize: 13,
              boxShadow: `0 0 24px ${chapter.accent}20`,
            }}
          >
            {chapter.number}
          </span>
          {chapter.eyebrow}
        </div>

        <div
          style={{
            position: 'absolute',
            left: -44,
            top: 86,
            width: 3,
            height: 214,
            borderRadius: 99,
            background: `linear-gradient(180deg, ${chapter.accent}, transparent)`,
            opacity: 0.72 * glow,
          }}
        />

        <h1
          style={{
            margin: 0,
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 65,
            lineHeight: 1.08,
            letterSpacing: '-0.035em',
            fontWeight: 700,
          }}
        >
          {head}{' '}
          <span
            style={{
              color: chapter.accent,
              textShadow: `0 0 42px ${chapter.accent}30`,
            }}
          >
            {tail}
          </span>
        </h1>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 92,
          top: 570,
          width: 510,
          opacity: copyEnter,
          transform: `translateY(${(1 - copyEnter) * 28}px)`,
        }}
      >
        <p
          style={{
            margin: 0,
            fontSize: 22,
            lineHeight: 1.56,
            color: 'rgba(238,242,255,0.72)',
          }}
        >
          {chapter.description}
        </p>

        <div style={{marginTop: 34, display: 'flex', flexDirection: 'column', gap: 15}}>
          {chapter.bullets.map((bullet, bulletIndex) => {
            const bulletEnter = spring({
              frame: frame - 28 - bulletIndex * 7,
              fps,
              config: {damping: 18, stiffness: 90},
            });

            return (
              <div
                key={bullet}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 13,
                  color: 'rgba(255,255,255,0.88)',
                  fontSize: 19,
                  fontWeight: 600,
                  opacity: bulletEnter,
                  transform: `translateX(${(1 - bulletEnter) * -22}px)`,
                }}
              >
                <span
                  style={{
                    width: 26,
                    height: 26,
                    borderRadius: '50%',
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: `${chapter.accent}18`,
                    border: `1px solid ${chapter.accent}55`,
                    color: chapter.accent,
                    fontSize: 13,
                    fontWeight: 900,
                  }}
                >
                  ✓
                </span>
                {bullet}
              </div>
            );
          })}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 660,
          top: 188,
          zIndex: 6,
        }}
      >
        <BrowserFrame chapter={chapter} />
      </div>

      <ProgressRail activeIndex={index} duration={chapter.duration} />
    </AbsoluteFill>
  );
};
