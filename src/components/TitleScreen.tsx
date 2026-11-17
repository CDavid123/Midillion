// The title screen: the game world fills the screen and the name sits on a card in the middle.

import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {Scene} from './Scene';

export type DayStatus = 'new' | 'partial' | 'done';

type Props = {
  biome: Biome;
  isStill: boolean;
  day: number;
  streak: number;
  status: DayStatus;
  current: number;
  total: number;
  onPlay: () => void;
  onEndless: () => void;
  onHowTo: () => void;
  onStats: () => void;
  onSettings: () => void;
  onAccount?: () => void; // shown only once accounts are switched on
};

export function TitleScreen({biome, isStill, day, streak, status, current, total, onPlay, onEndless, onHowTo, onStats, onSettings, onAccount}: Props) {
  const mainLabel = status === 'new' ? 'Play' : status === 'partial' ? `Continue: prompt ${current + 1} of ${total}` : 'See your trip';
  return (
    <main className="mid-world">
      <Scene biome={biome} richness={0.2} isStill={isStill} withTraveller />
      <section className="mid-card mid-card-title" aria-label="Midillion">
        <VStack gap={5} align="start">
          <h1 className="mid-giant">Midillion</h1>
          <span className="mid-kicker">
            Day {day}
            {streak > 0 ? ` · ${streak} day streak` : ''}
          </span>
          <Text type="large">
            Name something. Not the first thing everyone says, and not the strangest. The answer in the middle flies furthest.
          </Text>
          <Button variant="primary" size="lg" label={mainLabel} onClick={onPlay} />
          <HStack gap={2} wrap="wrap">
            <Button variant="ghost" label="Endless" onClick={onEndless} />
            <Button variant="ghost" label="How to play" onClick={onHowTo} />
            <Button variant="ghost" label="Stats" onClick={onStats} />
            <Button variant="ghost" label="Settings" onClick={onSettings} />
            {onAccount && <Button variant="ghost" label="Account" onClick={onAccount} />}
          </HStack>
        </VStack>
      </section>
    </main>
  );
}
