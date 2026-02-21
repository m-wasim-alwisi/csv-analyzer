'use client';

import React from 'react';
import { CSVRow } from '@/app/utils/csvAnalyzer';

interface DataTableProps {
  data: CSVRow[];
  columnNames: string[];
}

export default function DataTable({ data, columnNames }: DataTableProps) {
  const displayData = data.slice(0, 100);

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200 dark:divide-[#27272a]">
        <thead className="bg-gray-50 dark:bg-[#27272a]">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              #
            </th>
            {columnNames.map((col, index) => (
              <th
                key={index}
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider"
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="bg-white dark:bg-[#18181b] divide-y divide-gray-200 dark:divide-[#27272a]">
          {displayData.map((row, rowIndex) => (
            <tr 
              key={rowIndex} 
              className={rowIndex % 2 === 0 ? 'bg-white dark:bg-[#18181b]' : 'bg-gray-50 dark:bg-[#27272a]'}
            >
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                {rowIndex + 1}
              </td>
              {columnNames.map((col, colIndex) => (
                <td
                  key={colIndex}
                  className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100"
                >
                  {row[col] || '-'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {data.length > 100 && (
        <div className="text-center py-4 text-gray-500 dark:text-gray-400">
          Showing 100 of {data.length.toLocaleString()} rows
        </div>
      )}
    </div>
  );
}