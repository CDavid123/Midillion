// The title screen: the scenery on top, the giant name and the rule underneath.

import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {Scene} from './Scene';

type Props = {biome: Biome; isStill: boolean; onPlay: () => void};

export function TitleScreen({biome, isStill, onPlay}: Props) {
  return (
    <main className="mid-page">
      <Scene biome={biome} isStill={isStill} withTraveller />
      <div className="mid-panel">
        <VStack gap={6} align="start">
          <h1 className="mid-giant">Midillion</h1>
          <Text type="large">
            Name something. Not the first thing everyone says, and not the strangest. Type the answer in the middle.
          </Text>
          <Button variant="primary" size="lg" label="Play" onClick={onPlay} />
        </VStack>
      </div>
    </main>
  );
}
