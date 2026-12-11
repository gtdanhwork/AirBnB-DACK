import type { ReactNode } from "react";
import styles from "./DataTable.module.scss";

type DataTableProps = {
  columns: string[];
  rows?: ReactNode[][];
  customRows?: ReactNode[];
};

export default function DataTable({
  columns,
  rows = [],
  customRows,
}: DataTableProps) {
  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {customRows ??
            rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>{cell}</td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
