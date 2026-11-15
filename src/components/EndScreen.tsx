// The end of a trip: how far you travelled and what each answer did.

import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {totalDistance, totalScore} from '../lib/game';
import type {GameState} from '../lib/game';
import {distanceFor} from '../lib/score';
import {Scene} from './Scene';

type Props = {state: GameState; route: readonly Biome[]; isStill: boolean; onAgain: () => void};

export function EndScreen({state, route, isStill, onAgain}: Props) {
  return (
    <main className="mid-page">
      <Scene biome={route[route.length - 1]!} isStill={isStill} withTraveller />
      <div className="mid-panel">
        <VStack gap={5} align="start">
          <span className="mid-kicker">Trip over · {totalScore(state)} points</span>
          <h1 className="mid-giant">{totalDistance(state).toLocaleString('en-US')} m</h1>
          <VStack gap={2} align="stretch" width="100%">
            {state.prompts.map((p, index) => {
              const r = state.results[index];
              return (
                <HStack key={p.id} gap={3} hAlign="between" vAlign="start">
                  <Text>
                    {route[index]?.name}: {p.text.replace(/\.$/, '')}
                  </Text>
                  <Text weight="medium" hasTabularNumbers>
                    {r ? `${r.name ?? r.input} · ${distanceFor(r.score)} m` : '-'}
                  </Text>
                </HStack>
              );
            })}
          </VStack>
          <Button variant="primary" size="lg" label="Play again" onClick={onAgain} />
        </VStack>
      </div>
    </main>
  );
}
