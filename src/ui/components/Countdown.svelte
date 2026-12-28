<script lang="ts">
  import { startTimestamp } from '../../domain/schedule';
  import type { Settings } from '../../domain/types';
  import { countdown } from '../format';

  let { settings }: { settings: Settings } = $props();
  const start = $derived(startTimestamp(settings));
  let now = $state(Date.now());

  $effect(() => {
    const tick = setInterval(() => (now = Date.now()), 1000);
    return () => clearInterval(tick);
  });
</script>

{#if start !== null}<p class="muted num">{countdown(start - now)}</p>{/if}

<style>
  p { margin: 12px 0 0; font-size: 0.9em; }
</style>
