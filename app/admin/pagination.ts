export type AdminSearchParams = Promise<
  Record<string, string | string[] | undefined>
>;

export interface AdminPaginationParams {
  pageIndex: number;
  pageSize: 10 | 25 | 50;
  keyword: string;
}

function firstValue(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function parseAdminPagination(
  searchParams: AdminSearchParams,
): Promise<AdminPaginationParams> {
  const params = await searchParams;
  const pageIndexValue = Number(firstValue(params.pageIndex));
  const pageSizeValue = Number(firstValue(params.pageSize));
  const keyword = firstValue(params.keyword)?.trim() ?? "";

  return {
    pageIndex:
      Number.isSafeInteger(pageIndexValue) && pageIndexValue > 0
        ? pageIndexValue
        : 1,
    pageSize:
      pageSizeValue === 25 || pageSizeValue === 50
        ? pageSizeValue
        : 10,
    keyword: keyword.slice(0, 100),
  };
}
