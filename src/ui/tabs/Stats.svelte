<script lang="ts">
  import type { Snapshot } from '../../domain/types';
  import { myTeam } from '../myTeam.svelte';

  let { snapshot }: { snapshot: Snapshot } = $props();
  const s = $derived(snapshot.stats);
  // wie im Spielplan gezählt, auch wenn Teams der Finalrunde noch offen sind
  const done = $derived(snapshot.matches.filter((m) => m.finished).length);
  const de = (x: number) => x.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  // Am Anfang liegen oft viele Teams gleichauf
  const names = (t: string[]) => (t.length > 3 ? `${t.slice(0, 2).join(', ')} und ${t.length - 2} weitere` : t.join(', '));
</script>

<h2 class="section-title">Statistik</h2>
{#if s}
  <div class="card hero">
    <p class="big num">{s.totalGoals}</p>
    <div class="side">
      <p class="lead">{s.totalGoals === 1 ? 'Tor' : 'Tore'} im Turnier</p>
      <p class="muted">Ø {de(s.avgGoals)} pro Spiel</p>
    </div>
    <div class="progress">
      <div class="track"><i style:width={`${(done / snapshot.matches.length) * 100}%`}></i></div>
      <p class="muted num">{done} von {snapshot.matches.length} Spielen beendet</p>
    </div>
  </div>

  <div class="tiles">
    <div class="card tile">
      <h3>Bester Angriff</h3>
      <p class="value num">{s.mostGoals.goals}</p>
      <p class="muted unit">{s.mostGoals.goals === 1 ? 'Tor' : 'Tore'}{s.mostGoals.teams.length === 1 ? ` in ${count(s.teams[0].games, 'Spiel', 'Spielen')}` : ''}</p>
      <p class="who">{names(s.mostGoals.teams)}</p>
    </div>
    <div class="card tile">
      <h3>Beste Abwehr</h3>
      <p class="value num">{de(s.bestDefense.perGame)}</p>
      <p class="muted unit">Gegentore pro Spiel</p>
      <p class="who">{names(s.bestDefense.teams)}</p>
    </div>
    {#if s.biggestWin}
      {@const w = s.biggestWin}
      <div class="card tile wide">
        <h3>Höchster Sieg <span class="muted">Spiel {w.nr}</span></h3>
        <div class="duel">
          <span class="who">{w.winner}</span>
          <span class="value num">{w.winnerGoals}:{w.loserGoals}</span>
          <span class="muted">{w.loser}</span>
        </div>
      </div>
    {/if}
  </div>

  <h2 class="section-title">Tore pro Team</h2>
  <ol class="card bars">
    {#each s.teams as t, i (t.team)}
      <li style:--i={i}>
        <span class="name" class:mine={t.team === myTeam.name}>{t.team}</span>
        <span class="goals num">{t.goals}</span>
        <div class="track"><i style:width={`${s.mostGoals.goals ? (t.goals / s.mostGoals.goals) * 100 : 0}%`}></i></div>
        <span class="muted games num">{count(t.games, 'Spiel', 'Spiele')}</span>
      </li>
    {/each}
  </ol>
{:else}
  <p class="card muted">Sobald das erste Ergebnis da ist, stehen hier Tore, bester Angriff, beste Abwehr und der höchste Sieg.</p>
{/if}

<style>
  p, h3 { margin: 0; }
  .hero { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: 4px 18px; padding: 18px 16px; }
  .hero { background: radial-gradient(70% 120% at 0% 0%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 70%), var(--surface); }
  .big { font-size: clamp(3.6rem, 20vw, 5.4rem); font-weight: 800; line-height: 0.95; letter-spacing: -0.04em; color: var(--accent-text); }
  .lead { font-size: 1.15rem; font-weight: 700; }
  .progress { grid-column: 1 / -1; margin-top: 12px; }
  .progress p { margin-top: 6px; font-size: 0.8rem; }
  .track { height: 8px; border-radius: 4px; background: var(--surface-2); overflow: hidden; }
  .track i { display: block; height: 100%; border-radius: 0 4px 4px 0; background: var(--accent); transform-origin: left; animation: grow 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) backwards; animation-delay: calc(var(--i, 0) * 45ms); }
  @keyframes grow { from { transform: scaleX(0); } }
  .tiles { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin-top: 8px; }
  .wide { grid-column: 1 / -1; }
  h3 { font-family: var(--mono); font-size: 0.72rem; font-weight: 500; color: var(--text-muted); }
  .wide h3 { display: flex; justify-content: space-between; }
  .value { font-size: 2.2rem; font-weight: 800; line-height: 1.1; letter-spacing: -0.02em; color: var(--strong); }
  .tile > .value { margin-top: 8px; }
  .unit { font-size: 0.8rem; }
  .who { font-weight: 700; overflow-wrap: break-word; hyphens: auto; }
  .tile > .who { margin-top: 10px; }
  .duel { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: center; gap: 12px; margin-top: 8px; overflow-wrap: break-word; hyphens: auto; }
  .duel .who { text-align: right; }
  .bars { list-style: none; margin: 0; padding: 6px 16px; }
  li { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 4px 12px; padding: 10px 0; border-bottom: 1px solid var(--border); }
  li:last-child { border-bottom: 0; }
  .name { font-weight: 600; min-width: 0; overflow-wrap: break-word; }
  .mine { text-decoration: underline; text-decoration-color: var(--accent-text); text-underline-offset: 3px; }
  .goals { font-size: 1.15rem; font-weight: 800; text-align: right; }
  .games { font-size: 0.75rem; text-align: right; min-width: 4.4em; }
</style>
