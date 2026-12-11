import { redirect } from "next/navigation";
import { ApiError, getLocations } from "@/services/api";
import type { LocationRecord, PaginatedResult } from "@/types/dto";
import { parseAdminPagination, type AdminSearchParams } from "../../pagination";
import { getAdminAccess, type AdminAccess } from "../../users/admin-access";
import LocationManagement from "./LocationManagement";
import styles from "./locations.module.scss";

export default async function LocationTab({
  searchParams,
}: {
  searchParams: AdminSearchParams;
}) {
  const pagination = await parseAdminPagination(searchParams);
  let accessResult: { access: AdminAccess } | { error: string };
  try {
    accessResult = { access: await getAdminAccess() };
  } catch (error) {
    if (error instanceof ApiError) {
      accessResult = { error: error.message };
    } else if (error instanceof TypeError) {
      accessResult = {
        error: "Unable to connect to the account service. Try again.",
      };
    } else {
      throw error;
    }
  }

  if ("error" in accessResult) {
    return <LocationMessage message={accessResult.error} />;
  }

  if (!accessResult.access.authorized) {
    if (accessResult.access.reason === "unauthenticated") {
      redirect("/login");
    }
    return (
      <LocationMessage
        message={
          accessResult.access.reason === "missing-user"
            ? "Your session is missing account details. Sign in again."
            : "You do not have permission to manage locations."
        }
      />
    );
  }

  let result:
    | { locations: PaginatedResult<LocationRecord> }
    | { error: string };
  try {
    result = {
      locations: await getLocations(
        pagination.pageIndex,
        pagination.pageSize,
        pagination.keyword,
      ),
    };
  } catch (error) {
    if (error instanceof ApiError) {
      result = { error: error.message };
    } else if (error instanceof TypeError) {
      result = { error: "Unable to connect to the location service. Try again." };
    } else {
      throw error;
    }
  }

  if ("error" in result) {
    return <LocationMessage message={result.error} />;
  }

  return (
    <LocationManagement
      initialPage={result.locations}
      key={`${pagination.pageIndex}:${pagination.pageSize}:${pagination.keyword}`}
      keyword={pagination.keyword}
    />
  );
}

function LocationMessage({ message }: { message: string }) {
  return (
    <section className={styles.section}>
      <h2>Locations</h2>
      <p className={styles.error} role="alert">
        {message}
      </p>
    </section>
  );
}
