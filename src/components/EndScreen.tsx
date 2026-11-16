// The end of a trip: how far you travelled, a share button, the countdown, and now (not before) what the middle
// answers were for each prompt.

import {useEffect, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {totalDistance, totalScore} from '../lib/game';
import type {GameState} from '../lib/game';
import {distanceFor, middleAnswers} from '../lib/score';
import {browserShareEnv, MESSAGES, shareResult, shareText} from '../lib/share';
import {drawShareImage} from '../lib/shareImage';
import {verdictFor} from '../lib/verdict';
import {Countdown} from './Countdown';
import {PixelIcon} from './PixelIcon';
import {biomeIndexAt} from '../lib/route';
import {Scene} from './Scene';

type Props = {state: GameState; route: readonly Biome[]; isStill: boolean; day: number; isTest: boolean; onAgain?: () => void; onDaily?: () => void};

export function EndScreen({state, route, isStill, day, isTest, onAgain, onDaily}: Props) {
  const [status, setStatus] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);

  const verdicts = state.results.map((r) => (r ? verdictFor(r) : null));
  const distance = totalDistance(state);

  const share = async () => {
    const icons = verdicts.map((v) => v?.icon ?? 'zzz');
    const outcome = await shareResult(
      shareText(day, distance, icons),
      () =>
        drawShareImage({
          day,
          distance,
          score: totalScore(state),
          route,
          icons,
          points: state.results.map((r) => r?.score ?? 0),
        }),
      `midillion-${day}.png`,
      browserShareEnv(),
    );
    setStatus(MESSAGES[outcome]);
  };

  return (
    <main className="mid-world">
      <Scene biome={route[biomeIndexAt(route, distance)]!} richness={Math.min(1, distance / (route.length * 1000))} isStill={isStill} withTraveller />
      <section className="mid-card mid-card-end" aria-label="Your trip">
        <VStack gap={4} align="start">
          <span className="mid-kicker">Trip over · {totalScore(state)} points</span>
          <h1 className="mid-giant" ref={heading} tabIndex={-1}>
            {distance.toLocaleString('en-US')} m
          </h1>
          {onAgain ? (
            <Button variant="primary" size="lg" label="Play again" onClick={onAgain} />
          ) : (
            <Button variant="primary" size="lg" label="Share" onClick={share} />
          )}
          <Text color="secondary" aria-live="polite">
            {status}
          </Text>
          {onAgain ? (
            <Button variant="secondary" size="lg" label="Back to today" onClick={onDaily} />
          ) : isTest ? (
            <Button
              variant="secondary"
              size="lg"
              label="Next test day"
              onClick={() => {
                window.location.search = `?day=${day + 1}`;
              }}
            />
          ) : (
            <Countdown />
          )}
          <div className="mid-recap">
            {state.prompts.map((p, index) => {
              const r = state.results[index];
              const v = verdicts[index];
              const middle = middleAnswers(p.answers).map((a) => a.name).join(', ');
              return (
                <div key={p.id} className="mid-recap-row">
                  {v && <PixelIcon icon={v.icon} />}
                  <VStack gap={1} align="start">
                    <Text weight="semibold">{p.text}</Text>
                    <Text color="secondary" type="supporting">
                      {r && r.input !== '' ? `You said ${r.name ?? r.input}: ${v?.name}, +${distanceFor(r.score)} m.` : 'You passed.'}
                    </Text>
                    <Text type="supporting">The middle answers were {middle}.</Text>
                  </VStack>
                </div>
              );
            })}
          </div>
        </VStack>
      </section>
    </main>
  );
}
