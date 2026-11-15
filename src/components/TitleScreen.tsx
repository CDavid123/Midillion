// The title screen: the game world fills the screen and the name sits on a card in the middle.

import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {Scene} from './Scene';

type Props = {biome: Biome; isStill: boolean; isMuted: boolean; onToggleMute: () => void; onPlay: () => void};

export function TitleScreen({biome, isStill, isMuted, onToggleMute, onPlay}: Props) {
  return (
    <main className="mid-world">
      <Scene biome={biome} richness={0.2} isStill={isStill} withTraveller />
      <div className="mid-hud">
        <span />
        <span />
        <div className="mid-hudright">
          <span className="mid-chip">
            <Button variant="secondary" size="sm" label={isMuted ? 'Sound off' : 'Sound on'} onClick={onToggleMute} />
          </span>
        </div>
      </div>
      <section className="mid-card mid-card-title" aria-label="Midillion">
        <VStack gap={5} align="start">
          <h1 className="mid-giant">Midillion</h1>
          <Text type="large">
            Name something. Not the first thing everyone says, and not the strangest. The answer in the middle flies furthest.
          </Text>
          <Button variant="primary" size="lg" label="Play" onClick={onPlay} />
        </VStack>
      </section>
    </main>
  );
}
