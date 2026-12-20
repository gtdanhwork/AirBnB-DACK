import Link from "next/link";
import type { PaginatedResult, RoomListing } from "@/types/dto";
import type { RoomPaginationParams } from "../pagination";
import styles from "./RoomPagination.module.scss";

const PRESERVED_QUERY_KEYS = [
  "location",
  "locationId",
  "minPrice",
  "maxPrice",
  "checkIn",
  "checkOut",
  "guests",
  "category",
] as const;

export default function RoomPagination({
  page,
  filters,
}: {
  page: PaginatedResult<RoomListing>;
  filters: RoomPaginationParams;
}) {
  const firstItem =
    page.items.length > 0 ? (page.pageIndex - 1) * page.pageSize + 1 : 0;
  const lastItem =
    page.items.length > 0 ? firstItem + page.items.length - 1 : 0;
  const totalPages =
    page.totalCount === null
      ? null
      : Math.max(1, Math.ceil(page.totalCount / page.pageSize));
  const pageNumbers =
    totalPages === null
      ? [page.pageIndex]
      : getPageNumbers(page.pageIndex, totalPages);

  function getPageUrl(pageIndex: number): string {
    const params = new URLSearchParams({
      pageIndex: String(pageIndex),
      pageSize: String(page.pageSize),
    });
    for (const key of PRESERVED_QUERY_KEYS) {
      const value = filters[key];
      if (value !== undefined && value !== "") {
        params.set(key, String(value));
      }
    }
    if (filters.keyword) {
      params.set("keyword", filters.keyword);
    }
    return `/rooms?${params.toString()}`;
  }

  return (
    <div className={styles.pagination}>
      <form action="/rooms" className={styles.filters} method="get">
        <input name="pageIndex" type="hidden" value="1" />
        {PRESERVED_QUERY_KEYS.map((key) =>
          filters[key] !== undefined && filters[key] !== "" ? (
            <input
              key={key}
              name={key}
              type="hidden"
              value={String(filters[key])}
            />
          ) : null,
        )}
        <label>
          Tìm theo tên chỗ nghỉ
          <input
            defaultValue={filters.keyword}
            maxLength={100}
            name="keyword"
            placeholder="Nhập từ khóa"
            type="search"
          />
        </label>
        <label>
          Số chỗ nghỉ mỗi trang
          <select defaultValue={String(page.pageSize)} name="pageSize">
            <option value="12">12</option>
            <option value="24">24</option>
            <option value="48">48</option>
          </select>
        </label>
        <button type="submit">Áp dụng</button>
      </form>

      <div className={styles.navigation}>
        <p aria-live="polite">
          {page.totalCount === null
            ? `Hiển thị ${firstItem}–${lastItem}`
            : `Hiển thị ${firstItem}–${lastItem} trong ${page.totalCount} chỗ nghỉ`}
        </p>
        <nav aria-label="Phân trang danh sách chỗ nghỉ">
          {page.pageIndex > 1 ? (
            <Link href={getPageUrl(page.pageIndex - 1)}>Trước</Link>
          ) : (
            <span aria-disabled="true">Trước</span>
          )}
          <div aria-label="Số trang" className={styles.pageNumbers}>
            {pageNumbers.map((pageNumber, index) =>
              pageNumber === null ? (
                <span aria-hidden="true" className={styles.ellipsis} key={`ellipsis-${index}`}>
                  …
                </span>
              ) : pageNumber === page.pageIndex ? (
                <span aria-current="page" key={pageNumber}>
                  {pageNumber}
                </span>
              ) : (
                <Link href={getPageUrl(pageNumber)} key={pageNumber}>
                  {pageNumber}
                </Link>
              ),
            )}
          </div>
          {page.hasNextPage ? (
            <Link href={getPageUrl(page.pageIndex + 1)}>Tiếp</Link>
          ) : (
            <span aria-disabled="true">Tiếp</span>
          )}
        </nav>
      </div>
    </div>
  );
}

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): (number | null)[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const visiblePages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);
  const sortedPages = [...visiblePages]
    .filter((pageNumber) => pageNumber >= 1 && pageNumber <= totalPages)
    .sort((first, second) => first - second);

  return sortedPages.flatMap((pageNumber, index) => {
    if (index === 0) {
      return [pageNumber];
    }

    const previousPage = sortedPages[index - 1];
    return [
      ...(pageNumber - previousPage > 1 ? [null] : []),
      pageNumber,
    ];
  });
}
