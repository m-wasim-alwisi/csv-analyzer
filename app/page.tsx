'use client';

import React, { useState } from 'react';
import FileUpload from '@/components/FileUpload';
import DataTable from '@/components/DataTable';
import Statistics from '@/components/Statistics';
import AnalysisCard from '@/components/AnalysisCard';
import ValidationDetails from '@/components/ValidationDetails';
import ThemeToggle from '@/components/ThemeToggle';
import { analyzeCSV, validateCSVColumns, CSVRow, CSVAnalysis } from '@/app/utils/csvAnalyzer';
import { FileText, Download, RefreshCw, BarChart3, Table2, CheckCircle } from 'lucide-react';

export default function Home() {
  const [data, setData] = useState<CSVRow[]>([]);
  const [analysis, setAnalysis] = useState<CSVAnalysis | null>(null);
  const [columnNames, setColumnNames] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'analysis' | 'data' | 'validation'>('analysis');

  const handleFileSelect = (parsedData: any[]) => {
    setIsLoading(true);
    setError(null);
    setActiveTab('analysis');

    try {
      const validation = validateCSVColumns(parsedData as CSVRow[]);

      if (!validation.valid) {
        setError(validation.error || 'Invalid CSV format');
        setData([]);
        setAnalysis(null);
        setColumnNames([]);
        return;
      }

      const columnNames = Object.keys(parsedData[0]);
      setColumnNames(columnNames);
      setData(parsedData as CSVRow[]);

      const analysisResult = analyzeCSV(parsedData as CSVRow[]);
      setAnalysis(analysisResult);
    } catch (err) {
      setError('Failed to analyze CSV file');
      console.error('Analysis error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setData([]);
    setAnalysis(null);
    setColumnNames([]);
    setError(null);
    setFileName(null);
    setActiveTab('analysis');
  };

  const downloadAnalysis = () => {
    if (!analysis || !data) return;

    const report = {
      fileName,
      generatedAt: new Date().toISOString(),
      summary: {
        totalRows: analysis.totalRows,
        totalColumns: analysis.totalColumns,
        columnTypes: analysis.columnTypes,
        totalNulls: Object.values(analysis.columnValidation).reduce((s, v) => s + v.nullCount, 0),
        totalWrongValues: Object.values(analysis.columnValidation).reduce((s, v) => s + v.wrongValueCount, 0),
        totalContainsNumbers: Object.values(analysis.columnValidation).reduce((s, v) => s + v.containsNumberCount, 0),
      },
      columnValidation: analysis.columnValidation,
      numericStatistics: analysis.numericStats,
      dataPreview: data.slice(0, 50),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis-${fileName?.replace('.csv', '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalNulls = analysis ? Object.values(analysis.columnValidation).reduce((s, v) => s + v.nullCount, 0) : 0;
  const totalWrongValues = analysis ? Object.values(analysis.columnValidation).reduce((s, v) => s + v.wrongValueCount, 0) : 0;
  const totalContainsNumbers = analysis ? Object.values(analysis.columnValidation).reduce((s, v) => s + v.containsNumberCount, 0) : 0;
  const hasIssues = totalNulls > 0 || totalWrongValues > 0 || totalContainsNumbers > 0;

  return (
    <div className="min-h-screen bg-[#f9fafb] dark:bg-[#09090b] text-gray-900 dark:text-white transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-[#18181b] shadow-sm border-b border-gray-200 dark:border-[#27272a] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 rounded-lg p-2">
                <FileText className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">CSV Analyzer</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">Analyze 5-column CSV files instantly</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ThemeToggle />

              {data.length > 0 && (
                <>
                  <button
                    onClick={downloadAnalysis}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    <span className="hidden sm:inline">Export</span>
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-[#27272a] text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-[#3f3f46] transition-colors"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* File Upload Section */}
        {data.length === 0 && (
          <div className="mb-12">
            <FileUpload
              onFileSelect={handleFileSelect}
              isLoading={isLoading}
              error={error}
            />
          </div>
        )}

        {/* Analysis Results */}
        {data.length > 0 && analysis && (
          <div className="space-y-8">
            {/* File Info */}
            <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-sm p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3 flex-wrap">
                <FileText className="w-5 h-5 text-blue-500" />
                <span className="font-medium dark:text-white">{fileName || 'Uploaded File'}</span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-500 dark:text-gray-400">{data.length.toLocaleString()} rows</span>
                <span className="text-gray-400">|</span>
                <span className="text-gray-500 dark:text-gray-400">{columnNames.length} columns</span>
              </div>
              
              {hasIssues ? (
                <div className="flex items-center gap-2 px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded-full text-sm">
                  <span className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></span>
                  {totalNulls + totalWrongValues + totalContainsNumbers} issues found
                </div>
              ) : (
                <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 rounded-full text-sm">
                  <CheckCircle className="w-4 h-4" />
                  All data valid
                </div>
              )}
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-[#27272a]">
              <nav className="-mb-px flex gap-4 sm:gap-8 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('analysis')}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    activeTab === 'analysis'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" />
                    Analysis
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('validation')}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    activeTab === 'validation'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Data Quality
                    {hasIssues && (
                      <span className="ml-1 px-2 py-0.5 bg-red-100 dark:bg-red-900/50 text-red-600 dark:text-red-400 text-xs rounded-full">
                        {totalNulls + totalWrongValues + totalContainsNumbers}
                      </span>
                    )}
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('data')}
                  className={`pb-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    activeTab === 'data'
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Table2 className="w-4 h-4" />
                    Data Preview
                  </div>
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            {activeTab === 'analysis' && (
              <div className="space-y-8">
                <Statistics analysis={analysis} />

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <AnalysisCard analysis={analysis} />
                  
                  <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Quick Summary
                    </h3>
                    <div className="space-y-4">
                      <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-[#27272a] rounded-lg">
                        <span className="text-gray-600 dark:text-gray-300">Numeric Columns</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {analysis.numericColumns.join(', ') || 'None'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-[#27272a] rounded-lg">
                        <span className="text-gray-600 dark:text-gray-300">String Columns</span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          {analysis.stringColumns.join(', ') || 'None'}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-[#27272a] rounded-lg">
                        <span className="text-gray-600 dark:text-gray-300">Total Valid Values</span>
                        <span className="font-medium text-green-600 dark:text-green-400">
                          {(analysis.totalRows * analysis.totalColumns - totalNulls - totalWrongValues).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-[#27272a] rounded-lg">
                        <span className="text-gray-600 dark:text-gray-300">Data Quality Score</span>
                        <span className={`font-medium ${
                          ((analysis.totalRows * analysis.totalColumns - totalNulls - totalWrongValues) / (analysis.totalRows * analysis.totalColumns)) > 0.9
                            ? 'text-green-600 dark:text-green-400'
                            : ((analysis.totalRows * analysis.totalColumns - totalNulls - totalWrongValues) / (analysis.totalRows * analysis.totalColumns)) > 0.7
                            ? 'text-yellow-600 dark:text-yellow-400'
                            : 'text-red-600 dark:text-red-400'
                        }`}>
                          {(((analysis.totalRows * analysis.totalColumns - totalNulls - totalWrongValues) / (analysis.totalRows * analysis.totalColumns)) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'validation' && (
              <ValidationDetails analysis={analysis} />
            )}

            {activeTab === 'data' && (
              <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Data Preview
                </h3>
                <DataTable data={data} columnNames={columnNames} />
              </div>
            )}
          </div>
        )}

        {/* Features Section */}
        {data.length === 0 && !isLoading && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white text-center mb-8">
              How It Works
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6 text-center hover:shadow-lg transition-shadow">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">1</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Upload CSV</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Upload any CSV file with exactly 5 columns
                </p>
              </div>
              <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6 text-center hover:shadow-lg transition-shadow">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">2</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Auto Analysis</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  System automatically detects column types and calculates statistics
                </p>
              </div>
              <div className="bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6 text-center hover:shadow-lg transition-shadow">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
                  <span className="text-blue-600 dark:text-blue-400 font-bold">3</span>
                </div>
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">Export Results</h3>
                <p className="text-gray-600 dark:text-gray-400">
                  Download comprehensive analysis report in JSON format
                </p>
              </div>
            </div>

            {/* Features Grid */}
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-[#18181b] rounded-lg p-4 flex items-center gap-3 shadow-md">
                <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Null Detection</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Find missing values</p>
                </div>
              </div>
              <div className="bg-white dark:bg-[#18181b] rounded-lg p-4 flex items-center gap-3 shadow-md">
                <div className="bg-red-100 dark:bg-red-900/30 p-2 rounded-lg">
                  <span className="text-red-600 dark:text-red-400 text-lg font-bold">#</span>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Number Check</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Detect numbers in text</p>
                </div>
              </div>
              <div className="bg-white dark:bg-[#18181b] rounded-lg p-4 flex items-center gap-3 shadow-md">
                <div className="bg-purple-100 dark:bg-purple-900/30 p-2 rounded-lg">
                  <BarChart3 className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Statistics</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Min, Max, Avg, Sum</p>
                </div>
              </div>
              <div className="bg-white dark:bg-[#18181b] rounded-lg p-4 flex items-center gap-3 shadow-md">
                <div className="bg-yellow-100 dark:bg-yellow-900/30 p-2 rounded-lg">
                  <Download className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Export</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400">JSON report</p>
                </div>
              </div>
            </div>

            {/* Supported Column Types */}
            <div className="mt-12">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white text-center mb-6">
                Supported Column Types
              </h3>
              <div className="flex flex-wrap justify-center gap-3">
                {[
                  { name: 'Numeric', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300' },
                  { name: 'Integer', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300' },
                  { name: 'String', color: 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300' },
                  { name: 'Email', color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300' },
                  { name: 'Date', color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300' },
                  { name: 'Phone', color: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300' },
                  { name: 'Boolean', color: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300' },
                  { name: 'Name', color: 'bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300' },
                ].map((type, index) => (
                  <span
                    key={index}
                    className={`px-4 py-2 rounded-full text-sm font-medium ${type.color}`}
                  >
                    {type.name}
                  </span>
                ))}
              </div>
            </div>

            {/* Sample CSV Format */}
            <div className="mt-12 bg-white dark:bg-[#18181b] rounded-lg shadow-md p-6">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Expected CSV Format
              </h3>
              <div className="bg-gray-50 dark:bg-[#27272a] rounded-lg p-4 overflow-x-auto">
                <pre className="text-sm text-gray-700 dark:text-gray-300">
{`name,age,salary,department,experience
John Doe,28,55000,Engineering,3
Jane Smith,32,72000,Marketing,5
Mike Johnson,45,95000,Sales,12
Emily Brown,26,48000,Engineering,2`}
                </pre>
              </div>
              <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                💡 Your CSV must have exactly 5 columns. The system will automatically detect column types.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-[#18181b] border-t border-gray-200 dark:border-[#27272a] mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              CSV Analyzer - Built with Next.js
            </p>
            <div className="flex items-center gap-4">
              <span className="text-sm text-gray-400 dark:text-gray-500">Dark Mode</span>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}