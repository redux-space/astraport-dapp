import type { ChartOptions, ChartType } from 'chart.js';

export type ChartThemeMode = 'light' | 'dark';

export type ChartAnimationPreset = 'default' | 'fast' | 'smooth' | 'none';

export interface ChartThemeColors {
  text: string;
  title: string;
  grid: string;
  border: string;
  tooltipBackground: string;
  tooltipTitle: string;
  tooltipBody: string;
  tooltipBorder: string;
  palette: readonly string[];
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: never[]) => unknown
    ? T[K]
    : T[K] extends ReadonlyArray<unknown>
      ? T[K]
      : T[K] extends object
        ? DeepPartial<T[K]>
        : T[K];
};

export interface ChartConfigOptions<TType extends ChartType> {
  /** Active color theme; accepts next-themes values such as 'light', 'dark', or undefined. */
  theme?: ChartThemeMode | string;
  /** Animation preset for chart transitions. Defaults to 'default'. */
  animation?: ChartAnimationPreset;
  /** Whether to display the legend. Defaults to true. */
  showLegend?: boolean;
  /** Whether to maintain aspect ratio. Defaults to false for responsive containers. */
  maintainAspectRatio?: boolean;
  /** Deep-merged overrides to customize any Chart.js option per chart. */
  overrides?: DeepPartial<ChartOptions<TType>>;
}

export const CHART_THEME_COLORS: Record<ChartThemeMode, ChartThemeColors> = {
  light: {
    text: '#6b7280',
    title: '#111827',
    grid: 'rgba(15, 39, 71, 0.08)',
    border: 'rgba(15, 39, 71, 0.14)',
    tooltipBackground: 'rgba(15, 23, 42, 0.94)',
    tooltipTitle: '#f9fafb',
    tooltipBody: '#f3f4f6',
    tooltipBorder: '#334155',
    palette: ['#12C6B2', '#0284c7', '#0F2747', '#f59e0b', '#8b5cf6', '#10b981'],
  },
  dark: {
    text: '#9ca3af',
    title: '#f9fafb',
    grid: 'rgba(55, 65, 81, 0.35)',
    border: 'rgba(75, 85, 99, 0.5)',
    tooltipBackground: 'rgba(17, 24, 39, 0.96)',
    tooltipTitle: '#f9fafb',
    tooltipBody: '#e5e7eb',
    tooltipBorder: '#374151',
    palette: ['#2dd0bf', '#38bdf8', '#818cf8', '#fbbf24', '#c084fc', '#34d399'],
  },
};

export const CHART_ANIMATION_PRESETS = {
  default: {
    duration: 400,
    easing: 'easeOutQuart' as const,
  },
  fast: {
    duration: 200,
    easing: 'easeOutQuad' as const,
  },
  smooth: {
    duration: 750,
    easing: 'easeInOutCubic' as const,
  },
  none: false as const,
} as const;

/**
 * Normalizes a theme string (for example from next-themes' `resolvedTheme`)
 * into a supported chart theme mode.
 */
export function resolveChartTheme(theme?: string): ChartThemeMode {
  return theme === 'dark' ? 'dark' : 'light';
}

/**
 * Returns the palette and semantic colors for the requested theme mode.
 */
export function getChartThemeColors(theme?: string): ChartThemeColors {
  return CHART_THEME_COLORS[resolveChartTheme(theme)];
}

/**
 * Resolves a named animation preset into a Chart.js animation configuration.
 */
export function getChartAnimationPreset(preset: ChartAnimationPreset = 'default') {
  const animation = CHART_ANIMATION_PRESETS[preset];
  return animation === false ? false : { ...animation };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

/**
 * Deeply merges chart option overrides onto a base configuration without
 * mutating either input object.
 */
export function mergeChartOptions<T extends object>(
  base: T,
  overrides?: DeepPartial<T>
): T {
  const result: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(base)) {
    result[key] = isPlainObject(value) ? mergeChartOptions(value, undefined) : value;
  }

  if (!overrides) {
    return result as T;
  }

  for (const [key, overrideValue] of Object.entries(overrides)) {
    if (overrideValue === undefined) {
      continue;
    }

    const existingValue = result[key];
    if (isPlainObject(existingValue) && isPlainObject(overrideValue)) {
      result[key] = mergeChartOptions(existingValue, overrideValue);
    } else if (isPlainObject(overrideValue)) {
      result[key] = mergeChartOptions(overrideValue, undefined);
    } else {
      result[key] = overrideValue;
    }
  }

  return result as T;
}

function buildCartesianScales(colors: ChartThemeColors) {
  return {
    x: {
      grid: {
        color: colors.grid,
      },
      border: {
        color: colors.border,
      },
      ticks: {
        color: colors.text,
      },
      title: {
        color: colors.text,
      },
    },
    y: {
      grid: {
        color: colors.grid,
      },
      border: {
        color: colors.border,
      },
      ticks: {
        color: colors.text,
      },
      title: {
        color: colors.text,
      },
    },
  };
}

function buildBasePlugins(colors: ChartThemeColors, showLegend: boolean) {
  return {
    legend: {
      display: showLegend,
      position: 'top' as const,
      labels: {
        color: colors.text,
        padding: 16,
      },
    },
    title: {
      color: colors.title,
    },
    tooltip: {
      backgroundColor: colors.tooltipBackground,
      titleColor: colors.tooltipTitle,
      bodyColor: colors.tooltipBody,
      borderColor: colors.tooltipBorder,
      borderWidth: 1,
      cornerRadius: 8,
      padding: 10,
    },
  };
}

/**
 * Creates a theme-aware, responsive base configuration for Chart.js line charts.
 */
export function createLineChartConfig(
  options: ChartConfigOptions<'line'> = {}
): ChartOptions<'line'> {
  const {
    theme,
    animation = 'default',
    showLegend = true,
    maintainAspectRatio = false,
    overrides,
  } = options;

  const colors = getChartThemeColors(theme);

  const baseConfig: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio,
    animation: getChartAnimationPreset(animation),
    interaction: {
      mode: 'index',
      intersect: false,
    },
    plugins: buildBasePlugins(colors, showLegend),
    scales: buildCartesianScales(colors),
  };

  return mergeChartOptions(baseConfig, overrides);
}

/**
 * Creates a theme-aware, responsive base configuration for Chart.js area charts
 * (filled line charts).
 */
export function createAreaChartConfig(
  options: ChartConfigOptions<'line'> = {}
): ChartOptions<'line'> {
  const { overrides, ...rest } = options;

  const lineBase = createLineChartConfig(rest);
  const areaDefaults: DeepPartial<ChartOptions<'line'>> = {
    elements: {
      line: {
        fill: true,
        tension: 0.35,
        borderWidth: 2,
      },
      point: {
        radius: 0,
        hoverRadius: 4,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
      },
    },
  };

  return mergeChartOptions(mergeChartOptions(lineBase, areaDefaults), overrides);
}

/**
 * Creates a theme-aware, responsive base configuration for Chart.js bar charts.
 */
export function createBarChartConfig(
  options: ChartConfigOptions<'bar'> = {}
): ChartOptions<'bar'> {
  const {
    theme,
    animation = 'default',
    showLegend = true,
    maintainAspectRatio = false,
    overrides,
  } = options;

  const colors = getChartThemeColors(theme);

  const baseConfig: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio,
    animation: getChartAnimationPreset(animation),
    interaction: {
      mode: 'index',
      intersect: false,
    },
    elements: {
      bar: {
        borderRadius: 4,
      },
    },
    plugins: buildBasePlugins(colors, showLegend),
    scales: {
      ...buildCartesianScales(colors),
      x: {
        ...buildCartesianScales(colors).x,
        grid: {
          display: false,
        },
      },
      y: {
        ...buildCartesianScales(colors).y,
        beginAtZero: true,
      },
    },
  };

  return mergeChartOptions(baseConfig, overrides);
}

/**
 * Creates a theme-aware, responsive base configuration for Chart.js doughnut charts.
 */
export function createDoughnutChartConfig(
  options: ChartConfigOptions<'doughnut'> = {}
): ChartOptions<'doughnut'> {
  const {
    theme,
    animation = 'default',
    showLegend = false,
    maintainAspectRatio = false,
    overrides,
  } = options;

  const colors = getChartThemeColors(theme);

  const baseConfig: ChartOptions<'doughnut'> = {
    responsive: true,
    maintainAspectRatio,
    animation: getChartAnimationPreset(animation),
    cutout: '62%',
    plugins: buildBasePlugins(colors, showLegend),
  };

  return mergeChartOptions(baseConfig, overrides);
}
