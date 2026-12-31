import {Composition} from 'remotion';
import {FPS, HEIGHT, WIDTH} from './config';
import {VideoComposition, videoDuration} from './VideoComposition';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ScholarsArenaDemo"
      component={VideoComposition}
      durationInFrames={videoDuration}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
