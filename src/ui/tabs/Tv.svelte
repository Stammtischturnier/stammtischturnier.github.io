<script lang="ts">
  import { onMount } from 'svelte';
  import { delayLabel, formatTime } from '../../domain/schedule';
  import type { Snapshot } from '../../domain/types';
  import { clock, stamp } from '../format';
  import Countdown from '../components/Countdown.svelte';
  import MatchCard from '../components/MatchCard.svelte';
  import StandingsTable from '../components/StandingsTable.svelte';

  let { snapshot, loadedAt, failed }: { snapshot: Snapshot; loadedAt: number | null; failed: boolean } = $props();
  const live = $derived(!snapshot.started || snapshot.liveIndex === null ? null : snapshot.matches[snapshot.liveIndex]);
  const next = $derived(snapshot.nextIndices.map((i) => snapshot.matches[i]));
  const over = $derived(snapshot.liveIndex === null && snapshot.matches.length > 0);
  const finalRound = $derived(snapshot.tables.length > 0 && snapshot.tables.every((t) => t.complete));
  const koCards = $derived(
    ['Halbfinale 1', 'Halbfinale 2', 'Spiel um Platz 3', 'Finale']
      .map((r) => snapshot.matches.find((x) => x.group === null && x.round === r))
      // Das laufende Spiel steht schon links
      .filter((x) => x !== undefined && x !== live) as Snapshot['matches'],
  );
  let now = $state(Date.now());

  onMount(() => {
    // Nur im TV-Modus die Grundschrift skalieren, damit auch rem-basierte Komponenten mitwachsen
    document.documentElement.style.fontSize = 'clamp(16px, 1.25vw, 28px)';
    const tick = setInterval(() => (now = Date.now()), 1000);
    // Bildschirm wach halten; geht beim Tab-Wechsel verloren, daher neu anfordern. Fehler egal.
    let lock: { release(): Promise<void> } | undefined;
    const wake = async () => {
      try {
        lock = await (navigator as any).wakeLock?.request('screen');
      } catch {}
    };
    const onVisible = () => document.visibilityState === 'visible' && wake();
    wake();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.documentElement.style.fontSize = '';
      clearInterval(tick);
      document.removeEventListener('visibilitychange', onVisible);
      lock?.release().catch(() => {});
    };
  });
</script>

{#snippet knockout()}
  <div class="stack">
    {#each koCards as x (x.nr)}<MatchCard match={x} delay={snapshot.delay} />{/each}
  </div>
{/snippet}

<div class="tv">
  <div class="bar">
    <strong>{snapshot.settings.name}</strong>
    <span class="num">{clock(now)}</span>
    <span class="muted"><span class="dot" class:off={failed}></span>{loadedAt !== null ? `${failed ? 'Offline – ' : ''}Stand ${stamp(loadedAt, now)}` : ''}</span>
  </div>
  <div class="cols">
    <div class="left">
      {#if !snapshot.started}
        <section class="card start">
          <p class="muted">Turnierbeginn</p>
          <p class="big">{snapshot.settings.date}</p>
          <p class="big">{formatTime(snapshot.settings.startMinutes)} Uhr</p>
          {#if snapshot.delay}<p class="num">{delayLabel(snapshot.delay)}</p>{/if}
          <Countdown settings={snapshot.settings} />
        </section>
      {:else if live}
        <h2 class="section-title">Jetzt</h2>
        {#if snapshot.delay}<p class="delay num">{delayLabel(snapshot.delay)}</p>{/if}
        <MatchCard match={live} live />
      {:else if over}
        <section class="card champion">
          <p class="muted">Turniersieger</p>
          <p class="name">{snapshot.champion ?? 'steht noch nicht fest'}</p>
        </section>
        {@render knockout()}
      {/if}
      {#if next.length}
        <h2 class="section-title">{snapshot.started ? 'Als Nächstes' : 'Erste Spiele'}</h2>
        <div class="stack">
          {#each next as x (x.nr)}<MatchCard match={x} delay={snapshot.delay} />{/each}
        </div>
      {/if}
    </div>
    <div class="right">
      {#if finalRound}
        {#if over}
          <h2 class="section-title">Endstand</h2>
          <ol class="card ranking">
            {#each snapshot.ranking as team, i}
              <li><span class="place num">{i + 1}.</span><span>{team ?? '–'}</span></li>
            {/each}
          </ol>
        {:else}
          {@render knockout()}
        {/if}
      {:else}
        <div class="stack">
          {#each snapshot.tables as t (t.group)}<StandingsTable table={t} />{/each}
        </div>
      {/if}
    </div>
  </div>
</div>

<style>
  .bar { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 0; border-bottom: 1px solid var(--border); font-size: 1.1em; }
  .dot { display: inline-block; width: 0.5em; height: 0.5em; margin-right: 0.4em; border-radius: 50%; background: #3ecf6e; }
  .dot.off { background: var(--text-muted); }
  .delay { margin: -4px 0 8px; color: var(--accent-text); }
  .start { margin-top: 16px; text-align: center; }
  .champion { margin: 16px 0; padding: 20px 16px; text-align: center; }
  .champion p { margin: 4px 0; }
  .big { margin: 4px 0; font-size: 1.6em; font-weight: 900; }
  .ranking { list-style: none; margin: 0 0 16px; padding: 4px 16px; }
  .ranking li { display: flex; gap: 12px; padding: 8px 0; border-bottom: 1px solid var(--border); font-weight: 600; }
  .ranking li:last-child { border-bottom: 0; }
  .place { width: 2.2em; color: var(--text-muted); }
  @media (min-width: 900px) {
    .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 2em; }
  }
</style>
