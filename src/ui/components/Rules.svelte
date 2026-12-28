<script lang="ts">
  import { formatTime } from '../../domain/schedule';
  import type { Settings } from '../../domain/types';

  let { settings: s }: { settings: Settings } = $props();
  const wann = $derived(
    [s.date && s.startMinutes !== null ? `${s.date} ab ${formatTime(s.startMinutes)} Uhr` : '', s.place]
      .filter(Boolean).join(' · '),
  );
</script>

<h2 class="section-title">Regeln</h2>
<ul class="card rules">
  {#if wann}<li>{wann}</li>{/if}
  {#if s.matchMinutes !== null}<li>Spielzeit: {s.matchMinutes} Min. pro Spiel</li>{/if}
  <li>
    Bei Punktgleichheit:
    <ol>
      <li>Tordifferenz</li>
      <li>direkter Vergleich (Punkte, dann Tordifferenz)</li>
      <li>mehr Tore</li>
    </ol>
  </li>
  <li>
    Finalrunde:
    <ul>
      <li>Platz 1 und 2 jeder Gruppe spielen über Kreuz das Halbfinale.</li>
      <li>Die anderen spielen um Platz 5, 7 und 9.</li>
      <li>K.-o.-Spiele ohne Sieger werden per Neunmeterschießen entschieden.</li>
    </ul>
  </li>
  <li class="legal"><a href={`${import.meta.env.BASE_URL}datenschutz.html`}>Datenschutz</a></li>
</ul>

<style>
  .rules { list-style: none; margin: 0; padding: 4px 16px; }
  .rules > li { padding: 10px 0; border-bottom: 1px solid var(--border); }
  .rules > li:last-child { border-bottom: 0; }
  .rules :is(ol, ul) { margin: 6px 0 0; padding-left: 1.4em; }
  .rules li li { padding: 2px 0; }
  .legal { font-size: 0.8rem; }
  .legal a { color: var(--text-muted); }
</style>
