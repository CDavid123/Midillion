// One prompt: the scenery, the question and the box to type the answer in. CP1: the box is not wired up yet.

import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {Scene} from './Scene';

type Props = {biome: Biome; isStill: boolean; prompt: string; index: number; total: number};

export function PromptScreen({biome, isStill, prompt, index, total}: Props) {
  const [answer, setAnswer] = useState('');
  return (
    <main className="mid-page">
      <Scene biome={biome} isStill={isStill} />
      <div className="mid-panel">
        <VStack gap={5} align="start">
          <span className="mid-kicker">
            Prompt {index} of {total} · {biome.name}
          </span>
          <h1 className="mid-prompt">{prompt}</h1>
          <TextInput label="Your answer" value={answer} onChange={setAnswer} size="lg" placeholder="Type a name" />
          <Button variant="primary" size="lg" label="Answer" onClick={() => undefined} />
          <Text color="secondary" type="supporting">
            Score by how close you are to the middle of the crowd's ranking. The ranking is estimated.
          </Text>
        </VStack>
      </div>
    </main>
  );
}
