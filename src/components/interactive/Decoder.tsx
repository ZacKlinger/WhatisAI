import { useState } from 'react';
import { Slider, Widget, palette, rng } from './chart';
import { softmax } from './Softmax';

// Each word (including any attached punctuation) is one token in this tiny model.
// Read the examples in a loop so the model can always continue generating.
const EXAMPLES = [
  'The library closes tonight at six.',
  'We can meet tonight at eight.',
  'The last bus leaves tonight at six.',
  'Our club meets tonight at nine.',
  'The concert starts tonight at eight.',
  'Dinner starts tonight at six.',
];
const START = EXAMPLES[0].split(' ').slice(0, -1);

function buildModel(examples: string[]) {
  const words = examples.join(' ').split(' ');
  const model = new Map<string, Map<string, number>>();
  for (let i = 0; i < words.length; i++) {
    const pair = words[i] + ' ' + words[(i + 1) % words.length];
    const next = words[(i + 2) % words.length];
    const counts = model.get(pair) ?? new Map<string, number>();
    counts.set(next, (counts.get(next) ?? 0) + 1);
    model.set(pair, counts);
  }
  return model;
}

const model = buildModel(EXAMPLES);
function predictions(text: string[], temperature: number) {
  const counts = model.get(text.slice(-2).join(' '))!;
  const entries = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const probabilities = softmax(entries.map(([, count]) => Math.log(count)), temperature);
  return entries.map(([word], i) => ({ word, probability: probabilities[i] }));
}

export default function Decoder() {
  const [temperature, setTemperature] = useState(1);
  const [out, setOut] = useState(START);
  const [seed, setSeed] = useState(3);
  const dist = predictions(out, temperature);

  function step(times = 1) {
    const text = out.slice();
    const random = rng(seed + text.length * 13);
    for (let t = 0; t < times; t++) {
      const choices = predictions(text, temperature);
      let sample = random.next();
      const pick = choices.find(({ probability }) => (sample -= probability) <= 0) ?? choices[choices.length - 1];
      text.push(pick.word);
    }
    setOut(text.slice(-60));
    setSeed((s) => s + 1);
  }

  return (
    <Widget title="What word comes next?" kicker="A tiny language model"
      note={<details>
        <summary style={{ cursor: 'pointer' }}>See the six made-up sentences it learned from</summary>
        <ul style={{ paddingLeft: '1.25em', marginBlock: 10 }}>{EXAMPLES.map(sentence => <li key={sentence}>{sentence}</li>)}</ul>
        Only one sentence mentions the library. This model looks back just two words, so a bus schedule can influence its guess about library hours.
      </details>}>
      <div aria-live="polite" aria-atomic="true" style={{ fontFamily: 'var(--font-serif)', fontSize: '1.2rem', lineHeight: 1.7, padding: '12px 16px', background: 'var(--bg-soft)', borderRadius: 'var(--radius)' }}>
        {out.map((w, i) => (
          <span key={i} style={i === out.length - 1 && out.length > START.length ? { fontWeight: 650, textDecoration: 'underline', textDecorationColor: palette[0], textUnderlineOffset: 4 } : undefined}>{w} </span>
        ))}
        {!out[out.length - 1].endsWith('.') && <span aria-hidden="true">…</span>}
      </div>
      <div style={{ marginTop: 14 }}>
        <div className="small muted" style={{ marginBottom: 8 }}>Possible words after “{out.slice(-2).join(' ')}”</div>
        <div style={{ display: 'grid', gap: 6 }}>
          {dist.map(({ word, probability }, i) => (
            <div key={word} style={{ display: 'grid', gridTemplateColumns: '5.5em 1fr 4em', gap: 10, alignItems: 'center' }}>
              <span className="mono small">{word}</span>
              <div aria-hidden="true" style={{ height: 14, background: 'var(--bg-muted)', borderRadius: 4 }}><div style={{ width: `${probability * 100}%`, height: '100%', background: palette[i % 6], borderRadius: 4, transition: 'width .3s' }} /></div>
              <span className="mono xsmall tabular" style={{ textAlign: 'right' }}>{Number((probability * 100).toFixed(1))}%</span>
            </div>
          ))}
        </div>
      </div>
      <div className="row" style={{ marginTop: 16 }}>
        <button type="button" className="btn btn-primary" onClick={() => step()}>Next word</button>
        <button type="button" className="btn btn-secondary" onClick={() => step(12)}>Generate 12</button>
        <button type="button" className="btn btn-ghost" onClick={() => { setOut(START); setTemperature(1); }}>Reset</button>
      </div>
      <div className="controls"><Slider label="Temperature" value={temperature} min={0.1} max={2.5} step={0.05} onChange={setTemperature} display={temperature.toFixed(2)} /></div>
      <div className="small muted" style={{ marginTop: 8 }}>
        {dist.length === 1 ? 'Only one word followed this pair in the examples. Try Reset to see more choices.' : dist.every(choice => choice.probability === dist[0].probability) ? 'These choices occurred equally often. Try Reset to see how temperature changes unequal chances.' : 'Lower the temperature to favor common choices. Raise it to give rarer words more of a chance.'}
      </div>
    </Widget>
  );
}
