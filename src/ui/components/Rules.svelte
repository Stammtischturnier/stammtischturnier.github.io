<script lang="ts">
  import { formatTime } from '../../domain/schedule';
  import type { Settings } from '../../domain/types';

  let { settings: s }: { settings: Settings } = $props();
  const where = $derived([s.date, s.place].filter(Boolean).join(' · '));

  const times = $derived(([['Gruppenspiele', s.matchMinutes], ['Finalrunde', s.finalMinutes]] as const).filter(([, min]) => min !== null));
  const half = (min: number | null) => ((min ?? 0) / 2).toLocaleString('de-DE');

  const TIEBREAK: [title: string, detail?: string][] = [
    ['Tordifferenz'],
    ['Direkter Vergleich', 'wer das Spiel gegeneinander gewonnen hat'],
    ['Mehr Tore', 'in allen Gruppenspielen'],
  ];
  const FINALS: [round: string, pairings: [string, string][]][] = [
    ['Halbfinale', [['1. Gr. A', '2. Gr. B'], ['1. Gr. B', '2. Gr. A']]],
    ['Platz 5', [['3. Gr. A', '3. Gr. B']]],
    ['Platz 7', [['4. Gr. A', '4. Gr. B']]],
    ['Platz 9', [['5. Gr. A', '5. Gr. B']]],
  ];
</script>

<h2 class="section-title">Regeln</h2>
<div class="stack">
  {#if s.startMinutes !== null || times.length}
    <div class="facts">
      {#if s.startMinutes !== null}
        <p class="card fact start"><span class="label">Beginn</span><strong class="num">{formatTime(s.startMinutes)}<small>Uhr</small></strong><span class="muted">{where}</span></p>
      {/if}
      {#each times as [label, min]}
        <p class="card fact"><span class="label">{label}</span><strong class="num">2 × {half(min)}<small>Min.</small></strong><span class="muted">mit Seitenwechsel</span></p>
      {/each}
    </div>
  {/if}

  <section class="card">
    <h3>Bei Punktgleichheit zählt</h3>
    <ol class="steps">
      {#each TIEBREAK as [title, detail]}
        <li><span><strong>{title}</strong>{#if detail}<span class="muted detail">{detail}</span>{/if}</span></li>
      {/each}
    </ol>
  </section>

  <section class="card">
    <h3>So läuft die Finalrunde</h3>
    <dl>
      {#each FINALS as [round, pairings]}
        <div class="row">
          <dt>{round}</dt>
          <dd>{#each pairings as [a, b]}<span class="pair num"><span>{a}</span><i>gegen</i><span>{b}</span></span>{/each}</dd>
        </div>
      {/each}
    </dl>
    <p class="note"><strong>Unentschieden?</strong> Dann entscheidet das Neunmeterschießen.</p>
  </section>
</div>
<p class="legal"><a href={`${import.meta.env.BASE_URL}datenschutz.html`}>Datenschutz</a></p>

<style>
  .facts { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .start { grid-column: 1 / -1; }
  .fact { display: flex; flex-direction: column; gap: 2px; margin: 0; font-size: 0.8rem; }
  .fact strong { font-size: 1.9rem; font-weight: 800; line-height: 1.15; letter-spacing: -0.02em; }
  .fact small { margin-left: 0.3em; font-size: 0.9rem; font-weight: 600; letter-spacing: 0; }
  .label, dt { font-family: var(--mono); font-size: 0.72rem; color: var(--accent-text); }
  h3 { margin: 0 0 14px; font-size: 1rem; }

  .steps { list-style: none; margin: 0; padding: 0; counter-reset: step; }
  .steps li { position: relative; display: flex; gap: 12px; min-height: 28px; padding-bottom: 14px; counter-increment: step; }
  .steps li:last-child { padding-bottom: 0; }
  .steps li::before {
    content: counter(step);
    flex: none;
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: var(--accent);
    color: var(--on-accent);
    font-family: var(--mono);
    font-size: 0.85rem;
    font-weight: 700;
  }
  /* Linie von einer Zahl zur nächsten */
  .steps li:not(:last-child)::after { content: ''; position: absolute; left: 13px; top: 32px; bottom: 4px; width: 2px; background: var(--border); }
  .steps li > span { padding-top: 3px; }
  .detail { display: block; font-size: 0.85rem; }

  dl { margin: 0; }
  .row { display: grid; grid-template-columns: 6.2em 1fr; align-items: baseline; padding: 9px 0; border-top: 1px solid var(--border); }
  dd { margin: 0; display: grid; gap: 6px; }
  .pair { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; font-size: 0.9rem; font-weight: 600; white-space: nowrap; }
  .pair span:first-child { text-align: right; }
  .pair i { font-style: normal; font-weight: 400; color: var(--text-muted); }
  .note { margin: 4px 0 0; padding-top: 12px; border-top: 1px solid var(--border); font-size: 0.9rem; }
  .legal { margin: 20px 0 0; text-align: center; font-size: 0.8rem; }
  .legal a { color: var(--text-muted); }
</style>
