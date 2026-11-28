"use client";

import { formatValue, type LivWell, type MetricKey } from "./data";
import { themePalette, zColor, zTextColor, type Theme } from "./colors";

type Props = { data: LivWell; country: string; year: number; metric: MetricKey; selectedRegionId: string | null; hoveredRegionId: string | null; setMetric: (metric: MetricKey) => void; theme: Theme };
export default function RegionDetail({ data, country, year, metric, selectedRegionId, hoveredRegionId, setMetric, theme }: Props) {
  const palette = themePalette[theme];
  const id = selectedRegionId ?? hoveredRegionId;
  const region = data.regions.find(item => item.properties.region_id === id);
  if (!region || !id) return <p className="p-4 text-sm text-slate-600 dark:text-slate-400">Click a region to inspect it</p>;
  const code = region.properties.country_code;
  const points = data.years.flatMap(y => {
    const record = data.recordFor(id, y);
    const z = record?.z[metric];
    return record && z != null ? [{ year: y, z, measured: record.m }] : [];
  });
  const surveys = data.countryFor(code)?.surveyYears ?? [];
  const first = surveys[0] ?? data.years[0];
  const last = surveys.at(-1) ?? first;
  const x = (value: number) => 35 + (value - first) / Math.max(1, last - first) * 330;
  const y = (value: number) => 85 - Math.max(-3, Math.min(3, value)) / 3 * 55;
  const record = data.recordFor(id, year);
  return <div className="px-4 pb-4">
    <p className="text-sm font-medium">{region.properties.region_name} <span className="text-slate-600 dark:text-slate-400">· {data.countryFor(code)?.name ?? country}</span></p>
    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{data.indicatorFor(metric)?.label} · z over time</p>
    {points.length ? <svg viewBox="0 0 400 170" className="mt-2 w-full" role="img" aria-label={`${region.properties.region_name} trajectory; solid dots mark surveys, dashed segments mark interpolation`}>
      <line x1={35} x2={35} y1={30} y2={140} stroke={palette.axis} />
      {[-2, -1, 0, 1, 2].map(tick => <g key={tick}><line x1={31} x2={35} y1={y(tick)} y2={y(tick)} stroke={palette.axis} /><text x={27} y={y(tick) + 3} textAnchor="end" fill={palette.axis} fontSize={10}>{tick < 0 ? `−${Math.abs(tick)}` : tick}</text></g>)}
      <line x1={35} x2={365} y1={y(0)} y2={y(0)} stroke={palette.baseline} strokeDasharray="2 3" />
      {points.slice(1).map((point, index) => {
        const previous = points[index];
        return point.year === previous.year + 1 ? <line key={point.year} x1={x(previous.year)} x2={x(point.year)} y1={y(previous.z)} y2={y(point.z)} stroke={palette.trajectory} strokeWidth={2} strokeDasharray={!previous.measured || !point.measured ? "4 3" : undefined} /> : null;
      })}
      {points.filter(point => point.measured).map(point => {
        const fill = `rgb(${zColor(point.z, theme).join(",")})`;
        const title = <title>{point.year}: {point.z.toFixed(2)} · Survey year</title>;
        if (Math.abs(point.z) <= 3) return <circle key={point.year} cx={x(point.year)} cy={y(point.z)} r={3.5} fill={fill}>{title}</circle>;
        // Off-scale survey values: an arrow at the edge plus the true value, so the clamp is not misread.
        const below = point.z < 0;
        return <g key={point.year} transform={`translate(${x(point.year)},${y(point.z)})`}>
          <path d={below ? "M-5,-4 L5,-4 L0,4 Z" : "M-5,4 L5,4 L0,-4 Z"} fill={fill}>{title}</path>
          <text x={7} y={below ? -6 : 12} fill={palette.text} fontSize={9}>{point.z.toFixed(1)}</text>
        </g>;
      })}
      {year >= first && year <= last && <line x1={x(year)} x2={x(year)} y1={20} y2={145} stroke={palette.hover} strokeDasharray="3 3" />}
      <line x1={35} x2={365} y1={140} y2={140} stroke={palette.axis} />
      {surveys.map(survey => <g key={survey}><line x1={x(survey)} x2={x(survey)} y1={140} y2={145} stroke={palette.axis} /><text x={x(survey)} y={160} textAnchor="middle" fill={palette.axis} fontSize={10}>{survey}</text></g>)}
    </svg> : <p className="py-5 text-sm text-slate-600 dark:text-slate-400">No trajectory data for this indicator</p>}
    <p className="mb-2 text-xs text-slate-600 dark:text-slate-400">Dotted gray line: national baseline (z = 0) · Dots: surveys · Dashes: interpolation · Arrows: beyond ±3 · Amber: current year {year}</p>
    <div className="overflow-x-auto"><table className="w-full text-left text-xs"><caption className="sr-only">Regional indicators and national baselines for {year}</caption>
      <thead className="text-slate-600 dark:text-slate-400"><tr><th className="py-2">Indicator</th><th>Value</th><th>Baseline</th><th>z</th></tr></thead>
      <tbody>{data.indicators.map(indicator => {
        const z = record?.z[indicator.key];
        return <tr key={indicator.key} onClick={() => setMetric(indicator.key)} className={`cursor-pointer border-t border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 ${metric === indicator.key ? "bg-slate-100 dark:bg-slate-800" : ""}`}>
          <th className="py-2 pr-2 font-normal"><button className="text-left hover:text-sky-700 focus-visible:outline focus-visible:outline-sky-600 dark:hover:text-sky-300 dark:focus-visible:outline-sky-400" onClick={() => setMetric(indicator.key)}>{indicator.label}</button></th>
          <td className="pr-2">{formatValue(record?.v[indicator.key], indicator.unit)}</td><td className="pr-2">{formatValue(data.baselines[code]?.[year]?.[indicator.key], indicator.unit)}</td>
          <td><span className="inline-block rounded px-1.5 py-1" style={{ color: z == null ? palette.text : zTextColor(z, theme), background: z == null ? palette.noData : `rgb(${zColor(z, theme).join(",")})` }}>{z == null ? "—" : z.toFixed(2)}</span></td>
        </tr>;
      })}</tbody>
    </table></div>
  </div>;
}
