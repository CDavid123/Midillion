import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import type {DayRecord} from '../lib/save';
import {computeStats} from '../lib/stats';

type Props = {isOpen: boolean; onOpenChange: (open: boolean) => void; history: readonly DayRecord[]; today: number};

export function StatsDialog({isOpen, onOpenChange, history, today}: Props) {
  const s = computeStats(history, today);
  const figures: Array<[string, string]> = [
    ['Trips', String(s.played)],
    ['Average', `${s.average.toLocaleString('en-US')} m`],
    ['Best', `${s.best.toLocaleString('en-US')} m`],
    ['Streak', String(s.streak)],
  ];
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} padding={4}>
      <DialogHeader title="Stats" onOpenChange={onOpenChange} />
      <VStack gap={4}>
        <HStack gap={4} justify="between">
          {figures.map(([label, value]) => (
            <VStack key={label} gap={1} align="center">
              <span className="mid-stat">{value}</span>
              <Text color="secondary">{label}</Text>
            </VStack>
          ))}
        </HStack>
        <Text color="secondary">Longest streak: {s.maxStreak}</Text>
      </VStack>
    </Dialog>
  );
}
