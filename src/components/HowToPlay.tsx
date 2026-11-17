import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';

type Props = {isOpen: boolean; onOpenChange: (open: boolean) => void};

export function HowToPlay({isOpen, onOpenChange}: Props) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} padding={4}>
      <DialogHeader title="How to play" onOpenChange={onOpenChange} />
      <VStack gap={3}>
        <Text>1. Each day you travel through seven places, from calm plains to wilder lands. Every place asks one question, like "Name a famous scientist".</Text>
        <Text>2. Type one answer. The answer most people give first is too obvious. A strange answer is too niche. The one in the middle flies furthest.</Text>
        <Text>3. Your answer pushes the traveller sideways: up to 1,000 m for a perfect answer, 7,000 m for a perfect day.</Text>
        <Text>4. After each answer you get a name for it, like Bullseye, Crowd favourite or Wild card. A pass gives no push.</Text>
        <Text color="secondary">
          The answers are ranked by an estimate written by the game's maker, not by players. At the end of the trip you see which answers were in the middle. A new trip arrives at your local midnight. After the daily trip the game signs in without a name or email and sends only your distance to rank it among the day's players; trips are scored in your browser, so the ranking is for fun.
        </Text>
        <Text color="secondary">Keyboard: type, press Enter to launch, Tab to the buttons.</Text>
      </VStack>
    </Dialog>
  );
}
