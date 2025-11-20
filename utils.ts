import { RentRow, IncomeRow, TransitRow, MergedData } from './types';
import { GoogleGenAI } from "@google/genai";

// Mapping of internal column names to possible CSV header variations
const COLUMN_ALIASES: Record<string, string[]> = {
  'zip': ['zip', 'zip code', 'zipcode', 'zcta', 'geo_id', 'id', 'geographic area name', 'name', 'geography', 'label'],
  'median_rent': ['median_rent', 'rent', 'median gross rent', 'median gross rent (dollars)', 'estimate!!median gross rent', 'b25064_001e'],
  'median_income': ['median_income', 'income', 'median household income', 'estimate!!median household income', 'median household income (in the past 12 months)', 'b19013_001e'],
  'bus_stops': ['bus_stops', 'stops', 'count', 'stop_count', 'bus stops', 'number of stops']
};

// Helper to normalize header string for comparison
const normalizeHeader = (h: string) => h.trim().toLowerCase().replace(/^"|"$/g, '').replace(/[^\w\s]/g, ' ').trim();

// Helper to check if a header matches an alias for a required column
const matchesColumn = (header: string, requiredCol: string): boolean => {
    const normalized = normalizeHeader(header);
    if (!normalized) return false;
    
    // Direct match check
    if (normalized === requiredCol) return true;
    
    // Alias match check
    const aliases = COLUMN_ALIASES[requiredCol] || [];
    return aliases.some(alias => normalized.includes(normalizeHeader(alias)));
};

export const parseCSV = async <T>(file: File, requiredColumns: string[]): Promise<T[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const rawText = e.target?.result as string;
      if (!rawText) return resolve([]);

      // Remove Byte Order Mark (BOM)
      const text = rawText.replace(/^\uFEFF/, '');
      const lines = text.split(/\r\n|\n/).filter((line) => line.trim() !== '');
      
      if (lines.length < 1) {
        return resolve([]);
      }

      // HEADER DETECTION LOGIC
      let headerRowIndex = -1;
      let columnMap: Record<string, number> = {}; 

      for (let i = 0; i < Math.min(lines.length, 20); i++) {
        const rowCells = lines[i].split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        const currentMap: Record<string, number> = {};
        let matchCount = 0;

        requiredColumns.forEach(reqCol => {
            const idx = rowCells.findIndex(cell => matchesColumn(cell, reqCol));
            if (idx !== -1) {
                currentMap[reqCol] = idx;
                matchCount++;
            }
        });

        if (matchCount === requiredColumns.length) {
            headerRowIndex = i;
            columnMap = currentMap;
            break;
        }
      }

      if (headerRowIndex === -1) {
          reject(new Error(`CSV Header Mismatch. Could not find required columns (${requiredColumns.join(', ')}) in the first 20 rows.`));
          return;
      }

      const result: T[] = [];

      for (let i = headerRowIndex + 1; i < lines.length; i++) {
        const rowLine = lines[i];
        const rowCells = rowLine.match(/(".*?"|[^",\s]+)(?=\s*,|\s*$)/g) || rowLine.split(','); 

        const maxIndex = Math.max(...Object.values(columnMap));
        if (rowCells.length <= maxIndex) continue;

        const obj: any = {};
        let isValidRow = true;

        requiredColumns.forEach((col) => {
           const idx = columnMap[col];
           let val = rowCells[idx];
           
           if (val === undefined) {
             isValidRow = false;
             return;
           }

           val = val.trim().replace(/^"|"$/g, '');

           if (col === 'zip') {
               const zipMatch = val.match(/\b\d{5}\b/);
               if (zipMatch) {
                   val = zipMatch[0];
               }
           }

           if (col !== 'zip') {
                const cleanNum = val.replace(/[$,]/g, '');
                if (!isNaN(Number(cleanNum)) && cleanNum !== '') {
                    obj[col] = Number(cleanNum);
                } else {
                    obj[col] = 0; 
                }
           } else {
               obj[col] = val;
           }
        });

        if (isValidRow && obj.zip) {
            result.push(obj as T);
        }
      }

      resolve(result);
    };
    
    reader.onerror = (err) => reject(err);
    reader.readAsText(file);
  });
};

export const processData = (
  rentData: RentRow[],
  incomeData: IncomeRow[],
  transitData: TransitRow[]
): MergedData[] => {
  const rentMap = new Map(rentData.map((r) => [String(r.zip), r.median_rent]));
  const incomeMap = new Map(incomeData.map((i) => [String(i.zip), i.median_income]));
  const transitMap = new Map(transitData.map((t) => [String(t.zip), t.bus_stops]));

  const allZips = new Set([
    ...rentData.map((r) => String(r.zip)),
    ...incomeData.map((i) => String(i.zip)),
    ...transitData.map((t) => String(t.zip)),
  ]);

  const merged: MergedData[] = [];

  allZips.forEach((zip) => {
    const rent = rentMap.get(zip);
    const income = incomeMap.get(zip);
    const bus = transitMap.get(zip) || 0; 

    if (rent !== undefined && income !== undefined && income > 0) {
      const monthlyIncome = income / 12;
      const burden = rent / monthlyIncome;

      merged.push({
        zip,
        median_rent: rent,
        median_income: income,
        bus_stops: bus,
        affordability_burden: burden,
      });
    }
  });

  return merged;
};

export const downloadCSV = (data: MergedData[]) => {
  if (data.length === 0) return;

  const headers = ['ZIP', 'Median Rent', 'Median Income', 'Bus Stops', 'Rent Burden Ratio'];
  const rows = data.map(row => [
    row.zip,
    row.median_rent,
    row.median_income,
    row.bus_stops,
    (row.affordability_burden * 100).toFixed(2) + '%'
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(e => e.join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', 'san_antonio_equity_data.csv');
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// --- DATA FETCHING SIMULATION ---

// Realistic San Antonio Data (Simulating an API response)
const SA_DATA_SEED = [
  { zip: "78201", rent: 1050, income: 45200, stops: 112 }, // Balcones Heights (Dense, Working Class)
  { zip: "78202", rent: 920,  income: 31500, stops: 145 }, // East Side (Low Income, High Transit)
  { zip: "78203", rent: 850,  income: 28900, stops: 98 },  // Denver Heights
  { zip: "78204", rent: 1350, income: 58000, stops: 85 },  // Southtown (Gentrifying)
  { zip: "78205", rent: 1600, income: 42000, stops: 320 }, // Downtown (High Rent, Hub)
  { zip: "78207", rent: 750,  income: 24000, stops: 160 }, // West Side (High Poverty, High Transit)
  { zip: "78209", rent: 1750, income: 98000, stops: 65 },  // Alamo Heights (Wealthy, Low Transit)
  { zip: "78210", rent: 1100, income: 39500, stops: 130 }, // Highland Park
  { zip: "78212", rent: 1450, income: 62000, stops: 150 }, // Monte Vista/Olmos Park
  { zip: "78215", rent: 1900, income: 75000, stops: 95 },  // Pearl District Area
  { zip: "78216", rent: 1200, income: 54000, stops: 70 },  // North Central (Airport)
  { zip: "78223", rent: 1080, income: 48000, stops: 55 },  // Southeast (Suburban-ish)
  { zip: "78228", rent: 1020, income: 46500, stops: 90 },  // West (Bandera Rd)
  { zip: "78229", rent: 1150, income: 51000, stops: 110 }, // Medical Center
  { zip: "78232", rent: 1550, income: 82000, stops: 25 },  // North (Hill Country Village)
  { zip: "78248", rent: 1650, income: 105000, stops: 15 }, // Deerfield (Wealthy, Car Dependent)
  { zip: "78258", rent: 1800, income: 120000, stops: 5 },  // Stone Oak (Very Wealthy, Transit Desert)
  { zip: "78251", rent: 1300, income: 72000, stops: 30 },  // Westover Hills
  { zip: "78260", rent: 1700, income: 115000, stops: 2 },  // Timberwood Park (Exurb)
  { zip: "78266", rent: 1620, income: 89000, stops: 8 },   // Garden Ridge
];

export const fetchSanAntonioData = async (): Promise<MergedData[]> => {
  // Simulate API network request
  return new Promise((resolve) => {
    setTimeout(() => {
      const merged: MergedData[] = SA_DATA_SEED.map(d => {
        const monthlyIncome = d.income / 12;
        const burden = d.rent / monthlyIncome;
        return {
            zip: d.zip,
            median_rent: d.rent,
            median_income: d.income,
            bus_stops: d.stops,
            affordability_burden: burden
        };
      });
      resolve(merged);
    }, 1500); // 1.5s delay to show "Fetching" state
  });
};

// --- AI INTEGRATION ---

export const getAISummaryForZip = async (data: MergedData): Promise<string> => {
  try {
    if (!process.env.API_KEY) {
      return "API Key not configured for AI summaries.";
    }
    
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Act as a Civic Data Analyst for San Antonio.
      Analyze the following data for ZIP Code ${data.zip}:
      - Median Rent: $${data.median_rent.toLocaleString()}
      - Median Household Income: $${data.median_income.toLocaleString()}
      - Number of Bus Stops: ${data.bus_stops}
      - Rent Affordability Burden: ${(data.affordability_burden * 100).toFixed(2)}% (Rent / Monthly Income)
      
      Provide a concise, professional 3-sentence summary. 
      1. Evaluate the housing affordability (30% is the threshold for burdened).
      2. Evaluate the public transit accessibility compared to a typical urban area.
      3. Conclude with the equity status of this neighborhood.
      
      Do not use markdown. Keep it plain text.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Analysis currently unavailable.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Unable to generate AI analysis at this time.";
  }
};
