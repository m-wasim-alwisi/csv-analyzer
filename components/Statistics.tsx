'use client';

import React from 'react';
import { CSVAnalysis } from '@/app/utils/csvAnalyzer';
import { BarChart3, Hash, Type, AlertTriangle, XCircle,FileDigit, CheckCircle } from 'lucide-react';

interface StatisticsProps {
  analysis: CSVAnalysis;
}

export default function Statistics({ analysis }: StatisticsProps) {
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

  const validRows = analysis.totalRows - Math.max(totalNulls, totalWrongValues);

  const statCards = [
    {
      title: 'Total Rows',
      value: analysis.totalRows.toLocaleString(),
      icon: BarChart3,
      color: 'bg-blue-500',
      subtitle: `${validRows} valid`,
    },
    {
      title: 'Total Columns',
      value: analysis.totalColumns.toLocaleString(),
      icon: Hash,
      color: 'bg-green-500',
      subtitle: `${analysis.numericColumns.length} numeric`,
    },
    {
      title: 'Null Values',
      value: totalNulls.toLocaleString(),
      icon: AlertTriangle,
      color: 'bg-yellow-500',
      subtitle: `${((totalNulls / (analysis.totalRows * analysis.totalColumns)) * 100).toFixed(1)}%`,
    },
    {
      title: 'Contains Numbers',
      value: totalContainsNumbers.toLocaleString(),
      icon: FileDigit,
      color: 'bg-purple-500',
      subtitle: 'in text fields',
    },
    {
      title: 'Wrong Values',
      value: totalWrongValues.toLocaleString(),
      icon: XCircle,
      color: 'bg-red-500',
      subtitle: `${((totalWrongValues / (analysis.totalRows * analysis.totalColumns)) * 100).toFixed(1)}%`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
      {statCards.map((card, index) => (
        <div
          key={index}
          className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-4 flex items-center gap-3"
        >
          <div className={`${card.color} rounded-full p-2`}>
            <card.icon className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">{card.title}</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{card.value}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">{card.subtitle}</p>
          </div>
        </div>
      ))}
    </div>
  );
}