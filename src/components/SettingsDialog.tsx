import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Switch} from '@astryxdesign/core/Switch';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import type {Motion, Settings} from '../lib/settings';

type Props = {isOpen: boolean; onOpenChange: (open: boolean) => void; settings: Settings; onChange: (next: Settings) => void};

export function SettingsDialog({isOpen, onOpenChange, settings, onChange}: Props) {
  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} padding={4}>
      <DialogHeader title="Settings" onOpenChange={onOpenChange} />
      <VStack gap={4}>
        <Switch label="Sound" value={settings.sound} onChange={(sound) => onChange({...settings, sound})} />
        <Switch label="30 second timer" value={settings.timer} onChange={(timer) => onChange({...settings, timer})} />
        <VStack gap={2}>
          <Text>Motion</Text>
          <SegmentedControl label="Motion" value={settings.motion} onChange={(motion) => onChange({...settings, motion: motion as Motion})}>
            <SegmentedControlItem value="device" label="Like my device" />
            <SegmentedControlItem value="less" label="Less" />
            <SegmentedControlItem value="full" label="Full" />
          </SegmentedControl>
        </VStack>
        <VStack gap={2}>
          <Text type="label">Privacy</Text>
          <Text type="supporting">
            To rank your trip, the game signs you in with a random anonymous id and stores that id with your day, distance
            and score. No names, emails or typed answers leave your device. Data is hosted by Supabase and the site by Vercel.
            Settings and stats stay in your browser. Questions or deletion: david.cuzmin@gmail.com
          </Text>
        </VStack>
      </VStack>
    </Dialog>
  );
}
