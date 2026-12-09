/**
 * 홈: 모델 검색 필터와 대분류 접기/펼치기.
 * 카드 haystack과 섹션 구조는 초기화 시 한 번만 읽어 캐싱한다.
 */
const searchInput = document.querySelector<HTMLInputElement>('#model-search');
const searchCount = document.querySelector<HTMLElement>('#search-count');
const searchEmpty = document.querySelector<HTMLElement>('#search-empty');
const searchClear = document.querySelector<HTMLButtonElement>('#search-clear');

interface SearchEntry {
  card: HTMLElement;
  subgroup: HTMLElement;
  haystack: string;
  identifiers: string;
}
const searchEntries: SearchEntry[] = [...document.querySelectorAll<HTMLElement>('.home-link')]
  .map((card) => {
    const subgroup = card.closest<HTMLElement>('.home-subgroup');
    if (!subgroup) return null;
    return {
      card,
      subgroup,
      haystack: (card.textContent ?? '').toLowerCase().replace(/\s+/g, ' ').trim(),
      identifiers: card.dataset.identifiers ?? '',
    } satisfies SearchEntry;
  })
  .filter((entry): entry is SearchEntry => entry !== null);
const homeSections = [...document.querySelectorAll<HTMLDetailsElement>('.home-section')];
/** 검색 시작 전 펼침 상태를 저장해 두었다가 검색이 끝나면 복원한다. */
let openBeforeSearch: Set<HTMLDetailsElement> | null = null;

const applySearch = () => {
  const query = (searchInput?.value ?? '').trim().toLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);
  const phrase = terms.join(' ');
  const phrasePresent = phrase.includes(' ') && searchEntries.some((entry) => entry.haystack.includes(phrase));
  let visibleCount = 0;
  const subgroupVisible = new Map<HTMLElement, number>();
  for (const entry of searchEntries) {
    const termMatches = (term: string) => {
      if (entry.haystack.includes(term)) return true;
      const alnum = term.replace(/[^a-z0-9]/g, '');
      return alnum.length >= 2 && entry.identifiers.includes(alnum);
    };
    const matches = phrasePresent ? entry.haystack.includes(phrase) : terms.every(termMatches);
    entry.card.style.display = matches ? '' : 'none';
    if (matches) {
      visibleCount += 1;
      subgroupVisible.set(entry.subgroup, (subgroupVisible.get(entry.subgroup) ?? 0) + 1);
    }
  }
  for (const subgroup of new Set(searchEntries.map((entry) => entry.subgroup))) {
    subgroup.style.display = (subgroupVisible.get(subgroup) ?? 0) > 0 ? '' : 'none';
  }
  if (query && !openBeforeSearch) {
    openBeforeSearch = new Set(homeSections.filter((section) => section.open));
  }
  if (!query && openBeforeSearch) {
    for (const section of homeSections) section.open = openBeforeSearch.has(section);
    openBeforeSearch = null;
  }
  for (const section of homeSections) {
    const anyVisible = [...section.querySelectorAll<HTMLElement>('.home-subgroup')]
      .some((sub) => sub.style.display !== 'none');
    section.style.display = anyVisible ? '' : 'none';
    // 검색 결과가 있는 대분류는 접힌 상태에서도 자동으로 펼친다.
    if (query && anyVisible) section.open = true;
  }
  if (searchClear) searchClear.hidden = !query;
  if (searchCount) searchCount.textContent = query ? `${visibleCount}종` : '';
  if (searchEmpty) searchEmpty.hidden = !(query && visibleCount === 0);
};
searchInput?.addEventListener('input', applySearch);
searchInput?.addEventListener('change', applySearch);
searchClear?.addEventListener('click', () => {
  if (!searchInput) return;
  searchInput.value = '';
  applySearch();
  searchInput.focus();
});
