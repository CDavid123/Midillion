// Account: sign in with Google (to keep Unlimited on every device), sign out, or delete everything stored about you.
// The delete asks once more inside the dialog (no browser confirm box).

import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {accountOf, deleteAccount, googleUrl, signOut} from '../lib/auth';

type Props = {isOpen: boolean; onOpenChange: (open: boolean) => void; unlimited: boolean; onChanged: () => void};

export async function goToGoogle(setError: (e: string) => void): Promise<void> {
  const url = await googleUrl(`${location.origin}/`);
  if (url) location.assign(url);
  else setError('Sign-in is not available right now. Try again later.');
}

export function AccountDialog({isOpen, onOpenChange, unlimited, onChanged}: Props) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');
  const account = accountOf();
  const signedIn = account !== null && !account.anonymous;

  const remove = async () => {
    if (await deleteAccount()) {
      setConfirming(false);
      onChanged();
    } else setError('Could not delete the account. Check your connection and try again.');
  };

  return (
    <Dialog isOpen={isOpen} onOpenChange={onOpenChange} padding={4}>
      <DialogHeader title="Account" onOpenChange={onOpenChange} />
      <VStack gap={4} align="start">
        {!signedIn ? (
          <>
            <Text>Sign in with Google to keep Unlimited on every device. You do not need an account for the daily trip.</Text>
            <Text color="secondary">Midillion stores your Google email and an account id. Nothing else from Google.</Text>
            <Button variant="primary" label="Sign in with Google" onClick={() => void goToGoogle(setError)} />
          </>
        ) : confirming ? (
          <>
            <Text>This deletes your account, your scores and your Unlimited purchase, for good. A deleted purchase is not refunded.</Text>
            <HStack gap={2} wrap="wrap">
              <Button variant="primary" label="Delete for good" onClick={() => void remove()} />
              <Button variant="secondary" label="Keep my account" onClick={() => setConfirming(false)} />
            </HStack>
          </>
        ) : (
          <>
            <Text>Signed in as {account.email ?? 'a Google account'}.</Text>
            <Text color="secondary">{unlimited ? 'You have Unlimited.' : 'You have the free plan.'}</Text>
            <HStack gap={2} wrap="wrap">
              <Button
                variant="secondary"
                label="Sign out"
                onClick={() => {
                  signOut();
                  onChanged();
                }}
              />
              <Button variant="ghost" label="Delete my account" onClick={() => setConfirming(true)} />
            </HStack>
          </>
        )}
        {error && <Text aria-live="polite">{error}</Text>}
      </VStack>
    </Dialog>
  );
}
