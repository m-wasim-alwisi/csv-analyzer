'use client';

import React from 'react';
import { CSVAnalysis } from '@/app/utils/csvAnalyzer';
import { TrendingUp, TrendingDown, Minus, Hash } from 'lucide-react';

interface AnalysisCardProps {
  analysis: CSVAnalysis;
}

export default function AnalysisCard({ analysis }: AnalysisCardProps) {
  return (
    <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Column Analysis
      </h3>

      <div className="space-y-6">
        {analysis.columnNames.map((col) => {
          const validation = analysis.columnValidation[col];
          const stats = analysis.numericStats[col];
          
          return (
            <div key={col} className="border-b border-gray-100 dark:border-[#27272a] last:border-0 pb-4 last:pb-0">
              {/* Column Header */}
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-800 dark:text-gray-200">{col}</h4>
                <span
                  className={`px-2 py-1 text-xs rounded-full ${
                    analysis.columnTypes[col] === 'numeric' || analysis.columnTypes[col] === 'integer'
                      ? 'bg-purple-100 dark:bg-purple-900/50 text-purple-800 dark:text-purple-300'
                      : 'bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300'
                  }`}
                >
                  {analysis.columnTypes[col]}
                </span>
              </div>

              {/* Validation Status */}
              <div className="flex gap-3 mb-3">
                <div className={`px-2 py-1 rounded text-xs ${
                  validation.nullCount > 0 
                    ? 'bg-yellow-100 dark:bg-yellow-900/50 text-yellow-800 dark:text-yellow-300' 
                    : 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300'
                }`}>
                  {validation.nullCount} null
                </div>
                <div className={`px-2 py-1 rounded text-xs ${
                  validation.wrongValueCount > 0 
                    ? 'bg-red-100 dark:bg-red-900/50 text-red-800 dark:text-red-300' 
                    : 'bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300'
                }`}>
                  {validation.wrongValueCount} invalid
                </div>
              </div>

              {/* Numeric Statistics */}
              {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-500 dark:text-green-400" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Maximum</p>
                      <p className="font-medium text-gray-900 dark:text-white">{stats.max.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <TrendingDown className="w-4 h-4 text-red-500 dark:text-red-400" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Minimum</p>
                      <p className="font-medium text-gray-900 dark:text-white">{stats.min.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Minus className="w-4 h-4 text-blue-500 dark:text-blue-400" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Average</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {stats.average.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Sum</p>
                      <p className="font-medium text-gray-900 dark:text-white">
                        {stats.sum.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}