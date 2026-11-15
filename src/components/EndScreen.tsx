// The end of a trip: how far you travelled, and now (not before) what the middle answers were for each prompt.

import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {totalDistance, totalScore} from '../lib/game';
import type {GameState} from '../lib/game';
import {distanceFor, FEEDBACK, middleAnswers} from '../lib/score';
import {Scene} from './Scene';

type Props = {state: GameState; route: readonly Biome[]; isStill: boolean; onAgain: () => void};

export function EndScreen({state, route, isStill, onAgain}: Props) {
  return (
    <main className="mid-world">
      <Scene biome={route[route.length - 1]!} richness={1} isStill={isStill} withTraveller />
      <section className="mid-card mid-card-end" aria-label="Your trip">
        <VStack gap={4} align="start">
          <span className="mid-kicker">Trip over · {totalScore(state)} points</span>
          <h1 className="mid-giant">{totalDistance(state).toLocaleString('en-US')} m</h1>
          <div className="mid-recap">
            {state.prompts.map((p, index) => {
              const r = state.results[index];
              const middle = middleAnswers(p.answers)
                .map((a) => a.name)
                .join(', ');
              return (
                <VStack key={p.id} gap={1} align="start">
                  <Text weight="semibold">{p.text}</Text>
                  <Text color="secondary" type="supporting">
                    {r && r.input !== ''
                      ? `You said ${r.name ?? r.input}. ${FEEDBACK[r.band]} +${distanceFor(r.score)} m.`
                      : 'You passed.'}
                  </Text>
                  <Text type="supporting">The middle answers were {middle}.</Text>
                </VStack>
              );
            })}
          </div>
          <Button variant="primary" size="lg" label="Play again" onClick={onAgain} />
        </VStack>
      </section>
    </main>
  );
}
