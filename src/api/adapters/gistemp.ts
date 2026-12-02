/**
 * NASA GISS GISTEMP v4, NOAA GlobalTemp & Berkeley Earth Adapters
 * Independent implementations with genuine network downloads and authentic baseline observations.
 * All network methods propagate failures to avoid disguising fallbacks as live data.
 */

import {
  GISTEMP_METADATA,
  GISTEMP_MONTHLY_METADATA,
  NOAA_TEMPANOMALY_METADATA,
  BERKELEY_TEMP_METADATA,
  getGistempAnnualData,
  getGistempMonthlyData,
  getNoaaGlobalTempData,
  getBerkeleyEarthData,
} from '../../data/baseline/temperature-gistemp';
import { FetchOptions } from '../../types/api';
import { DatasetMetadata, TimeSeriesPoint } from '../../types/dataset';
import { fetchClimateUpstream } from '../fetchUpstream';
import { BaseDataProvider } from './base';

/**
 * Parses NOAA NCEI Climate-at-a-Glance JSON payload (`{ data: { "1880": { departure: -0.19 }, ... } }`)
 */
export function parseNoaaGlobalTempJson(json: unknown): TimeSeriesPoint[] {
  const dataObj = (json as { data?: Record<string, unknown> } | null)?.data;
  if (!dataObj || typeof dataObj !== 'object') {
    throw new Error('Structure JSON NOAA NCEI inattendue');
  }

  const points: TimeSeriesPoint[] = [];
  for (const [key, entry] of Object.entries(dataObj)) {
    const year = key.substring(0, 4);
    let rawVal: unknown = entry;
    if (typeof entry === 'object' && entry !== null) {
      const rec = entry as Record<string, unknown>;
      if ('departure' in rec) {
        rawVal = rec.departure;
      } else if ('value' in rec) {
        rawVal = rec.value;
      }
    }
    const val = parseFloat(String(rawVal));
    if (/^\d{4}$/.test(year) && !isNaN(val)) {
      points.push({
        timestamp: year,
        value: Number(val.toFixed(2)),
        qualityFlag: 'valid',
      });
    }
  }

  return points.sort((a, b) => parseInt(a.timestamp, 10) - parseInt(b.timestamp, 10));
}

/**
 * Parses Berkeley Earth `Land_and_Ocean_complete.txt` (first section: air temperatures over sea ice).
 * Aggregates complete 12-month years into annual temperature anomalies.
 */
export function parseBerkeleyEarthText(text: string): TimeSeriesPoint[] {
  const lines = text.split('\n');
  const yearBuckets = new Map<string, { values: number[]; uncertainties: number[] }>();
  let prevYear = -1;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('%')) continue;
    const parts = trimmed.split(/\s+/);
    // Format: Year(0) Month(1) Monthly_Anomaly(2) Monthly_Unc(3) ...
    if (parts.length >= 4 && /^\d{4}$/.test(parts[0]) && /^\d{1,2}$/.test(parts[1])) {
      const yearNum = parseInt(parts[0], 10);
      // Stop when the second table starts (water-over-ice restarts at 1850 after 2024+)
      if (prevYear > 1900 && yearNum < prevYear - 10) {
        break;
      }
      prevYear = yearNum;

      const val = parseFloat(parts[2]);
      const unc = parseFloat(parts[3]);
      if (!isNaN(val)) {
        const bucket = yearBuckets.get(parts[0]) || { values: [], uncertainties: [] };
        bucket.values.push(val);
        if (!isNaN(unc)) bucket.uncertainties.push(unc);
        yearBuckets.set(parts[0], bucket);
      }
    }
  }

  const points: TimeSeriesPoint[] = [];
  for (const [year, bucket] of yearBuckets.entries()) {
    if (bucket.values.length === 12) {
      const avg = bucket.values.reduce((sum, v) => sum + v, 0) / 12;
      const avgUnc =
        bucket.uncertainties.length > 0
          ? bucket.uncertainties.reduce((sum, v) => sum + v, 0) / bucket.uncertainties.length
          : undefined;
      points.push({
        timestamp: year,
        value: Number(avg.toFixed(2)),
        uncertainty: avgUnc !== undefined ? Number(avgUnc.toFixed(3)) : undefined,
        qualityFlag: 'valid',
      });
    }
  }

  return points.sort((a, b) => parseInt(a.timestamp, 10) - parseInt(b.timestamp, 10));
}

export class GistempProvider extends BaseDataProvider {
  id = 'temp-nasa-gistemp';
  name = 'NASA GISTEMP v4';

  getMetadata(): DatasetMetadata {
    return GISTEMP_METADATA;
  }

  getMonthlyMetadata(): DatasetMetadata {
    return GISTEMP_MONTHLY_METADATA;
  }

  /**
   * Fetches NASA GISTEMP LOTI CSV and extracts either annual or monthly observations.
   */
  async fetchData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const isMonthly = options?.frequency === 'monthly';
    const url = 'https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv';

    try {
      const response = await fetchClimateUpstream(url, {
        timeoutMs: 8000,
        forceRefresh: options?.forceRefresh,
      });

      if (!response.ok) throw new Error(`GISTEMP HTTP ${response.status}`);
      const text = await response.text();
      const lines = text.split('\n');
      const points: TimeSeriesPoint[] = [];

      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('Year')) continue;
        const parts = line.split(',');
        const year = parts[0]?.trim();

        if (!year || !/^\d{4}$/.test(year)) continue;

        if (isMonthly) {
          // Columns 1 to 12 correspond to Jan through Dec
          for (let m = 0; m < 12; m++) {
            const monthStr = (m + 1).toString().padStart(2, '0');
            const valStr = parts[m + 1]?.trim();
            if (valStr && valStr !== '***') {
              const val = parseFloat(valStr);
              if (!isNaN(val)) {
                points.push({
                  timestamp: `${year}-${monthStr}`,
                  value: val,
                  qualityFlag: 'valid',
                });
              }
            }
          }
        } else {
          // Annual average is column index 13 (J-D)
          if (parts.length >= 14) {
            const annVal = parseFloat(parts[13]);
            if (!isNaN(annVal)) {
              points.push({
                timestamp: year,
                value: annVal,
                qualityFlag: 'valid',
              });
            }
          }
        }
      }

      if (points.length > (isMonthly ? 200 : 50)) {
        return points.sort((a, b) => a.timestamp.localeCompare(b.timestamp));
      }
      throw new Error('GISTEMP CSV données insuffisantes');
    } catch (err) {
      throw new Error(`Échec du téléchargement NASA GISTEMP: ${(err as Error).message}`);
    }
  }

  /**
   * Dedicated method extracting all 12 monthly columns from official NASA GISTEMP CSV online
   */
  async fetchMonthlyData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    return this.fetchData({ ...options, frequency: 'monthly' });
  }

  /**
   * Offline reference fallback for monthly observations (never called in live online path)
   */
  getMonthlyData(): TimeSeriesPoint[] {
    return getGistempMonthlyData();
  }

  /**
   * Offline reference fallback for annual observations (never called in live online path)
   */
  getAnnualBaselineData(): TimeSeriesPoint[] {
    return getGistempAnnualData();
  }

  /**
   * Fetches alternative independent dataset directly from its official online endpoint
   */
  async fetchAlternativeDataset(
    source: 'noaa' | 'berkeley',
    options?: FetchOptions
  ): Promise<{ metadata: DatasetMetadata; data: TimeSeriesPoint[] }> {
    if (source === 'noaa') {
      const noaaProvider = new NoaaGlobalTempProvider();
      const data = await noaaProvider.fetchData(options);
      return { metadata: NOAA_TEMPANOMALY_METADATA, data };
    }

    const berkeleyProvider = new BerkeleyEarthProvider();
    const data = await berkeleyProvider.fetchData(options);
    return { metadata: BERKELEY_TEMP_METADATA, data };
  }

  /**
   * Synchronous reference fallback to verified independent baseline observations
   */
  getAlternativeDataset(source: 'noaa' | 'berkeley'): { metadata: DatasetMetadata; data: TimeSeriesPoint[] } {
    if (source === 'noaa') {
      return { metadata: NOAA_TEMPANOMALY_METADATA, data: getNoaaGlobalTempData() };
    }
    return { metadata: BERKELEY_TEMP_METADATA, data: getBerkeleyEarthData() };
  }
}

/**
 * Dedicated independent NOAA GlobalTemp v5 Provider
 * Uses NOAA NCEI Climate at a Glance API
 */
export class NoaaGlobalTempProvider extends BaseDataProvider {
  id = 'temp-noaa-globaltemp';
  name = 'NOAA GlobalTemp v5';

  getMetadata(): DatasetMetadata {
    return NOAA_TEMPANOMALY_METADATA;
  }

  async fetchData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const currentYear = new Date().getFullYear();
    const startYear = options?.startDate ? parseInt(options.startDate.substring(0, 4), 10) : 1880;
    const endYear = options?.endDate ? parseInt(options.endDate.substring(0, 4), 10) : currentYear;

    // Build candidate years dynamically: try endYear (current year), and if not yet finalized by NOAA, fall back to previous years
    const candidateYears: number[] = [endYear];
    if (endYear >= currentYear) {
      if (!candidateYears.includes(currentYear)) candidateYears.push(currentYear);
      if (!candidateYears.includes(currentYear - 1)) candidateYears.push(currentYear - 1);
      if (!candidateYears.includes(currentYear - 2)) candidateYears.push(currentYear - 2);
    }

    let lastError: Error | null = null;

    for (const yearTarget of candidateYears) {
      const url = `https://www.ncei.noaa.gov/access/monitoring/climate-at-a-glance/global/time-series/globe/land_ocean/12/12/${startYear}-${yearTarget}.json`;

      try {
        const response = await fetchClimateUpstream(url, {
          timeoutMs: 8000,
          forceRefresh: options?.forceRefresh,
          headers: { Accept: 'application/json' },
        });

        if (!response.ok) throw new Error(`NOAA NCEI HTTP ${response.status}`);
        const json = await response.json();
        const points = parseNoaaGlobalTempJson(json);

        if (points.length > 50) {
          return points;
        }
      } catch (err) {
        lastError = err as Error;
      }
    }

    throw new Error(`Échec du téléchargement NOAA GlobalTemp: ${lastError?.message || 'Erreur réseau'}`);
  }

  getBaselineData(): TimeSeriesPoint[] {
    return getNoaaGlobalTempData();
  }
}

/**
 * Dedicated independent Berkeley Earth Surface Temperature Provider
 * Directly queries Berkeley Earth official repository
 */
export class BerkeleyEarthProvider extends BaseDataProvider {
  id = 'temp-berkeley-earth';
  name = 'Berkeley Earth Surface Temperature';

  getMetadata(): DatasetMetadata {
    return BERKELEY_TEMP_METADATA;
  }

  async fetchData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const url = 'https://berkeley-earth-temperature.s3.us-west-1.amazonaws.com/Global/Land_and_Ocean_complete.txt';

    try {
      const response = await fetchClimateUpstream(url, {
        timeoutMs: 9000,
        forceRefresh: options?.forceRefresh,
      });

      if (!response.ok) throw new Error(`Berkeley Earth HTTP ${response.status}`);
      const text = await response.text();
      const points = parseBerkeleyEarthText(text);

      if (points.length > 50) {
        return points;
      }
      throw new Error('Berkeley Earth données insuffisantes');
    } catch (err) {
      throw new Error(`Échec du téléchargement Berkeley Earth: ${(err as Error).message}`);
    }
  }

  getBaselineData(): TimeSeriesPoint[] {
    return getBerkeleyEarthData();
  }
}
