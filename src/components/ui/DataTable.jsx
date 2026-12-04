export default function DataTable({ columns, data = [], loading, emptyMessage = "No data found." }) {
  return (
    <div className="overflow-x-auto border border-default rounded-lg bg-surface">
      <table className="w-full text-left text-sm">
        <thead className="bg-surface-hover border-b border-default text-slate">
          <tr>
            {columns.map((col, i) => (
              <th key={i} className="px-6 py-3 font-medium whitespace-nowrap">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-default">
          {loading ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-8 text-center text-slate">
                Loading...
              </td>
            </tr>
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-6 py-8 text-center text-slate">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((row, rowIndex) => (
              <tr key={rowIndex} className="hover:bg-surface-hover transition-colors">
                {columns.map((col, colIndex) => (
                  <td key={colIndex} className="px-6 py-4 text-ink">
                    {col.render ? col.render(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
