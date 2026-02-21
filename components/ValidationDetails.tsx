'use client';

import React, { useState } from 'react';
import { CSVAnalysis } from '@/app/utils/csvAnalyzer';
import { AlertTriangle, XCircle, ChevronDown, ChevronUp, FileDigit , CheckCircle } from 'lucide-react';

interface ValidationDetailsProps {
  analysis: CSVAnalysis;
}

export default function ValidationDetails({ analysis }: ValidationDetailsProps) {
  const [selectedColumn, setSelectedColumn] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'summary' | 'detailed'>('summary');

  const totalNulls = Object.values(analysis.columnValidation).reduce(
    (sum, v) => sum + v.nullCount, 
    0
  );
  
  const totalWrongValues = Object.values(analysis.columnValidation).reduce(
    (sum, v) => sum + v.wrongValueCount, 
    0
  );

  const totalContainsNumbers = Object.values(analysis.columnValidation).reduce(
    (sum, v) => sum + v.containsNumberCount, 
    0
  );

  if (totalNulls === 0 && totalWrongValues === 0 && totalContainsNumbers === 0) {
    return (
      <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Data Quality Report
        </h3>
        <div className="text-center py-8">
          <div className="bg-green-100 dark:bg-green-900/30 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>
          <p className="text-green-600 dark:text-green-400 font-medium">All data is valid!</p>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">No null, invalid, or numeric issues found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
          Data Quality Report
        </h3>
        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('summary')}
            className={`px-3 py-1 text-sm rounded ${
              viewMode === 'summary' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-100 dark:bg-[#27272a] text-gray-700 dark:text-gray-200'
            }`}
          >
            Summary
          </button>
          <button
            onClick={() => setViewMode('detailed')}
            className={`px-3 py-1 text-sm rounded ${
              viewMode === 'detailed' 
                ? 'bg-blue-500 text-white' 
                : 'bg-gray-100 dark:bg-[#27272a] text-gray-700 dark:text-gray-200'
            }`}
          >
            Detailed
          </button>
        </div>
      </div>

      {viewMode === 'summary' ? (
        <div className="space-y-4">
          {analysis.columnNames.map((col) => {
            const validation = analysis.columnValidation[col];
            const hasIssues = validation.nullCount > 0 || 
                           validation.wrongValueCount > 0 || 
                           validation.containsNumberCount > 0;
            
            if (!hasIssues) return null;

            return (
              <div 
                key={col}
                className="border border-gray-200 dark:border-[#27272a] rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-[#27272a] cursor-pointer"
                onClick={() => setSelectedColumn(selectedColumn === col ? null : col)}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">{col}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Type: {analysis.columnTypes[col]}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {validation.nullCount > 0 && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300 rounded text-sm">
                        <AlertTriangle className="w-4 h-4" />
                        {validation.nullCount} null
                      </span>
                    )}
                    {validation.wrongValueCount > 0 && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300 rounded text-sm">
                        <XCircle className="w-4 h-4" />
                        {validation.wrongValueCount} invalid
                      </span>
                    )}
                    {validation.containsNumberCount > 0 && (
                      <span className="flex items-center gap-1 px-2 py-1 bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300 rounded text-sm">
                        <FileDigit className="w-4 h-4" />
                        {validation.containsNumberCount} has numbers
                      </span>
                    )}
                    {selectedColumn === col ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-[#27272a]">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">Column</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">Type</th>
                <th className="px-4 py-2 text-left font-medium text-green-600 dark:text-green-400">Valid</th>
                <th className="px-4 py-2 text-left font-medium text-yellow-600 dark:text-yellow-400">Null</th>
                <th className="px-4 py-2 text-left font-medium text-red-600 dark:text-red-400">Invalid</th>
                <th className="px-4 py-2 text-left font-medium text-purple-600 dark:text-purple-400">Has Numbers</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600 dark:text-gray-300">Quality</th>
              </tr>
            </thead>
            <tbody>
              {analysis.columnNames.map((col) => {
                const validation = analysis.columnValidation[col];
                const validCount = analysis.totalRows - validation.nullCount - validation.wrongValueCount;
                const quality = ((validCount / analysis.totalRows) * 100).toFixed(1);
                
                return (
                  <tr key={col} className="border-t border-gray-100 dark:border-[#27272a]">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{col}</td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{analysis.columnTypes[col]}</td>
                    <td className="px-4 py-3 text-green-600 dark:text-green-400">{validCount}</td>
                    <td className="px-4 py-3 text-yellow-600 dark:text-yellow-400">{validation.nullCount}</td>
                    <td className="px-4 py-3 text-red-600 dark:text-red-400">{validation.wrongValueCount}</td>
                    <td className="px-4 py-3 text-purple-600 dark:text-purple-400">{validation.containsNumberCount}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 bg-gray-200 dark:bg-[#3f3f46] rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${
                              parseFloat(quality) > 90 
                                ? 'bg-green-500' 
                                : parseFloat(quality) > 70 
                                ? 'bg-yellow-500' 
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${quality}%` }}
                          />
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">{quality}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-gray-50 dark:bg-[#27272a] font-medium">
              <tr>
                <td className="px-4 py-3 text-gray-900 dark:text-white">TOTAL</td>
                <td className="px-4 py-3 text-gray-600 dark:text-gray-400">-</td>
                <td className="px-4 py-3 text-green-600 dark:text-green-400">
                  {analysis.totalRows * analysis.totalColumns - totalNulls - totalWrongValues}
                </td>
                <td className="px-4 py-3 text-yellow-600 dark:text-yellow-400">{totalNulls}</td>
                <td className="px-4 py-3 text-red-600 dark:text-red-400">{totalWrongValues}</td>
                <td className="px-4 py-3 text-purple-600 dark:text-purple-400">{totalContainsNumbers}</td>
                <td className="px-4 py-3 text-gray-900 dark:text-white">
                  {(((analysis.totalRows * analysis.totalColumns - totalNulls - totalWrongValues) / 
                     (analysis.totalRows * analysis.totalColumns)) * 100).toFixed(1)}%
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}