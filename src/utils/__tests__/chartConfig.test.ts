import {
  CHART_ANIMATION_PRESETS,
  CHART_THEME_COLORS,
  createAreaChartConfig,
  createBarChartConfig,
  createDoughnutChartConfig,
  createLineChartConfig,
  getChartAnimationPreset,
  getChartThemeColors,
  mergeChartOptions,
  resolveChartTheme,
} from '@/utils/chartConfig';

describe('chartConfig utility', () => {
  describe('theme helpers', () => {
    it('resolves dark theme and falls back to light for other values', () => {
      expect(resolveChartTheme('dark')).toBe('dark');
      expect(resolveChartTheme('light')).toBe('light');
      expect(resolveChartTheme('system')).toBe('light');
      expect(resolveChartTheme(undefined)).toBe('light');
    });

    it('returns distinct theme-aware palettes for light and dark modes', () => {
      const light = getChartThemeColors('light');
      const dark = getChartThemeColors('dark');

      expect(light).toEqual(CHART_THEME_COLORS.light);
      expect(dark).toEqual(CHART_THEME_COLORS.dark);
      expect(light.text).not.toBe(dark.text);
      expect(light.grid).not.toBe(dark.grid);
      expect(light.title).not.toBe(dark.title);
    });
  });

  describe('animation presets', () => {
    it('returns copies of configured animation presets and false for none', () => {
      expect(getChartAnimationPreset()).toEqual(CHART_ANIMATION_PRESETS.default);
      expect(getChartAnimationPreset('fast')).toEqual(CHART_ANIMATION_PRESETS.fast);
      expect(getChartAnimationPreset('smooth')).toEqual(CHART_ANIMATION_PRESETS.smooth);
      expect(getChartAnimationPreset('none')).toBe(false);
    });
  });

  describe('mergeChartOptions', () => {
    it('deep merges nested overrides without mutating base config', () => {
      const base = {
        responsive: true,
        plugins: {
          legend: { display: true, position: 'top' },
          tooltip: { cornerRadius: 8, padding: 10 },
        },
      };

      const merged = mergeChartOptions(base, {
        plugins: {
          legend: { display: false },
          tooltip: { padding: 14 },
        },
      });

      expect(merged.responsive).toBe(true);
      expect(merged.plugins.legend).toEqual({ display: false, position: 'top' });
      expect(merged.plugins.tooltip).toEqual({ cornerRadius: 8, padding: 14 });
      expect(base.plugins.legend.display).toBe(true);
    });
  });

  describe('createLineChartConfig', () => {
    it('applies responsive defaults, theme colors, and animation presets', () => {
      const darkConfig = createLineChartConfig({ theme: 'dark', animation: 'fast' });

      expect(darkConfig.responsive).toBe(true);
      expect(darkConfig.maintainAspectRatio).toBe(false);
      expect(darkConfig.animation).toEqual(CHART_ANIMATION_PRESETS.fast);
      expect(darkConfig.interaction).toEqual({ mode: 'index', intersect: false });
      expect(darkConfig.plugins?.legend?.display).toBe(true);
      expect(darkConfig.plugins?.legend?.labels?.color).toBe(CHART_THEME_COLORS.dark.text);
      expect(darkConfig.plugins?.tooltip?.backgroundColor).toBe(
        CHART_THEME_COLORS.dark.tooltipBackground
      );
      expect(darkConfig.scales?.x?.ticks?.color).toBe(CHART_THEME_COLORS.dark.text);
      expect(darkConfig.scales?.y?.grid?.color).toBe(CHART_THEME_COLORS.dark.grid);
    });

    it('preserves base defaults while applying per-chart overrides', () => {
      const callback = jest.fn(() => '$100');
      const config = createLineChartConfig({
        theme: 'light',
        maintainAspectRatio: true,
        overrides: {
          plugins: {
            title: { display: true, text: 'Portfolio Performance' },
            tooltip: { callbacks: { label: callback } },
          },
          scales: {
            y: {
              title: { display: true, text: 'USD' },
            },
          },
        },
      });

      expect(config.maintainAspectRatio).toBe(true);
      expect(config.plugins?.title).toMatchObject({
        display: true,
        text: 'Portfolio Performance',
        color: CHART_THEME_COLORS.light.title,
      });
      expect(config.plugins?.tooltip?.callbacks?.label).toBe(callback);
      expect(config.plugins?.tooltip?.cornerRadius).toBe(8);
      expect(config.scales?.y?.ticks?.color).toBe(CHART_THEME_COLORS.light.text);
    });
  });

  describe('createAreaChartConfig', () => {
    it('configures filled line defaults and hides x-axis grid lines', () => {
      const config = createAreaChartConfig({ theme: 'dark', showLegend: false });

      expect(config.responsive).toBe(true);
      expect(config.plugins?.legend?.display).toBe(false);
      expect(config.elements?.line?.fill).toBe(true);
      expect(config.elements?.point?.radius).toBe(0);
      expect(config.scales?.x?.grid?.display).toBe(false);
      expect(config.scales?.y?.grid?.color).toBe(CHART_THEME_COLORS.dark.grid);
    });
  });

  describe('createBarChartConfig', () => {
    it('configures bar defaults with zero-based y axis and rounded bars', () => {
      const config = createBarChartConfig({ theme: 'light', animation: 'smooth' });

      expect(config.responsive).toBe(true);
      expect(config.animation).toEqual(CHART_ANIMATION_PRESETS.smooth);
      expect(config.elements?.bar?.borderRadius).toBe(4);
      expect(config.scales?.x?.grid?.display).toBe(false);
      expect((config.scales?.y as { beginAtZero?: boolean } | undefined)?.beginAtZero).toBe(true);
      expect(config.scales?.y?.ticks?.color).toBe(CHART_THEME_COLORS.light.text);
    });
  });

  describe('createDoughnutChartConfig', () => {
    it('configures doughnut defaults with cutout and theme-aware tooltip', () => {
      const config = createDoughnutChartConfig({ theme: 'dark' });

      expect(config.responsive).toBe(true);
      expect(config.maintainAspectRatio).toBe(false);
      expect(config.cutout).toBe('62%');
      expect(config.plugins?.legend?.display).toBe(false);
      expect(config.plugins?.tooltip?.borderColor).toBe(CHART_THEME_COLORS.dark.tooltipBorder);
    });
  });
});
