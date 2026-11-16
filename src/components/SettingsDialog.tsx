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
      </VStack>
    </Dialog>
  );
}
