import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {LogoMark} from '../components/LogoMark';
import {COLORS} from '../config';

export const IntroScene: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const title = spring({frame: frame - 8, fps, config: {damping: 18, stiffness: 80}});
  const copy = spring({frame: frame - 22, fps, config: {damping: 18, stiffness: 80}});
  const cardOne = spring({frame: frame - 20, fps, config: {damping: 16, stiffness: 72}});
  const cardTwo = spring({frame: frame - 34, fps, config: {damping: 16, stiffness: 72}});
  const cardThree = spring({frame: frame - 48, fps, config: {damping: 16, stiffness: 72}});
  const rotate = interpolate(frame, [0, 120], [-6, 2]);
  const floatOne = Math.sin(frame / 28) * 8;
  const floatTwo = Math.sin(frame / 24 + 1.8) * 7;
  const floatThree = Math.sin(frame / 30 + 3.2) * 6;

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
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: 'rgba(255,255,255,0.4)',
          }}
        >
          Product demo · 2026
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: -120,
          top: 180,
          width: 760,
          height: 760,
          borderRadius: '50%',
          border: '1px solid rgba(246,196,83,0.13)',
          boxShadow: '0 0 0 70px rgba(246,196,83,0.025), 0 0 0 150px rgba(29,78,216,0.035)',
          transform: `scale(${1 + Math.sin(frame / 70) * 0.025})`,
        }}
      />

      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 252,
          width: 870,
          opacity: title,
          transform: `translateY(${(1 - title) * 42}px)`,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 16px',
            borderRadius: 99,
            border: '1px solid rgba(246,196,83,0.32)',
            background: 'rgba(246,196,83,0.10)',
            color: COLORS.goldSoft,
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: COLORS.mint,
              boxShadow: '0 0 12px rgba(125,255,196,0.9)',
            }}
          />
          JSS3 & SS3 · WAEC · NECO
        </div>

        <h1
          style={{
            margin: '34px 0 0',
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 112,
            lineHeight: 0.98,
            letterSpacing: '-0.055em',
            fontWeight: 700,
          }}
        >
          Study sharper.
          <br />
          <span
            style={{
              background: `linear-gradient(90deg, ${COLORS.goldSoft}, ${COLORS.gold} 54%, #e69b19)`,
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              textShadow: '0 0 50px rgba(246,196,83,0.14)',
            }}
          >
            Enter the Arena.
          </span>
        </h1>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 700,
          width: 760,
          opacity: copy,
          transform: `translateY(${(1 - copy) * 26}px)`,
        }}
      >
        <p
          style={{
            margin: 0,
            maxWidth: 710,
            fontSize: 25,
            lineHeight: 1.52,
            color: 'rgba(238,242,255,0.7)',
          }}
        >
          Mock exams, subject notes, active recall and personal progress — built in one
          focused space for Nigerian secondary school scholars.
        </p>
        <div style={{display: 'flex', gap: 12, marginTop: 30}}>
          {['Mock practice', 'Active recall', 'Progress tied to you'].map((label) => (
            <div
              key={label}
              style={{
                padding: '10px 15px',
                borderRadius: 99,
                border: '1px solid rgba(255,255,255,0.12)',
                background: 'rgba(255,255,255,0.045)',
                color: 'rgba(255,255,255,0.76)',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          right: 66,
          top: 150,
          width: 790,
          height: 760,
          perspective: 1600,
        }}
      >
        <div
          style={{
            position: 'absolute',
            right: 42,
            top: 152,
            width: 600,
            borderRadius: 30,
            border: '1px solid rgba(255,255,255,0.16)',
            background: 'linear-gradient(145deg, rgba(22,34,54,0.96), rgba(9,16,29,0.95))',
            boxShadow: '0 44px 100px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.12)',
            padding: 30,
            opacity: cardOne,
            transform: `translateY(${(1 - cardOne) * 90 + floatOne}px) rotateY(${rotate}deg) rotateZ(${rotate * 0.35}deg) scale(${0.9 + cardOne * 0.1})`,
            transformOrigin: '50% 50%',
          }}
        >
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
            <div>
              <div
                style={{
                  color: COLORS.gold,
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                }}
              >
                Arena preview · Timed drill
              </div>
              <div style={{fontSize: 25, fontWeight: 800, marginTop: 8}}>Mathematics · SS3</div>
            </div>
            <div
              style={{
                padding: '8px 12px',
                borderRadius: 12,
                border: '1px solid rgba(246,196,83,0.32)',
                background: 'rgba(246,196,83,0.10)',
                color: COLORS.goldSoft,
                fontSize: 16,
                fontWeight: 800,
              }}
            >
              00:42
            </div>
          </div>
          <div
            style={{
              marginTop: 24,
              borderRadius: 18,
              border: '1px solid rgba(255,255,255,0.10)',
              background: 'rgba(5,11,22,0.52)',
              padding: 22,
              fontSize: 20,
              lineHeight: 1.45,
            }}
          >
            If y = 3x² − 4x + 7, find dy/dx at x = 2.
          </div>
          <div style={{display: 'flex', gap: 12, marginTop: 14}}>
            <div
              style={{
                flex: 1,
                padding: '16px 18px',
                borderRadius: 14,
                border: '1px solid rgba(255,255,255,0.10)',
                background: 'rgba(255,255,255,0.035)',
                fontSize: 17,
                color: 'rgba(255,255,255,0.66)',
              }}
            >
              A. 6
            </div>
            <div
              style={{
                flex: 1,
                padding: '16px 18px',
                borderRadius: 14,
                border: '1px solid rgba(125,255,196,0.5)',
                background: 'rgba(16,185,129,0.16)',
                color: '#c8ffe8',
                fontSize: 17,
                fontWeight: 700,
              }}
            >
              B. 8 ✓
            </div>
          </div>
          <div style={{display: 'flex', gap: 10, marginTop: 20}}>
            {['Instant explanation', 'Try history', 'Card mastery'].map((tag) => (
              <div
                key={tag}
                style={{
                  padding: '7px 10px',
                  borderRadius: 99,
                  background: 'rgba(255,255,255,0.06)',
                  color: 'rgba(255,255,255,0.52)',
                  fontSize: 11,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            left: -90,
            top: 66,
            width: 260,
            padding: 22,
            borderRadius: 24,
            border: '1px solid rgba(125,255,196,0.28)',
            background: 'linear-gradient(145deg, rgba(17,43,48,0.96), rgba(9,21,31,0.95))',
            boxShadow: '0 26px 70px rgba(0,0,0,0.45)',
            opacity: cardTwo,
            transform: `translateY(${(1 - cardTwo) * 70 + floatTwo}px) rotateZ(-4deg) scale(${0.88 + cardTwo * 0.12})`,
          }}
        >
          <div style={{fontSize: 11, letterSpacing: '0.18em', color: COLORS.mint, fontWeight: 800}}>
            RECALL STREAK
          </div>
          <div style={{fontFamily: 'Georgia, serif', fontSize: 48, marginTop: 10, fontWeight: 700}}>
            12 days
          </div>
          <div style={{display: 'flex', gap: 6, marginTop: 14}}>
            {[0.4, 0.68, 0.52, 0.86, 0.74, 1].map((height, index) => (
              <div
                key={index}
                style={{
                  flex: 1,
                  height: 54,
                  display: 'flex',
                  alignItems: 'flex-end',
                  borderRadius: 8,
                  background: 'rgba(255,255,255,0.055)',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: '100%',
                    height: `${height * 100}%`,
                    borderRadius: 8,
                    background: 'linear-gradient(180deg, #7dffc4, #10b981)',
                  }}
                />
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            position: 'absolute',
            right: 0,
            bottom: 76,
            width: 278,
            padding: 22,
            borderRadius: 24,
            border: '1px solid rgba(246,196,83,0.28)',
            background: 'linear-gradient(145deg, rgba(50,39,16,0.94), rgba(17,19,29,0.96))',
            boxShadow: '0 26px 70px rgba(0,0,0,0.45)',
            opacity: cardThree,
            transform: `translateY(${(1 - cardThree) * 72 + floatThree}px) rotateZ(4deg) scale(${0.88 + cardThree * 0.12})`,
          }}
        >
          <div style={{fontSize: 11, letterSpacing: '0.18em', color: COLORS.gold, fontWeight: 800}}>
            LEADERBOARD
          </div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 10, marginTop: 10}}>
            <div style={{fontFamily: 'Georgia, serif', fontSize: 46, fontWeight: 700}}>#08</div>
            <div style={{fontSize: 14, color: 'rgba(255,255,255,0.55)'}}>this week</div>
          </div>
          <div style={{fontSize: 14, color: 'rgba(255,255,255,0.65)', marginTop: 12}}>
            Keep climbing with every drill.
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 96,
          bottom: 45,
          fontSize: 11,
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.32)',
        }}
      >
        A guided product walkthrough
      </div>
      <div
        style={{
          position: 'absolute',
          right: 96,
          bottom: 45,
          fontSize: 11,
          letterSpacing: '0.3em',
          textTransform: 'uppercase',
          color: 'rgba(255,255,255,0.32)',
        }}
      >
        Scholars Arena · Study smarter
      </div>
    </AbsoluteFill>
  );
};
