import Link from "next/link";
import type { PaginatedResult } from "@/types/dto";
import styles from "./Pagination.module.scss";

export default function Pagination<T>({
  basePath,
  page,
  keyword,
}: {
  basePath: string;
  page: PaginatedResult<T>;
  keyword: string;
}) {
  const firstItem =
    page.items.length > 0 ? (page.pageIndex - 1) * page.pageSize + 1 : 0;
  const lastItem =
    page.items.length > 0 ? firstItem + page.items.length - 1 : 0;
  const totalPages =
    page.totalCount === null
      ? null
      : Math.max(1, Math.ceil(page.totalCount / page.pageSize));
  const summary =
    page.totalCount === null
      ? `Showing ${firstItem}–${lastItem}`
      : `Showing ${firstItem}–${lastItem} of ${page.totalCount}`;

  function getPageUrl(pageIndex: number): string {
    const params = new URLSearchParams({
      pageIndex: String(pageIndex),
      pageSize: String(page.pageSize),
    });
    if (keyword) {
      params.set("keyword", keyword);
    }
    return `${basePath}?${params.toString()}`;
  }

  return (
    <div className={styles.pagination}>
      <form action={basePath} className={styles.filters} method="get">
        <input name="pageIndex" type="hidden" value="1" />
        <label>
          Search
          <input
            defaultValue={keyword}
            maxLength={100}
            name="keyword"
            placeholder="Search this list"
            type="search"
          />
        </label>
        <label>
          Items per page
          <select defaultValue={String(page.pageSize)} name="pageSize">
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
        </label>
        <button type="submit">Apply</button>
      </form>

      <div className={styles.navigation}>
        <p aria-live="polite">{summary}</p>
        <nav aria-label="Pagination">
          {page.pageIndex > 1 ? (
            <Link href={getPageUrl(page.pageIndex - 1)}>Previous</Link>
          ) : (
            <span aria-disabled="true">Previous</span>
          )}
          <span aria-current="page">
            {totalPages === null
              ? `Page ${page.pageIndex}`
              : `Page ${page.pageIndex} of ${totalPages}`}
          </span>
          {page.hasNextPage ? (
            <Link href={getPageUrl(page.pageIndex + 1)}>Next</Link>
          ) : (
            <span aria-disabled="true">Next</span>
          )}
        </nav>
      </div>
    </div>
  );
}
