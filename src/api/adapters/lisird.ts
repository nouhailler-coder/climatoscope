/**
 * NASA/LASP LISIRD & SILSO Solar Data Adapter
 * Source: LASP LISIRD (LaTiS historical_tsi + TSIS-1 24hr TIM) & WDC-SILSO
 */

import { LISIRD_TSI_METADATA, getLisirdTsiData } from '../../data/baseline/solar-tsi-lisird';
import { SILSO_SUNSPOTS_METADATA, getSilsoSunspotsData } from '../../data/baseline/solar-sunspots';
import { FetchOptions } from '../../types/api';
import { DatasetMetadata, TimeSeriesPoint } from '../../types/dataset';
import { fetchClimateUpstream } from '../fetchUpstream';
import { BaseDataProvider } from './base';

/**
 * Parses LASP TSIS-1 daily CSV (`time (Julian Date),tsi_1au (W/m^2)`) into annual TSI means.
 */
export function parseLisirdTsisDailyToAnnual(csvText: string): TimeSeriesPoint[] {
  const lines = csvText.split('\n');
  const byYear = new Map<string, number[]>();

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.toLowerCase().startsWith('time')) continue;
    const parts = trimmed.split(',');
    if (parts.length < 2) continue;

    const jd = parseFloat(parts[0]);
    const val = parseFloat(parts[1]);
    if (isNaN(jd) || isNaN(val) || val <= 1300 || val >= 1400) continue;

    const unixMs = (jd - 2440587.5) * 86400000;
    const year = new Date(unixMs).getUTCFullYear();
    if (year < 2018 || year > 2100) continue;

    const key = year.toString();
    const list = byYear.get(key) || [];
    list.push(val);
    byYear.set(key, list);
  }

  const points: TimeSeriesPoint[] = [];
  for (const [year, vals] of byYear.entries()) {
    if (vals.length >= 180) {
      const avg = vals.reduce((sum, v) => sum + v, 0) / vals.length;
      points.push({
        timestamp: year,
        value: Number(avg.toFixed(2)),
        qualityFlag: 'valid',
      });
    }
  }

  return points.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
}

export class LisirdProvider extends BaseDataProvider {
  id = 'solar-tsi-lisird';
  name = 'NASA/LASP LISIRD TSI';

  getMetadata(): DatasetMetadata {
    return LISIRD_TSI_METADATA;
  }

  async fetchData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const historicalUrl = 'https://lasp.colorado.edu/lisird/latis/dap/historical_tsi.csv';
    const tsisUrl = 'https://lasp.colorado.edu/lisird/latis/dap/tsis_tsi_24hr.csv?time,tsi_1au&time>=2019-01-01';

    const [histRes, tsisRes] = await Promise.allSettled([
      fetchClimateUpstream(historicalUrl, { timeoutMs: 8000, forceRefresh: options?.forceRefresh }),
      fetchClimateUpstream(tsisUrl, { timeoutMs: 8000, forceRefresh: options?.forceRefresh }),
    ]);

    const merged = new Map<string, TimeSeriesPoint>();
    for (const pt of getLisirdTsiData()) {
      merged.set(pt.timestamp, pt);
    }

    let livePointsLoaded = 0;

    if (histRes.status === 'fulfilled' && histRes.value.ok) {
      const text = await histRes.value.text();
      for (const line of text.split('\n')) {
        if (!line.trim() || line.startsWith('#') || line.startsWith('time')) continue;
        const parts = line.split(',');
        if (parts.length >= 2) {
          const year = parts[0].substring(0, 4);
          const yearNum = parseInt(year, 10);
          const val = parseFloat(parts[1]);
          if (!isNaN(yearNum) && yearNum >= 1880 && !isNaN(val) && val > 1300 && val < 1400) {
            merged.set(year, {
              timestamp: year,
              value: Number(val.toFixed(2)),
              qualityFlag: 'valid',
            });
            livePointsLoaded++;
          }
        }
      }
    }

    if (tsisRes.status === 'fulfilled' && tsisRes.value.ok) {
      const tsisText = await tsisRes.value.text();
      const tsisAnnual = parseLisirdTsisDailyToAnnual(tsisText);
      for (const pt of tsisAnnual) {
        merged.set(pt.timestamp, pt);
        livePointsLoaded++;
      }
    }

    if (livePointsLoaded === 0) {
      throw new Error('Échec du téléchargement LASP LISIRD TSI (historical & TSIS-1 indisponibles)');
    }

    return Array.from(merged.values()).sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  }

  getBaselineData(): TimeSeriesPoint[] {
    return getLisirdTsiData();
  }

  getSunspotsData(): { metadata: DatasetMetadata; data: TimeSeriesPoint[] } {
    return {
      metadata: SILSO_SUNSPOTS_METADATA,
      data: getSilsoSunspotsData(),
    };
  }
}
