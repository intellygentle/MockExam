import {AbsoluteFill} from 'remotion';
import {TransitionSeries, linearTiming} from '@remotion/transitions';
import {fade} from '@remotion/transitions/fade';
import {slide} from '@remotion/transitions/slide';
import {Background} from './components/Background';
import {
  CHAPTERS,
  INTRO_DURATION,
  OUTRO_DURATION,
  TRANSITION_DURATION,
} from './config';
import {IntroScene} from './scenes/IntroScene';
import {OutroScene} from './scenes/OutroScene';
import {WalkthroughScene} from './scenes/WalkthroughScene';

export const videoDuration =
  INTRO_DURATION +
  CHAPTERS.reduce((total, chapter) => total + chapter.duration, 0) +
  OUTRO_DURATION -
  TRANSITION_DURATION * (CHAPTERS.length + 1);

export const VideoComposition: React.FC = () => {
  return (
    <AbsoluteFill>
      <Background />
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={INTRO_DURATION}>
          <IntroScene />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({durationInFrames: TRANSITION_DURATION})}
        />

        {CHAPTERS.map((chapter, index) => (
          <TransitionSeries.Sequence
            key={chapter.id}
            durationInFrames={chapter.duration}
          >
            <WalkthroughScene
              chapter={chapter}
              index={index}
              total={CHAPTERS.length}
            />
          </TransitionSeries.Sequence>
        )).flatMap((sequence, index) => [
          sequence,
          <TransitionSeries.Transition
            key={`${CHAPTERS[index].id}-transition`}
            presentation={
              index % 2 === 0
                ? slide({direction: 'from-right'})
                : fade()
            }
            timing={linearTiming({durationInFrames: TRANSITION_DURATION})}
          />,
        ])}

        <TransitionSeries.Sequence durationInFrames={OUTRO_DURATION}>
          <OutroScene />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
