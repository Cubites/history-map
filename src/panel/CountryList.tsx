import { useEffect, useMemo } from 'react';
import { activeTerritories, type StaticData } from '../data/staticData.ts';
import { formatYear } from '../lib/year.ts';
import { REGION_FILTER_INFO, inRegionFilter } from '../schema/regions.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { useApart } from '../lib/apartColor.ts';

/**
 * 나라를 고르지 않았을 때 패널에 보이는 나라 목록 (2026-10-28, DESIGN.md §6.4).
 * 지금 연도에 지도에 영토가 있는 나라 가운데 지금 권역(세계면 전부)의 것을 가나다순으로 늘어놓는다.
 * 나라 아닌 지역 항목(점령지·귀속 논쟁 지역 등, level: region)은 뺀다. 누르면 지도에서 그 나라를 누른 것과 같다(store.selectFocus — 고르고 지도도 그 나라로 옮김).
 * 마우스를 올리면 지도에 그 나라 영토의 hover 테두리가 나온다(store.listHoverId, 2026-10-28)
 */
export function CountryList({ data }: { data: StaticData }) {
  const apart = useApart(); // 색 네모는 지도와 같은 색으로(lib/apartColor)
  const year = useAppStore((s) => s.year);
  const regionFilter = useAppStore((s) => s.regionFilter);
  // 누르면 그 나라를 고르고 지도도 그 나라로 옮긴다 (2026-11-11. PC는 배율을 그대로 두고 가운데로만 옮김, WorldMap)
  const select = useAppStore((s) => s.selectFocus);
  const hoverCountry = useAppStore((s) => s.hoverCountry);
  // 목록이 사라지면(나라를 고르거나 전쟁 보기로 바뀜) 마우스가 떠나지 않아도 테두리를 지운다
  useEffect(() => () => hoverCountry(null), [hoverCountry]);

  const countries = useMemo(() => {
    const ids = new Set(activeTerritories(data.territories, year).map((t) => t.entityId));
    return [...ids]
      .map((id) => data.entities.get(id))
      .filter((e) => e !== undefined && e.level !== 'region' && inRegionFilter(regionFilter, e.region, e.units))
      .sort((a, b) => a!.names.ko.localeCompare(b!.names.ko, 'ko'));
  }, [data.territories, data.entities, year, regionFilter]);

  const where = regionFilter === 'all' ? '세계' : REGION_FILTER_INFO[regionFilter].short;
  return (
    <section className="country-list" aria-label={`${formatYear(year)} ${where}의 나라`}>
      <h3>
        {formatYear(year)} {where}의 나라 <span className="country-list-count">{countries.length}</span>
      </h3>
      {countries.length === 0 ? (
        <p className="panel-note">이 시기에는 지도에 나라가 없습니다.</p>
      ) : (
        <ul>
          {countries.map((e) => (
            <li key={e!.id}>
              <button type="button" onClick={() => select(e!.id)} onMouseEnter={() => hoverCountry(e!.id)} onMouseLeave={() => hoverCountry(null)}>
                <i className="country-list-swatch" style={{ background: apart(e!.color) }} aria-hidden />
                <span className="country-list-name">{e!.names.ko}</span>
                {(e!.names.hanja ?? e!.names.native) && <span className="country-list-native">{e!.names.hanja ?? e!.names.native}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
