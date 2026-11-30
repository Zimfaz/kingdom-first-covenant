import React from 'react';
import { router } from 'expo-router';
import { Back, Body, Button, Eyebrow, Field, Label, Opt, Screen, Title } from '@/components/ui';
import { useAnswers } from '@/lib/onboarding';
import { FAMILIES } from '@/lib/churches';

// Your church (prototype V.church). The six church families come from src/lib/churches.ts (one list for the whole app).

export default function Church() {
  const { a, set } = useAnswers();
  return (
    <Screen foot={<>
      {!a.church && <Body small muted>Choose one to continue.</Body>}
      <Button kind="primary" label={a.setupDone ? 'Save' : 'Next'} disabled={!a.church} onPress={() => (a.setupDone ? router.back() : router.push(a.consents.includes('story') ? '/story' : ('/consent?k=story' as never)))} />
    </>}>
      <Back onPress={() => router.back()} />
      <Eyebrow>About you</Eyebrow>
      <Title>Your church</Title>
      <Body>Which church family do you belong to?</Body>
      {FAMILIES.map((f) => (
        <React.Fragment key={f.id}>
          <Label>{f.label}</Label>
          {f.churches.map((c) => <Opt key={c} label={c} on={a.church === c} onPress={() => set({ church: c })} />)}
        </React.Fragment>
      ))}
      <Field label="Your parish or church (optional)" value={a.parish} onChangeText={(t) => set({ parish: t })} placeholder="e.g. St Anne’s, Leeds" hint="Only shown once you’re talking with someone." />
    </Screen>
  );
}
