import Papa from 'papaparse';

export interface CSVRow {
  [key: string]: string;
}

export interface ColumnValidation {
  nullCount: number;
  wrongValueCount: number;
  containsNumberCount: number;
  nullIndices: number[];
  wrongValueIndices: number[];
  wrongValues: { index: number; value: string }[];
  containsNumberValues: { index: number; value: string }[];
}

export interface CSVAnalysis {
  totalRows: number;
  totalColumns: number;
  columnNames: string[];
  columnTypes: { [key: string]: string };
  numericColumns: string[];
  stringColumns: string[];
  columnValidation: { [key: string]: ColumnValidation };
  numericStats: {
    [key: string]: {
      min: number;
      max: number;
      average: number;
      sum: number;
    };
  };
}

// Check if string contains numbers
export const containsNumbers = (value: string): boolean => {
  if (!value) return false;
  return /\d/.test(value);
};

// Check if string contains only numbers
export const containsOnlyNumbers = (value: string): boolean => {
  if (!value) return false;
  return /^\d+$/.test(value);
};

// Check if string contains letters
export const containsLetters = (value: string): boolean => {
  if (!value) return false;
  return /[a-zA-Z]/.test(value);
};

// Check if string contains only letters
export const containsOnlyLetters = (value: string): boolean => {
  if (!value) return false;
  return /^[a-zA-Z]+$/.test(value);
};

// Check if string is alphanumeric
export const isAlphanumeric = (value: string): boolean => {
  if (!value) return false;
  return /^[a-zA-Z0-9]+$/.test(value);
};

// Check if string contains special characters
export const containsSpecialChars = (value: string): boolean => {
  if (!value) return false;
  return /[^a-zA-Z0-9\s]/.test(value);
};

// Check if a value is null/undefined/empty
export const isNullValue = (value: string | undefined | null): boolean => {
  if (value === undefined || value === null) return true;
  const trimmed = value.trim();
  return trimmed === '' || 
         trimmed.toLowerCase() === 'null' || 
         trimmed.toLowerCase() === 'na' || 
         trimmed.toLowerCase() === 'n/a' || 
         trimmed === '-' ||
         trimmed.toLowerCase() === 'undefined';
};

// Validate if a value is wrong/invalid based on column type
export const isWrongValue = (value: string, columnType: string): boolean => {
  const trimmed = value?.trim();
  
  if (!trimmed || trimmed === '') return false;
  
  switch (columnType) {
    case 'numeric':
      const num = parseFloat(trimmed);
      return isNaN(num) || !isFinite(num);
    
    case 'integer':
      const int = parseInt(trimmed, 10);
      return isNaN(int) || int.toString() !== trimmed;
    
    case 'email':
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return !emailRegex.test(trimmed);
    
    case 'date':
      const dateRegex = /^\d{4}-\d{2}-\d{2}$|^\d{2}\/\d{2}\/\d{4}$/;
      const isValidFormat = dateRegex.test(trimmed);
      if (!isValidFormat) return true;
      const date = new Date(trimmed);
      return isNaN(date.getTime());
    
    case 'phone':
      const phoneRegex = /^[\d\s\-\+\$\$]{10,}$/;
      return !phoneRegex.test(trimmed);
    
    case 'boolean':
      const validBooleans = ['true', 'false', '1', '0', 'yes', 'no'];
      return !validBooleans.includes(trimmed.toLowerCase());
    
    case 'url':
      try {
        new URL(trimmed);
        return false;
      } catch {
        return true;
      }
    
    case 'name':
      // Names should not contain numbers
      if (containsNumbers(trimmed)) return true;
      // Names should contain letters
      if (!containsLetters(trimmed)) return true;
      return false;
    
    case 'alpha':
      // Should only contain letters
      return !containsOnlyLetters(trimmed);
    
    case 'alphanumeric':
      // Should only contain letters and numbers
      return !isAlphanumeric(trimmed);
    
    default:
      if (trimmed.length > 1000) return true;
      if (/^[\W_]+$/.test(trimmed)) return true;
      return false;
  }
};

// Detect column type based on values
export const detectColumnType = (values: string[]): string => {
  const nonNullValues = values.filter(v => !isNullValue(v));
  
  if (nonNullValues.length === 0) return 'string';
  
  // Check for numeric
  const numericCount = nonNullValues.filter(v => !isNaN(parseFloat(v)) && isFinite(parseFloat(v))).length;
  if (numericCount / nonNullValues.length > 0.8) {
    const integerCount = nonNullValues.filter(v => Number.isInteger(parseFloat(v))).length;
    return integerCount / numericCount > 0.9 ? 'integer' : 'numeric';
  }
  
  // Check for email
  const emailCount = nonNullValues.filter(v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)).length;
  if (emailCount / nonNullValues.length > 0.8) return 'email';
  
  // Check for date
  const dateCount = nonNullValues.filter(v => {
    const d = new Date(v);
    return !isNaN(d.getTime());
  }).length;
  if (dateCount / nonNullValues.length > 0.8) return 'date';
  
  // Check for boolean
  const boolValues = ['true', 'false', '1', '0', 'yes', 'no'];
  const boolCount = nonNullValues.filter(v => boolValues.includes(v.toLowerCase())).length;
  if (boolCount / nonNullValues.length > 0.8) return 'boolean';
  
  // Check for phone
  const phoneCount = nonNullValues.filter(v => /^[\d\s\-\+\$\$]{10,}$/.test(v)).length;
  if (phoneCount / nonNullValues.length > 0.8) return 'phone';
  
  // Check for URL
  const urlCount = nonNullValues.filter(v => {
    try {
      new URL(v);
      return true;
    } catch {
      return false;
    }
  }).length;
  if (urlCount / nonNullValues.length > 0.8) return 'url';
  
  // Check for name-like strings (mostly letters, no numbers)
  const nameLikeCount = nonNullValues.filter(v => {
    const hasLetters = /[a-zA-Z]/.test(v);
    const hasNoNumbers = !/\d/.test(v);
    return hasLetters && hasNoNumbers;
  }).length;
  if (nameLikeCount / nonNullValues.length > 0.8) return 'name';
  
  return 'string';
};

export const parseCSV = (file: File): Promise<CSVRow[]> => {
  return new Promise((resolve, reject) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          reject(new Error('Error parsing CSV file'));
        } else {
          resolve(results.data as CSVRow[]);
        }
      },
      error: (error) => {
        reject(error);
      },
    });
  });
};

export const analyzeCSV = (data: CSVRow[]): CSVAnalysis => {
  if (data.length === 0) {
    return {
      totalRows: 0,
      totalColumns: 0,
      columnNames: [],
      columnTypes: {},
      numericColumns: [],
      stringColumns: [],
      columnValidation: {},
      numericStats: {},
    };
  }

  const columnNames = Object.keys(data[0]);
  const totalColumns = columnNames.length;
  const columnTypes: { [key: string]: string } = {};
  const columnValidation: { [key: string]: ColumnValidation } = {};
  const numericStats: { [key: string]: any } = {};

  // First pass: detect column types
  columnNames.forEach((col) => {
    const values = data.map((row) => row[col] || '');
    columnTypes[col] = detectColumnType(values);
  });

  // Second pass: validate each column
  columnNames.forEach((col) => {
    const values = data.map((row) => row[col] || '');
    const colType = columnTypes[col];
    
    let nullCount = 0;
    let wrongValueCount = 0;
    let containsNumberCount = 0;
    const nullIndices: number[] = [];
    const wrongValueIndices: number[] = [];
    const wrongValues: { index: number; value: string }[] = [];
    const containsNumberValues: { index: number; value: string }[] = [];

    values.forEach((value, index) => {
      // Check for null values
      if (isNullValue(value)) {
        nullCount++;
        nullIndices.push(index);
      } else {
        // Check for wrong/invalid values
        if (isWrongValue(value, colType)) {
          wrongValueCount++;
          wrongValueIndices.push(index);
          wrongValues.push({ index: index + 1, value: value });
        }
        
        // Check if string contains numbers (for string columns)
        if (colType === 'string' || colType === 'name') {
          if (containsNumbers(value)) {
            containsNumberCount++;
            containsNumberValues.push({ index: index + 1, value: value });
          }
        }
      }
    });

    columnValidation[col] = {
      nullCount,
      wrongValueCount,
      containsNumberCount,
      nullIndices,
      wrongValueIndices,
      wrongValues: wrongValues.slice(0, 10),
      containsNumberValues: containsNumberValues.slice(0, 10),
    };

    // Calculate numeric stats
    if (colType === 'numeric' || colType === 'integer') {
      const numbers = values
        .filter((v) => !isNullValue(v) && !isWrongValue(v, colType))
        .map((v) => parseFloat(v))
        .filter((n) => !isNaN(n));

      if (numbers.length > 0) {
        const sum = numbers.reduce((a, b) => a + b, 0);
        numericStats[col] = {
          min: Math.min(...numbers),
          max: Math.max(...numbers),
          average: sum / numbers.length,
          sum: sum,
          count: numbers.length,
        };
      }
    }
  });

  const numericColumns = columnNames.filter(
    (col) => columnTypes[col] === 'numeric' || columnTypes[col] === 'integer'
  );
  const stringColumns = columnNames.filter(
    (col) => !['numeric', 'integer'].includes(columnTypes[col])
  );

  return {
    totalRows: data.length,
    totalColumns,
    columnNames,
    columnTypes,
    numericColumns,
    stringColumns,
    columnValidation,
    numericStats,
  };
};

export const validateCSVColumns = (data: CSVRow[]): { valid: boolean; error?: string } => {
  if (data.length === 0) {
    return { valid: false, error: 'CSV file is empty' };
  }

  const columnCount = Object.keys(data[0]).length;

  if (columnCount !== 5) {
    return {
      valid: false,
      error: `Invalid column count. Expected 5 columns, found ${columnCount}`,
    };
  }

  return { valid: true };
};