/**
 * ClimatOSCOPE — Centralized Design & Chart Palette Tokens
 * Domain-specific scientific palette aligned with Light Scientific & Dark Observatory modes.
 */
import { Theme } from '../context/ThemeContext';

export type ClimateDomain =
  | 'temperature'
  | 'ocean'
  | 'solar'
  | 'biosphere'
  | 'gases'
  | 'ice'
  | 'volcano'
  | 'aerosols'
  | 'neutral';

export const DOMAIN_SERIES_COLORS: Record<ClimateDomain, { light: string; dark: string }> = {
  temperature: { light: '#C26B4F', dark: '#DC896E' }, // Soft terracotta
  ocean: { light: '#5688A3', dark: '#7BB0CA' },       // Soft scientific blue
  solar: { light: '#B88635', dark: '#D6A552' },       // Discreet ochre
  biosphere: { light: '#789681', dark: '#8CAE96' },   // Sage green
  gases: { light: '#365C4A', dark: '#6FA186' },       // Deep forest green
  ice: { light: '#5E9BB5', dark: '#7EB8D0' },         // Glacier blue
  volcano: { light: '#B65A40', dark: '#D97A5E' },     // Fired terracotta
  aerosols: { light: '#648899', dark: '#85A8B8' },    // Blue-grey
  neutral: { light: '#5C6962', dark: '#9CA8A1' },     // Mineral slate
};

export function getDomainColor(domain: ClimateDomain, theme: Theme): string {
  return DOMAIN_SERIES_COLORS[domain][theme];
}

export interface ChartThemePalette {
  grid: string;
  axis: string;
  tick: string;
  zeroLine: string;
  trendLine: string;
  movingAvg: string;
  tooltipBg: string;
  tooltipBorder: string;
  tooltipText: string;
  tooltipMuted: string;
  surfaceBg: string;
}

export function getChartPalette(theme: Theme): ChartThemePalette {
  if (theme === 'dark') {
    return {
      grid: '#28332E',
      axis: '#3D4B44',
      tick: '#98A59E',
      zeroLine: '#506058',
      trendLine: '#D97A5E',
      movingAvg: '#D6A552',
      tooltipBg: '#181F1C',
      tooltipBorder: '#2E3A34',
      tooltipText: '#EDF1EE',
      tooltipMuted: '#98A59E',
      surfaceBg: '#1D2522',
    };
  }
  return {
    grid: '#E7EBE6',
    axis: '#CBD3CC',
    tick: '#78847D',
    zeroLine: '#9CA8A0',
    trendLine: '#C26B4F',
    movingAvg: '#B88635',
    tooltipBg: '#FFFFFF',
    tooltipBorder: '#DCE2DB',
    tooltipText: '#26352F',
    tooltipMuted: '#78847D',
    surfaceBg: '#FFFFFF',
  };
}
