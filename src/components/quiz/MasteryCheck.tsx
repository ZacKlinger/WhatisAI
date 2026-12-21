import { trackAnalytics } from '@/lib/analytics';
import { useEffect, useRef, useState } from 'react';
import type { Item } from '@/lib/items';
import { itemKey } from '@/lib/items';
import { enrollReview, recordCalibration, setModuleStatus } from '@/lib/progress';
import { useHydrated, useProgress } from '@/lib/useProgress';
import ItemView, { type ItemResult } from './ItemView';

interface Props {
  moduleId: string;
  items: Item[];
  nextHref?: string;
  nextTitle?: string;
}

const PASS = 0.8;

export default function MasteryCheck({ moduleId, items, nextHref, nextTitle }: Props) {
  const progress = useProgress();
  const hydrated = useHydrated();
  const [phase, setPhase] = useState<'intro' | 'run' | 'done'>('intro');
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<ItemResult[]>([]);
  const [attempt, setAttempt] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (phase === 'intro') return;
    const heading = stepHeading.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    const top = heading.getBoundingClientRect().top;
    if (top < 90 || top > window.innerHeight / 2) heading.scrollIntoView({ block: 'start' });
  }, [phase, idx]);

  const status = hydrated ? progress.modules[moduleId]?.status : undefined;
  const best = hydrated ? progress.modules[moduleId]?.score : undefined;

  if (!items.length) return null;

  function start() {
    trackAnalytics('mastery_started', { module_id: moduleId });
    setPhase('run');
    setIdx(0);
    setResults([]);
    setAttempt((a) => a + 1);
  }

  function onResult(r: ItemResult) {
    setResults((rs) => [...rs, r]);
    if (r.confidence !== undefined) recordCalibration(r.confidence, r.correct, 'mastery');
  }

  function next() {
    if (idx + 1 < items.length) setIdx(idx + 1);
    else finish();
  }

  function finish() {
    const all = results;
    const score = all.reduce((s, r) => s + r.credit, 0) / items.length;
    setModuleStatus(moduleId, score >= PASS ? 'mastered' : 'completed', score);
    enrollReview(items.map((it) => itemKey(moduleId, it.id)));
    setPhase('done');
    trackAnalytics('mastery_completed', { module_id: moduleId });
  }

  if (phase === 'intro') {
    return (
      <div className="widget">
        <div className="widget-head">
          <div>
            <div className="widget-kicker">{items.length} questions · {Math.round(PASS * 100)}% to master</div>
            <h2 className="h3" style={{ marginTop: 4 }}>Mastery check</h2>
          </div>
          {status === 'mastered' && <span className="pill pill-good">Mastered{best ? ` · ${Math.round(best * 100)}%` : ''}</span>}
          {status === 'placed' && <span className="pill" style={{ color: 'var(--c4)' }}>Placed out</span>}
        </div>
        <p className="muted" style={{ margin: '0 0 16px' }}>Choose an answer, then say how sure you are. Only your answer counts toward the score. You’ll get an explanation each time and can try again whenever you like.</p>
        <button type="button" className="btn btn-primary" disabled={!hydrated} onClick={start}>
          {status === 'mastered' ? 'Retake' : 'Start'}
        </button>
      </div>
    );
  }

  if (phase === 'run') {
    const item = items[idx];
    return (
      <div className="widget">
        <div className="widget-head">
          <h2 ref={stepHeading} tabIndex={-1} className="small muted" style={{ scrollMarginTop: 'calc(var(--nav-h) + 28px)' }}>Question {idx + 1} of {items.length}</h2>
          <div className="bar" style={{ width: 140 }}><span style={{ width: `${(idx / items.length) * 100}%` }} /></div>
        </div>
        <ItemView key={`${item.id}-${attempt}`} item={item} seed={`${item.id}-${attempt}`} wager onResult={onResult} onNext={next}
          nextLabel={idx + 1 < items.length ? 'Next question' : 'See results'} />
      </div>
    );
  }

  const score = results.reduce((s, r) => s + r.credit, 0) / items.length;
  const passed = score >= PASS;
  const missed = items.filter((_, i) => !results[i].correct);
  return (
    <div className={`widget aura ${passed ? 'aura-t2' : 'aura-t4'}`} style={{ borderColor: 'transparent' }}>
      <h2 ref={stepHeading} tabIndex={-1} className="h3" style={{ scrollMarginTop: 'calc(var(--nav-h) + 28px)' }}>{passed ? 'Lesson mastered' : 'Lesson complete'}</h2>
      <div className="display" style={{ fontSize: 'clamp(2.4rem,6vw,3.6rem)', margin: '6px 0 4px' }}>{Math.round(score * 100)}%</div>
      <p style={{ margin: '0 0 16px', maxWidth: '52ch' }}>
        {passed ? 'These questions will come back for review so you can see what you remember.' : 'You can keep going or try again for 80%. A retake won’t lower your best score.'}
      </p>
      {missed.length > 0 && <details style={{ marginBottom: 18 }}>
        <summary style={{ cursor: 'pointer' }}>Review {missed.length === 1 ? 'one question' : `${missed.length} questions`} you missed</summary>
        <ul style={{ paddingLeft: '1.3em' }}>{missed.map(item => <li key={item.id} style={{ marginTop: 12 }}>
          <strong>{item.prompt}</strong>
          <div>{item.explain}</div>
        </li>)}</ul>
      </details>}
      <div className="row">
        {nextHref && <a href={nextHref} className="btn btn-primary btn-wrap">Next: {nextTitle}</a>}
        <button type="button" className="btn btn-secondary" onClick={start}>Retake</button>
      </div>
    </div>
  );
}
