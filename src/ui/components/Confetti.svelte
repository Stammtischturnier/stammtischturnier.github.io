<script lang="ts">
  const COLORS = ['#e30613', '#ff4d57', '#ffffff', '#ffc83d', '#4fc8ae'];
  const pieces = Array.from({ length: 90 }, (_, i) => ({
    color: COLORS[i % COLORS.length],
    left: Math.random() * 100,
    delay: Math.random() * 3,
    duration: 3 + Math.random() * 3,
    drift: Math.random() * 30 - 15,
    spin: 360 + Math.random() * 1080,
  }));
</script>

<div class="confetti" aria-hidden="true">
  {#each pieces as p}
    <i style="left:{p.left}%;background:{p.color};animation-delay:{p.delay}s;animation-duration:{p.duration}s;--drift:{p.drift}vw;--spin:{p.spin}deg"></i>
  {/each}
</div>

<style>
  .confetti { position: fixed; inset: 0; z-index: 20; overflow: hidden; pointer-events: none; }
  i { position: absolute; top: -20px; width: 9px; height: 14px; border-radius: 2px; box-shadow: 0 0 1px #0006; animation: fall linear both; }
  @keyframes fall { to { transform: translate(var(--drift), calc(100vh + 40px)) rotate(var(--spin)); } }
  @media (prefers-reduced-motion: reduce) { .confetti { display: none; } }
</style>
