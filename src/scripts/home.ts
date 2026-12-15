/**
 * 홈: 모델 검색·필터·정렬·비교 선택 독.
 * 카드 haystack과 섹션 구조는 초기화 시 한 번만 읽어 캐싱한다.
 */
const searchInput = document.querySelector<HTMLInputElement>('#model-search');
const searchCount = document.querySelector<HTMLElement>('#search-count');
const searchEmpty = document.querySelector<HTMLElement>('#search-empty');
const searchClear = document.querySelector<HTMLButtonElement>('#search-clear');
const sortSelect = document.querySelector<HTMLSelectElement>('#model-sort');
const filterChips = [...document.querySelectorAll<HTMLButtonElement>('.filter-chip')];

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
const homeSections = [...document.querySelectorAll<HTMLDetailsElement>('.home-group')];
/** 검색 시작 전 펼침 상태를 저장해 두었다가 검색이 끝나면 복원한다. */
let openBeforeSearch: Set<HTMLDetailsElement> | null = null;

let activeFilter = 'all';
const matchesFilter = (card: HTMLElement): boolean => {
  if (activeFilter === 'measured') return Number(card.dataset.measuredCount ?? 0) > 0;
  if (activeFilter === 'm5') return (card.dataset.generation ?? '').startsWith('M5');
  if (activeFilter === 'm4') return (card.dataset.generation ?? '').startsWith('M4');
  return true;
};

const applySearch = () => {
  const query = (searchInput?.value ?? '').trim().toLowerCase();
  const terms = query.split(/\s+/).filter(Boolean);
  const phrase = terms.join(' ');
  const phrasePresent = phrase.includes(' ') && searchEntries.some((entry) => entry.haystack.includes(phrase));
  const filtering = Boolean(query) || activeFilter !== 'all';
  let visibleCount = 0;
  const subgroupVisible = new Map<HTMLElement, number>();
  for (const entry of searchEntries) {
    const termMatches = (term: string) => {
      if (entry.haystack.includes(term)) return true;
      const alnum = term.replace(/[^a-z0-9]/g, '');
      return alnum.length >= 2 && entry.identifiers.includes(alnum);
    };
    const matchesQuery = !query || (phrasePresent ? entry.haystack.includes(phrase) : terms.every(termMatches));
    const matches = matchesQuery && matchesFilter(entry.card);
    entry.card.style.display = matches ? '' : 'none';
    if (matches) {
      visibleCount += 1;
      subgroupVisible.set(entry.subgroup, (subgroupVisible.get(entry.subgroup) ?? 0) + 1);
    }
  }
  for (const subgroup of new Set(searchEntries.map((entry) => entry.subgroup))) {
    subgroup.style.display = (subgroupVisible.get(subgroup) ?? 0) > 0 ? '' : 'none';
  }
  if (filtering && !openBeforeSearch) {
    openBeforeSearch = new Set(homeSections.filter((section) => section.open));
  }
  if (!filtering && openBeforeSearch) {
    for (const section of homeSections) section.open = openBeforeSearch.has(section);
    openBeforeSearch = null;
  }
  for (const section of homeSections) {
    const anyVisible = [...section.querySelectorAll<HTMLElement>('.home-subgroup')]
      .some((sub) => sub.style.display !== 'none');
    section.style.display = anyVisible ? '' : 'none';
    // 검색 결과가 있는 대분류는 접힌 상태에서도 자동으로 펼친다.
    if (filtering && anyVisible) section.open = true;
  }
  if (searchClear) searchClear.hidden = !query;
  if (searchCount) searchCount.textContent = `${visibleCount}종 표시`;
  if (searchEmpty) searchEmpty.hidden = !(filtering && visibleCount === 0);
};
searchInput?.addEventListener('input', applySearch);
searchInput?.addEventListener('change', applySearch);
searchClear?.addEventListener('click', () => {
  if (!searchInput) return;
  searchInput.value = '';
  applySearch();
  searchInput.focus();
});

filterChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    activeFilter = chip.dataset.filter ?? 'all';
    filterChips.forEach((other) => other.setAttribute('aria-pressed', String(other === chip)));
    applySearch();
  });
});

/* 정렬: 각 서브그룹 그리드 안에서만 순서를 바꾼다. 기본순은 초기 순서를 복원한다. */
const initialOrder = new Map<HTMLElement, number>();
searchEntries.forEach((entry, index) => initialOrder.set(entry.card, index));
sortSelect?.addEventListener('change', () => {
  const mode = sortSelect.value;
  document.querySelectorAll<HTMLElement>('.home-grid').forEach((grid) => {
    const items = [...grid.children] as HTMLElement[];
    const priceOf = (el: HTMLElement) => {
      const price = Number(el.dataset.price);
      return Number.isFinite(price) && el.dataset.price ? price : Number.POSITIVE_INFINITY;
    };
    items.sort((a, b) => {
      if (mode === 'price-asc') return priceOf(a) - priceOf(b) || (initialOrder.get(a) ?? 0) - (initialOrder.get(b) ?? 0);
      if (mode === 'date-desc') return (b.dataset.release ?? '').localeCompare(a.dataset.release ?? '') || (initialOrder.get(a) ?? 0) - (initialOrder.get(b) ?? 0);
      return (initialOrder.get(a) ?? 0) - (initialOrder.get(b) ?? 0);
    });
    items.forEach((item) => grid.appendChild(item));
  });
});

/* 비교 선택 독: 카드를 최대 2개까지 선택하고 같은 그룹 쌍으로 비교 페이지로 이동한다. */
const dock = document.querySelector<HTMLElement>('#compare-dock');
const dockCount = document.querySelector<HTMLElement>('#dock-count');
const dockPair = document.querySelector<HTMLElement>('#dock-pair');
const dockHint = document.querySelector<HTMLElement>('#dock-hint');
const dockCompare = document.querySelector<HTMLAnchorElement>('#dock-compare');
const dockReset = document.querySelector<HTMLButtonElement>('#dock-reset');
const selectableCards = [...document.querySelectorAll<HTMLAnchorElement>('a.home-link')];
const cardById = new Map(selectableCards.map((card) => [card.dataset.id ?? '', card]));
const selectedIds: string[] = [];

const cardName = (card: HTMLElement) => card.querySelector('.home-link-name')?.firstChild?.textContent?.trim() ?? card.dataset.id ?? '';

const renderDock = () => {
  selectableCards.forEach((card) => {
    const index = selectedIds.indexOf(card.dataset.id ?? '');
    const selected = index !== -1;
    card.classList.toggle('selected', selected);
    card.setAttribute('aria-pressed', String(selected));
    const badge = card.querySelector<HTMLElement>('[data-badge]');
    if (badge) badge.textContent = selected ? (index === 0 ? '기기 A' : '기기 B') : '';
  });
  if (!dock) return;
  dock.hidden = selectedIds.length === 0;
  if (dockCount) dockCount.textContent = `비교 선택 ${selectedIds.length}/2`;
  const cards = selectedIds.map((id) => cardById.get(id)).filter((card): card is HTMLAnchorElement => Boolean(card));
  if (dockPair) {
    dockPair.textContent = cards.length > 0
      ? cards.map((card) => cardName(card)).join(' vs ')
      : '';
  }
  const sameGroup = cards.length === 2 && cards[0].dataset.group === cards[1].dataset.group;
  if (dockHint) {
    dockHint.textContent = cards.length === 2 && !sameGroup
      ? '같은 그룹의 모델끼리만 비교할 수 있습니다.'
      : cards.length === 1
        ? '카드를 하나 더 클릭해 비교할 모델을 선택하세요.'
        : '';
  }
  if (dockCompare) {
    if (sameGroup) {
      dockCompare.href = `/compare/${selectedIds[0]}-vs-${selectedIds[1]}`;
      dockCompare.classList.remove('disabled');
      dockCompare.removeAttribute('aria-disabled');
    } else {
      dockCompare.href = '/';
      dockCompare.classList.add('disabled');
      dockCompare.setAttribute('aria-disabled', 'true');
    }
  }
};

selectableCards.forEach((card) => {
  card.addEventListener('click', (event) => {
    event.preventDefault();
    const id = card.dataset.id ?? '';
    if (!id) return;
    const index = selectedIds.indexOf(id);
    if (index !== -1) {
      selectedIds.splice(index, 1);
    } else {
      if (selectedIds.length >= 2) selectedIds.shift();
      selectedIds.push(id);
    }
    renderDock();
  });
});
dockReset?.addEventListener('click', () => {
  selectedIds.length = 0;
  renderDock();
});

/* 초기 선택 적용(서버가 기본쌍 id를 내려준다). */
(dock?.dataset.initialSelection ?? '')
  .split(',')
  .map((id) => id.trim())
  .filter((id) => cardById.has(id))
  .slice(0, 2)
  .forEach((id) => selectedIds.push(id));
renderDock();
applySearch();
