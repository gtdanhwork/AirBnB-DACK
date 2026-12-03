import DataTable from "../../../components/DataTable/DataTable";

const columns = ["Name", "Email", "Role", "Status"];
const rows = [
  ["Alex Morgan", "alex@example.com", "Guest", "Active"],
  ["Jamie Nguyen", "jamie@example.com", "Host", "Active"],
  ["Taylor Chen", "taylor@example.com", "Guest", "Pending"],
];

export default function AdminUsersPage() {
  return (
    <section>
      <p>Administration</p>
      <h1>Users</h1>
      <p>Review and manage account access.</p>
      <DataTable columns={columns} rows={rows} />
    </section>
  );
}
