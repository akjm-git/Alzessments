<script lang="ts">
  interface ChartPoint {
    takenAt: string;
    total: number;
    max: number;
    band: string;
  }

  let { points }: { points: ChartPoint[] } = $props();

  const WIDTH = 640;
  const HEIGHT = 260;
  const MARGIN = { top: 16, right: 16, bottom: 40, left: 48 };

  const chart = $derived.by(() => {
    const sorted = [...points]
      .filter((point) => Number.isFinite(Date.parse(point.takenAt)))
      .sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));

    if (sorted.length === 0) {
      return null;
    }

    const innerWidth = WIDTH - MARGIN.left - MARGIN.right;
    const innerHeight = HEIGHT - MARGIN.top - MARGIN.bottom;

    // Only the 8 most recent results are plotted, oldest to newest.
    const recent = sorted.slice(-8);
    const count = recent.length;
    const max = Math.max(1, ...recent.map((point) => point.max));

    const xFor = (index: number) => {
      if (count === 1) {
        return MARGIN.left + innerWidth / 2;
      }
      return MARGIN.left + (index / (count - 1)) * innerWidth;
    };

    const yScale = (value: number) => {
      const clamped = Math.min(Math.max(value, 0), max);
      return MARGIN.top + innerHeight - (clamped / max) * innerHeight;
    };

    const dots = recent.map((point, index) => ({
      ...point,
      x: xFor(index),
      y: yScale(point.total),
      label: new Date(point.takenAt).toLocaleString(),
    }));

    const path = dots
      .map((dot, index) => `${index === 0 ? 'M' : 'L'} ${dot.x.toFixed(1)} ${dot.y.toFixed(1)}`)
      .join(' ');

    const step = max <= 15 ? 5 : 10;
    const yTicks: number[] = [];
    for (let value = 0; value <= max; value += step) {
      yTicks.push(value);
    }
    if (yTicks[yTicks.length - 1] !== max) {
      yTicks.push(max);
    }

    const xTicks = dots.map((dot, index) => ({
      x: dot.x,
      label: new Date(dot.takenAt).toLocaleDateString(undefined, {
        day: 'numeric',
        month: 'short',
      }),
      anchor:
        count === 1 ? 'middle' : index === 0 ? 'start' : index === count - 1 ? 'end' : 'middle',
    }));

    return {
      dots,
      path,
      yTicks,
      xTicks,
      yFor: yScale,
      left: MARGIN.left,
      right: WIDTH - MARGIN.right,
      top: MARGIN.top,
      bottom: HEIGHT - MARGIN.bottom,
    };
  });
</script>

{#if chart}
  <svg
    class="chart-svg"
    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
    role="img"
    aria-labelledby="score-chart-title score-chart-desc"
  >
    <title id="score-chart-title">FAQ dependency over assessments</title>
    <desc id="score-chart-desc">
      Line chart of up to the eight most recent FAQ scores in chronological order.
      Points are evenly spaced; higher scores mean greater dependency.
    </desc>

    {#each chart.yTicks as tick}
      <line
        class="grid"
        x1={chart.left}
        x2={chart.right}
        y1={chart.yFor(tick)}
        y2={chart.yFor(tick)}
      />
      <text class="tick" x={chart.left - 8} y={chart.yFor(tick) + 3} text-anchor="end">
        {tick}
      </text>
    {/each}

    <line class="axis" x1={chart.left} x2={chart.left} y1={chart.top} y2={chart.bottom} />
    <line class="axis" x1={chart.left} x2={chart.right} y1={chart.bottom} y2={chart.bottom} />

    {#each chart.xTicks as tick}
      <text
        class="tick"
        x={tick.x}
        y={chart.bottom + 18}
        text-anchor={tick.anchor}
      >
        {tick.label}
      </text>
    {/each}

    <text
      class="axis-label"
      x={14}
      y={HEIGHT / 2}
      transform={`rotate(-90 14 ${HEIGHT / 2})`}
      text-anchor="middle"
    >
      Dependency
    </text>
    <text class="axis-label" x={chart.right} y={HEIGHT - 4} text-anchor="end">
      Assessment
    </text>

    {#if chart.dots.length > 1}
      <path class="line" d={chart.path} />
    {/if}

    {#each chart.dots as dot}
      <circle class="dot {dot.band}" cx={dot.x} cy={dot.y} r="4">
        <title>{dot.label}: {dot.total}/{dot.max}</title>
      </circle>
    {/each}
  </svg>
{:else}
  <p class="muted">No scores to chart yet.</p>
{/if}

<style>
  .chart-svg {
    display: block;
    width: 100%;
    height: auto;
    overflow: visible;
  }

  .grid {
    stroke: var(--border);
    stroke-width: 1;
    stroke-dasharray: 2 4;
    opacity: 0.75;
  }

  .axis {
    stroke: var(--border);
    stroke-width: 1;
  }

  .line {
    fill: none;
    stroke: var(--text);
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .dot {
    fill: var(--muted);
    stroke: var(--surface-2);
    stroke-width: 2;
  }

  .dot.independent {
    fill: var(--green);
  }

  .dot.mild {
    fill: var(--yellow);
  }

  .dot.assisted {
    fill: var(--orange);
  }

  .dot.dependent {
    fill: var(--red);
  }

  .tick {
    fill: var(--muted);
    font-size: 10px;
  }

  .axis-label {
    fill: var(--muted);
    font-size: 10px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
</style>
