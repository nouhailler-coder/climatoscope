/**
 * NOAA Global Monitoring Laboratory — Trace Greenhouse Gases Adapter (CH4, N2O, AGGI)
 * Real data provider for Methane, Nitrous Oxide, and Annual Greenhouse Gas Index.
 * Network calls propagate failures to the dataset service to avoid disguising fallbacks as live data.
 */

import {
  NOAA_CH4_METADATA,
  NOAA_N2O_METADATA,
  NOAA_AGGI_METADATA,
  getNoaaCh4MonthlyData,
  getNoaaCh4AnnualData,
  getNoaaN2oMonthlyData,
  getNoaaN2oAnnualData,
  getNoaaAggiData,
} from '../../data/baseline/ghg-noaa-ch4-n2o';
import { FetchOptions } from '../../types/api';
import { DatasetMetadata, TimeSeriesPoint } from '../../types/dataset';
import { fetchClimateUpstream } from '../fetchUpstream';
import { BaseDataProvider } from './base';

/**
 * Parses NOAA GML monthly N2O file (`n2o_mm_gl.txt`: year month decimal average trend ...)
 */
export function parseNoaaN2oMonthlyText(text: string): TimeSeriesPoint[] {
  const lines = text.split('\n');
  const points: TimeSeriesPoint[] = [];

  for (const line of lines) {
    if (line.startsWith('#') || !line.trim()) continue;
    const parts = line.trim().split(/\s+/);
    // columns: year(0), month(1), decimal(2), average(3), average_unc(4), trend(5), trend_unc(6)
    if (parts.length >= 4 && /^\d{4}$/.test(parts[0])) {
      const year = parts[0];
      const monthNum = parseInt(parts[1], 10);
      if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) continue;
      const month = monthNum.toString().padStart(2, '0');
      const value = parseFloat(parts[3]);
      if (!isNaN(value) && value > 250 && value < 500) {
        points.push({
          timestamp: `${year}-${month}`,
          value,
          qualityFlag: 'valid',
        });
      }
    }
  }

  return points;
}

/**
 * Parses NOAA GML official AGGI CSV (`AGGI_Table.csv`: Year,CO2,CH4,N2O,CFC*,HCFC,HFC,Total,CO2-eq,AGGI,%change)
 */
export function parseNoaaAggiCsv(text: string): TimeSeriesPoint[] {
  const lines = text.split('\n');
  const points: TimeSeriesPoint[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !/^\d{4},/.test(trimmed)) continue;
    const parts = trimmed.split(',').map((p) => p.trim());
    if (parts.length >= 10 && /^\d{4}$/.test(parts[0])) {
      const year = parts[0];
      const aggi = parseFloat(parts[9]);
      if (!isNaN(aggi) && aggi >= 0.5 && aggi <= 3.0) {
        points.push({
          timestamp: year,
          value: aggi,
          qualityFlag: 'valid',
        });
      }
    }
  }

  return points;
}

export class NoaaGhgProvider extends BaseDataProvider {
  id = 'ghg-ch4-noaa';
  name = 'NOAA GML Global Methane & Trace Gases';

  getMetadata(): DatasetMetadata {
    return NOAA_CH4_METADATA;
  }

  getN2oMetadata(): DatasetMetadata {
    return NOAA_N2O_METADATA;
  }

  getAggiMetadata(): DatasetMetadata {
    return NOAA_AGGI_METADATA;
  }

  async fetchData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const url = 'https://gml.noaa.gov/webdata/ccgg/trends/ch4/ch4_mm_gl.txt';

    try {
      const response = await fetchClimateUpstream(url, {
        timeoutMs: 8000,
        forceRefresh: options?.forceRefresh,
      });

      if (!response.ok) throw new Error(`NOAA GML CH4 HTTP ${response.status}`);

      const text = await response.text();
      const lines = text.split('\n');
      const points: TimeSeriesPoint[] = [];

      for (const line of lines) {
        if (line.startsWith('#') || !line.trim()) continue;
        const parts = line.trim().split(/\s+/);
        if (parts.length >= 4 && /^\d{4}$/.test(parts[0])) {
          const year = parts[0];
          const month = parts[1].padStart(2, '0');
          const value = parseFloat(parts[3]);
          if (!isNaN(value) && value > 1000 && value < 3000) {
            points.push({
              timestamp: `${year}-${month}`,
              value,
              qualityFlag: 'valid',
            });
          }
        }
      }

      if (points.length > 50) return points;
      throw new Error('Données NOAA CH4 incomplètes');
    } catch (err) {
      throw new Error(`Échec du téléchargement NOAA CH4: ${(err as Error).message}`);
    }
  }

  /**
   * Downloads official NOAA CH4 annual means or recalculates them dynamically from live monthly observations
   */
  async fetchCh4AnnualData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const url = 'https://gml.noaa.gov/webdata/ccgg/trends/ch4/ch4_annmean_gl.txt';

    try {
      const response = await fetchClimateUpstream(url, {
        timeoutMs: 8000,
        forceRefresh: options?.forceRefresh,
      });
      if (response.ok) {
        const text = await response.text();
        const lines = text.split('\n');
        const points: TimeSeriesPoint[] = [];
        for (const line of lines) {
          if (line.startsWith('#') || !line.trim()) continue;
          const parts = line.trim().split(/\s+/);
          if (parts.length >= 2 && /^\d{4}$/.test(parts[0])) {
            const year = parts[0];
            const val = parseFloat(parts[1]);
            const unc = parts[2] ? parseFloat(parts[2]) : undefined;
            if (!isNaN(val) && val > 1000 && val < 3000) {
              points.push({
                timestamp: year,
                value: val,
                uncertainty: unc !== undefined && !isNaN(unc) ? unc : undefined,
                qualityFlag: 'valid',
              });
            }
          }
        }
        if (points.length >= 20) return points;
      }
    } catch {
      // Fallback to dynamic calculation from monthly data below
    }

    // Fallback: recalculate annual averages dynamically from live monthly observations
    const monthlyPoints = await this.fetchData(options);
    const byYear: Record<string, number[]> = {};
    for (const pt of monthlyPoints) {
      const year = pt.timestamp.substring(0, 4);
      if (!byYear[year]) byYear[year] = [];
      byYear[year].push(pt.value);
    }

    const calculated: TimeSeriesPoint[] = [];
    for (const [year, vals] of Object.entries(byYear)) {
      if (vals.length >= 8) {
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        calculated.push({
          timestamp: year,
          value: Number(avg.toFixed(2)),
          qualityFlag: 'valid',
        });
      }
    }
    calculated.sort((a, b) => parseInt(a.timestamp, 10) - parseInt(b.timestamp, 10));
    if (calculated.length >= 20) return calculated;
    throw new Error('Échec du calcul des moyennes annuelles NOAA CH4');
  }

  getCh4AnnualData(): TimeSeriesPoint[] {
    return getNoaaCh4AnnualData();
  }

  getCh4BaselineData(): TimeSeriesPoint[] {
    return getNoaaCh4MonthlyData();
  }

  async fetchN2oData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const url = 'https://gml.noaa.gov/webdata/ccgg/trends/n2o/n2o_mm_gl.txt';

    try {
      const response = await fetchClimateUpstream(url, {
        timeoutMs: 8000,
        forceRefresh: options?.forceRefresh,
      });

      if (!response.ok) throw new Error(`NOAA GML N2O HTTP ${response.status}`);

      const text = await response.text();
      const points = parseNoaaN2oMonthlyText(text);

      if (points.length > 30) return points;
      throw new Error('Données NOAA N2O incomplètes');
    } catch (err) {
      throw new Error(`Échec du téléchargement NOAA N2O: ${(err as Error).message}`);
    }
  }

  /**
   * Recalculates annual global N2O averages dynamically from live monthly observations
   */
  async fetchN2oAnnualData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const monthlyPoints = await this.fetchN2oData(options);
    const byYear: Record<string, number[]> = {};
    for (const pt of monthlyPoints) {
      const year = pt.timestamp.substring(0, 4);
      if (!byYear[year]) byYear[year] = [];
      byYear[year].push(pt.value);
    }

    const calculated: TimeSeriesPoint[] = [];
    for (const [year, vals] of Object.entries(byYear)) {
      if (vals.length >= 6) {
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        calculated.push({
          timestamp: year,
          value: Number(avg.toFixed(2)),
          qualityFlag: 'valid',
        });
      }
    }
    calculated.sort((a, b) => parseInt(a.timestamp, 10) - parseInt(b.timestamp, 10));
    if (calculated.length >= 15) return calculated;
    throw new Error('Échec du calcul des moyennes annuelles NOAA N2O');
  }

  getN2oAnnualData(): TimeSeriesPoint[] {
    return getNoaaN2oAnnualData();
  }

  getN2oBaselineData(): TimeSeriesPoint[] {
    return getNoaaN2oMonthlyData();
  }

  /**
   * Downloads official NOAA AGGI CSV table
   */
  async fetchAggiData(options?: FetchOptions): Promise<TimeSeriesPoint[]> {
    const url = 'https://gml.noaa.gov/aggi/AGGI_Table.csv';

    try {
      const response = await fetchClimateUpstream(url, {
        timeoutMs: 8000,
        forceRefresh: options?.forceRefresh,
      });

      if (!response.ok) throw new Error(`NOAA AGGI HTTP ${response.status}`);
      const text = await response.text();
      const points = parseNoaaAggiCsv(text);

      if (points.length >= 20) return points;
      throw new Error('Données NOAA AGGI insuffisantes');
    } catch (err) {
      throw new Error(`Échec du téléchargement NOAA AGGI: ${(err as Error).message}`);
    }
  }

  getAggiData(): TimeSeriesPoint[] {
    return getNoaaAggiData();
  }
}
