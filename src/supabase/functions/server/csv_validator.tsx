// CSV Validator - Helper functions to validate CSV data before loading

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  stats: {
    totalLines: number;
    validLines: number;
    sampleData?: any;
  };
}

export function validateMoviesMetadataCSV(csvContent: string): ValidationResult {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: [],
    stats: {
      totalLines: 0,
      validLines: 0
    }
  };

  if (!csvContent || csvContent.trim() === '') {
    result.valid = false;
    result.errors.push('CSV content is empty');
    return result;
  }

  const lines = csvContent.split('\n').filter(line => line.trim());
  result.stats.totalLines = lines.length;

  if (lines.length < 2) {
    result.valid = false;
    result.errors.push('CSV must have at least a header and one data row');
    return result;
  }

  // Check header
  const header = lines[0].toLowerCase();
  const requiredColumns = ['id', 'title', 'genres', 'overview', 'vote_average', 'poster_path'];
  const missingColumns = requiredColumns.filter(col => !header.includes(col));
  
  if (missingColumns.length > 0) {
    result.valid = false;
    result.errors.push(`Missing required columns: ${missingColumns.join(', ')}`);
  }

  // Check sample rows
  const sampleSize = Math.min(10, lines.length - 1);
  let validCount = 0;

  for (let i = 1; i <= sampleSize; i++) {
    const line = lines[i];
    if (line.includes(',') && line.length > 50) {
      validCount++;
    }
  }

  result.stats.validLines = validCount;

  if (validCount === 0) {
    result.valid = false;
    result.errors.push('No valid data rows found in sample');
  } else if (validCount < sampleSize * 0.5) {
    result.warnings.push('Many rows appear to be malformed');
  }

  // Try to parse first data row
  try {
    const firstDataLine = lines[1];
    result.stats.sampleData = {
      preview: firstDataLine.substring(0, 100) + '...',
      length: firstDataLine.length
    };
  } catch (error) {
    result.warnings.push('Could not parse sample data row');
  }

  return result;
}

export function validateCreditsCSV(csvContent: string): ValidationResult {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: [],
    stats: {
      totalLines: 0,
      validLines: 0
    }
  };

  if (!csvContent || csvContent.trim() === '') {
    result.valid = false;
    result.errors.push('CSV content is empty');
    return result;
  }

  const lines = csvContent.split('\n').filter(line => line.trim());
  result.stats.totalLines = lines.length;

  if (lines.length < 2) {
    result.valid = false;
    result.errors.push('CSV must have at least a header and one data row');
    return result;
  }

  // Check for cast and crew columns
  const header = lines[0].toLowerCase();
  if (!header.includes('cast') || !header.includes('crew')) {
    result.valid = false;
    result.errors.push('Credits CSV must have "cast" and "crew" columns');
  }

  return result;
}

export function validateKeywordsCSV(csvContent: string): ValidationResult {
  const result: ValidationResult = {
    valid: true,
    errors: [],
    warnings: [],
    stats: {
      totalLines: 0,
      validLines: 0
    }
  };

  if (!csvContent || csvContent.trim() === '') {
    result.valid = false;
    result.errors.push('CSV content is empty');
    return result;
  }

  const lines = csvContent.split('\n').filter(line => line.trim());
  result.stats.totalLines = lines.length;

  if (lines.length < 2) {
    result.valid = false;
    result.errors.push('CSV must have at least a header and one data row');
    return result;
  }

  // Check for keywords column
  const header = lines[0].toLowerCase();
  if (!header.includes('keywords')) {
    result.valid = false;
    result.errors.push('Keywords CSV must have "keywords" column');
  }

  return result;
}

export function validateAllCSVs(
  metadataCSV: string,
  creditsCSV: string,
  keywordsCSV: string
): {
  allValid: boolean;
  metadata: ValidationResult;
  credits: ValidationResult;
  keywords: ValidationResult;
} {
  const metadata = validateMoviesMetadataCSV(metadataCSV);
  const credits = validateCreditsCSV(creditsCSV);
  const keywords = validateKeywordsCSV(keywordsCSV);

  return {
    allValid: metadata.valid && credits.valid && keywords.valid,
    metadata,
    credits,
    keywords
  };
}

// Helper to print validation report
export function printValidationReport(validation: ReturnType<typeof validateAllCSVs>): void {
  console.log('=== CSV Validation Report ===\n');
  
  console.log('📊 Metadata CSV:');
  console.log(`  Valid: ${validation.metadata.valid ? '✅' : '❌'}`);
  console.log(`  Total Lines: ${validation.metadata.stats.totalLines}`);
  if (validation.metadata.errors.length > 0) {
    console.log(`  Errors: ${validation.metadata.errors.join(', ')}`);
  }
  if (validation.metadata.warnings.length > 0) {
    console.log(`  Warnings: ${validation.metadata.warnings.join(', ')}`);
  }
  console.log('');

  console.log('🎬 Credits CSV:');
  console.log(`  Valid: ${validation.credits.valid ? '✅' : '❌'}`);
  console.log(`  Total Lines: ${validation.credits.stats.totalLines}`);
  if (validation.credits.errors.length > 0) {
    console.log(`  Errors: ${validation.credits.errors.join(', ')}`);
  }
  console.log('');

  console.log('🔖 Keywords CSV:');
  console.log(`  Valid: ${validation.keywords.valid ? '✅' : '❌'}`);
  console.log(`  Total Lines: ${validation.keywords.stats.totalLines}`);
  if (validation.keywords.errors.length > 0) {
    console.log(`  Errors: ${validation.keywords.errors.join(', ')}`);
  }
  console.log('');

  console.log(`Overall: ${validation.allValid ? '✅ All CSVs valid' : '❌ Some CSVs have errors'}`);
  console.log('=============================\n');
}
