// Shown when the day's free Endless round is used up. Buying needs a Google account first, so the purchase can be
// restored on any device by signing in.

import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {accountOf, checkoutUrl} from '../lib/auth';
import {goToGoogle} from './AccountDialog';

type Props = {isOpen: boolean; onOpenChange: (open: boolean) => void};

export function UnlimitedDialog({isOpen, onOpenChange}: Props) {
  const [error, setError] = useState('');
  const account = accountOf();
  const signedIn = account !== null && !account.anonymous;

  const buy = async () => {
    const url = await checkoutUrl();
    if (url) location.assign(url);
    else setError('The checkout did not open. Try again in a moment.');
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} padding={4}>
      <DialogHeader title="Unlimited" onOpenChange={onOpenChange} />
      <VStack gap={4} align="start">
        <Text>You have played today's free Endless round. A new one arrives at your local midnight.</Text>
        <Text>Unlimited gives you endless rounds every day. One payment, no subscription.</Text>
        {signedIn ? (
          <Button variant="primary" label="Buy Unlimited" onClick={() => void buy()} />
        ) : (
          <>
            <Text color="secondary">Sign in with Google first, to buy or to restore a purchase.</Text>
            <Button variant="primary" label="Sign in with Google" onClick={() => void goToGoogle(setError)} />
          </>
        )}
        <Text color="secondary">Polar sells Unlimited on Midillion's behalf and handles payment, VAT and refunds.</Text>
        {error && <Text aria-live="polite">{error}</Text>}
      </VStack>
    </Dialog>
  );
}
