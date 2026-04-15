export const POSTS_PER_PAGE = 10;
export const DEFAULT_PAGE = 1;

export function parsePage(value: string | null): number {
  if (!value) {
    return DEFAULT_PAGE;
  }

  const parsed = Number(value);

  if (!Number.isInteger(parsed) || parsed < DEFAULT_PAGE) {
    return DEFAULT_PAGE;
  }

  return parsed;
}

export function getPageCount(totalCount: number, limit: number): number {
  return Math.max(DEFAULT_PAGE, Math.ceil(totalCount / limit));
}

export function getVisiblePages(currentPage: number, pageCount: number): number[] {
  const windowSize = 5;
  const halfWindow = Math.floor(windowSize / 2);
  const start = Math.max(DEFAULT_PAGE, Math.min(currentPage - halfWindow, pageCount - windowSize + 1));
  const end = Math.min(pageCount, start + windowSize - 1);
  const pages: number[] = [];

  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }

  return pages;
}
