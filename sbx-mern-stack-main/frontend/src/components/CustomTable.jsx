import React from 'react';

const CustomTable = ({
  columns = [],
  data = [],
  onAddRow,
  onDeleteRow,
  onEditRow,
  onViewRow,
  className = '',
}) => {
  return (
    <div className={`rounded-lg overflow-hidden shadow-md border border-gray-200 bg-white ${className}`}>
      <div className="overflow-x-auto">
        <table className="min-w-full w-full border-collapse text-xs">
          <thead>
            <tr className="bg-gradient-to-r from-indigo-600 to-indigo-700">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="px-3 py-2 text-left font-semibold text-white text-xs uppercase tracking-wide"
                >
                  {column.label}
                </th>
              ))}
              {(onDeleteRow || onEditRow || onViewRow) && (
                <th
                  className="px-3 py-2 text-left font-semibold text-white text-xs uppercase tracking-wide"
                >
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {data.map((row, rowIndex) => (
              <tr 
                key={rowIndex} 
                className="hover:bg-indigo-50 transition-colors duration-150 ease-in-out"
              >
                {columns.map((column) => (
                  <td
                    key={`${rowIndex}-${column.key}`}
                    className="px-3 py-2 text-gray-700 text-xs font-medium"
                  >
                    {row[column.key]}
                  </td>
                ))}
                {(onDeleteRow || onEditRow || onViewRow) && (
                  <td className="px-3 py-2 text-xs">
                    <div className="flex gap-1">
                      {onViewRow && (
                        <button
                          onClick={() => onViewRow(rowIndex)}
                          className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700 font-medium hover:bg-gray-200 transition-colors duration-150 ease-in-out"
                        >
                          View
                        </button>
                      )}
                      {onEditRow && (
                        <button
                          onClick={() => onEditRow(rowIndex)}
                          className="inline-flex items-center px-2 py-1 rounded text-xs bg-indigo-50 text-indigo-600 font-medium hover:bg-indigo-100 transition-colors duration-150 ease-in-out"
                        >
                          Edit
                        </button>
                      )}
                      {onDeleteRow && (
                        <button
                          onClick={() => onDeleteRow(rowIndex)}
                          className="inline-flex items-center px-2 py-1 rounded text-xs bg-red-50 text-red-600 font-medium hover:bg-red-100 transition-colors duration-150 ease-in-out"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
        </tbody>
      </table>
      </div>
      {onAddRow && (
        <div className="border-t border-gray-200 px-4 py-2 bg-gray-50">
          <button
            onClick={onAddRow}
            className="px-3 py-1.5 text-white rounded text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 transition-colors duration-150 ease-in-out shadow-sm"
          >
            + Add Row
          </button>
        </div>
      )}
    </div>
  );
};

export default CustomTable;
