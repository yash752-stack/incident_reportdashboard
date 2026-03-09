const SHEET_ID = '1Jrw9Slc0N8SrP5C1lUgeV_t6kcXY6HmFbeodXiuY3yk';
const BASE_URL = `https://docs.google.com/spreadsheets/d/${SHEET_ID}/gviz/tq?`;
const GVIZ_RESPONSE_REGEX = /google\.visualization\.Query\.setResponse\(([\s\S]*?)\);?$/;

const parseGvizResponse = (responseText) => {
  const match = responseText.trim().match(GVIZ_RESPONSE_REGEX);

  if (!match || !match[1]) {
    throw new Error('Unexpected Google Sheets response format');
  }

  return JSON.parse(match[1]);
};

const getCellValue = (cell, columnType) => {
  if (!cell || cell.v === null || cell.v === undefined) return '';

  // Google Sheets date cells expose display-safe values under `f`
  if (columnType === 'date' && cell.f) {
    return cell.f;
  }

  return cell.v;
};

const mapTableToObjects = (table) => {
  const rows = table?.rows || [];
  const cols = table?.cols || [];

  if (rows.length === 0) return [];

  const colLabels = cols.map((col) => String(col?.label || '').trim());
  const hasColumnLabels = colLabels.some(Boolean);

  // Some sheets provide headers in `table.cols`, others as the first row
  const headers = hasColumnLabels
    ? colLabels.map((label, index) => label || `column_${index + 1}`)
    : (rows[0]?.c || []).map((cell, index) =>
        cell?.v ? String(cell.v).trim() : `column_${index + 1}`
      );

  const dataRows = hasColumnLabels ? rows : rows.slice(1);

  // Convert rows into objects keyed by headers
  return dataRows.map((row) => {
    const obj = {};
    headers.forEach((header, index) => {
      const cell = row.c?.[index];
      obj[header] = getCellValue(cell, cols[index]?.type);
    });
    return obj;
  });
};

const fetchWithJsonp = (url, callbackName) =>
  new Promise((resolve, reject) => {
    const script = document.createElement('script');

    const cleanup = () => {
      delete window[callbackName];
      script.remove();
    };

    const timeoutId = setTimeout(() => {
      cleanup();
      reject(new Error('JSONP request timed out'));
    }, 10000);

    window[callbackName] = (payload) => {
      clearTimeout(timeoutId);
      cleanup();
      resolve(payload);
    };

    script.onerror = () => {
      clearTimeout(timeoutId);
      cleanup();
      reject(new Error('JSONP request failed'));
    };

    script.src = url;
    const mountPoint = document.body || document.head || document.documentElement;
    mountPoint.appendChild(script);
  });

const fetchSheetViaJsonp = async (url, sheetName) => {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error(`Unable to use JSONP for ${sheetName} in this environment`);
  }

  const callbackName = `__sheetCallback_${sheetName.replace(/\W/g, '_')}_${Date.now()}`;
  const tqx = encodeURIComponent(`out:json;responseHandler:${callbackName}`);
  const jsonpUrl = `${url}&tqx=${tqx}`;
  return fetchWithJsonp(jsonpUrl, callbackName);
};

// Fetch data from a specific sheet tab
export const fetchSheetData = async (sheetName) => {
  try {
    const query = encodeURIComponent('SELECT *');
    const url = `${BASE_URL}sheet=${encodeURIComponent(sheetName)}&tq=${query}`;

    let parsed;

    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${sheetName} (${response.status})`);
      }

      const text = await response.text();
      parsed = parseGvizResponse(text);
    } catch (fetchError) {
      parsed = await fetchSheetViaJsonp(url, sheetName);
      console.warn(
        `Falling back to JSONP for ${sheetName} after fetch error:`,
        fetchError
      );
    }

    return mapTableToObjects(parsed?.table);
  } catch (error) {
    console.error(`Error fetching ${sheetName}:`, error);
    return [];
  }
};

// Get all data
export const getAllData = async () => {
  const [users, incidents, config] = await Promise.all([
    fetchSheetData('Users'),
    fetchSheetData('Incidents'),
    fetchSheetData('Config')
  ]);
  
  return { users, incidents, config };
};

// Validate login
export const validateLogin = async (username, password) => {
  const users = await fetchSheetData('Users');
  
  const user = users.find(
    u => u.Username?.trim() === username.trim() && 
         u.Password?.trim() === password.trim()
  );
  
  if (user) {
    return {
      success: true,
      username: user.Username?.trim(),
      role: user.Role?.trim(),
      region: user.Region?.trim()
    };
  }
  
  return { success: false, message: 'Invalid credentials' };
};

// Filter incidents by user role
export const filterIncidentsByRole = (incidents, userData) => {
  if (!incidents || incidents.length === 0) return [];

  const role = userData?.role?.trim().toLowerCase();
  const region = userData?.region?.trim().toLowerCase();

  if (role === 'admin') {
    return incidents;
  }

  if (!region) return [];

  return incidents.filter(
    (inc) => inc.Region?.trim().toLowerCase() === region
  );
};
