import { router, useLocalSearchParams } from 'expo-router';
import { Back, Body, Bullets, Button, Card, Eyebrow, Label, Screen, Title } from '@/components/ui';
import { toggle, useAnswers } from '@/lib/onboarding';

// Consent before the faith and story questions (milestone 1 review, 26 Nov, item 2: product, UX, pastoral).
// Religion and marital history are special category data, so each needs its own explicit, dated consent
// (UK GDPR Article 9). WORDING IS DRAFT: the pastoral reviewer and the solicitor check it before any tester
// sees it, and the server records it with a wording version (give_consent in the 30 Nov migration draft).
// "Not now" never blocks the person from leaving; it just means these questions aren't asked.
type K = 'faith' | 'story';
const COPY: Record<K, { eyebrow: string; title: string; why: string; keep: string[]; see: string; preview: string[]; next: string }> = {
  faith: {
    eyebrow: 'Before the faith questions',
    title: 'Your faith is yours to share',
    why: 'Covenant introduces Christians for marriage, so the next questions ask about your church and your faith. This is personal, and the law treats it with extra care. We only ask with your clear permission.',
    keep: ['Your answers stay with your account. Nobody else can read them.', 'They’re used only to suggest introductions, never for adverts, never sold, and never sent to AI.', 'You can change an answer, or take back this permission and delete them, at any time in Me.'],
    see: 'What someone you’re introduced to will see',
    preview: ['The church family you belong to, and where you hope to worship', 'Things you share and things to talk about, in words, never a score', 'Never your answers one by one'],
    next: '/faith'
  },
  story: {
    eyebrow: 'Before your story',
    title: 'Your story is safe with us',
    why: 'Next we ask whether you’ve been married before. Churches teach differently about marriage after divorce, so this helps us introduce you only to people who can marry you with a clear conscience.',
    keep: ['It stays with your account, and you never need to explain what happened.', 'It’s never used for adverts, never sold and never sent to AI.', 'You can change it, or take back this permission and delete it, at any time in Me.'],
    see: 'What someone you’re introduced to will see',
    preview: ['Nothing about your story until you both say yes to the faith summary', 'Then only what you choose to tell them in conversation', 'Never who has chosen not to be introduced to you'],
    next: '/story'
  }
};

export default function Consent() {
  const { k } = useLocalSearchParams<{ k: K }>();
  const kind: K = k === 'story' ? 'story' : 'faith';
  const c = COPY[kind];
  const { a, set } = useAnswers();
  const yes = () => { set({ consents: a.consents.includes(kind) ? a.consents : toggle(a.consents, kind) }); router.push(c.next as never); };
  return (
    <Screen foot={<>
      <Button kind="primary" label="Yes, I agree" onPress={yes} />
      <Button label="Not now" onPress={() => router.back()} />
    </>}>
      <Back onPress={() => router.back()} />
      <Eyebrow>{c.eyebrow}</Eyebrow>
      <Title>{c.title}</Title>
      <Body>{c.why}</Body>
      <Label>How we look after it</Label>
      <Bullets items={c.keep} />
      <Card>
        <Label>{c.see}</Label>
        <Bullets items={c.preview} />
      </Card>
      <Body small muted>Draft wording, to be checked before anyone uses the app. In this test version nothing is saved.</Body>
    </Screen>
  );
}
