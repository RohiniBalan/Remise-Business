// Pincode auto-fill for a chosen state + city.
//
// The India Post API (api.postalpincode.in/postoffice/<name>) returns every
// post office whose name contains the text, from all over India, in no useful
// order: "Coimbatore" returns "Cheyur (Coimbatore)" 641655 first, and
// "Aurangabad" returns a village in Andhra Pradesh. Taking the first result
// gave wrong pincodes, so results are limited to the chosen state and ranked:
// exact post-office name > district match, head office > sub office > branch.
// When nothing in the state matches, no pincode is filled (better empty than
// wrong). Keep this file the same in the web and both apps.
import { indianStates, getCanonicalCity, translateState } from './indiaLocation';

// Head-post-office pincodes for common cities, grouped by state so a city
// name that exists in several states (e.g. Aurangabad) is only used for the
// right one.
const PINCODES_BY_STATE: Record<string, Record<string, string>> = {
  'Tamil Nadu': {
    anaimalai: '642104', chennai: '600001', coimbatore: '641001', madurai: '625001',
    tiruchirappalli: '620001', trichy: '620001', salem: '636001', tirunelveli: '627001',
    tiruppur: '641601', erode: '638001', vellore: '632001', thanjavur: '613001',
    dindigul: '624001', kanchipuram: '631501', karur: '639001', cuddalore: '607001',
    nagercoil: '629001', hosur: '635109', pollachi: '642001', ooty: '643001',
    udhagamandalam: '643001', kanyakumari: '629702', kumbakonam: '612001', namakkal: '637001',
    pudukkottai: '622001', sivakasi: '626123', theni: '625531', thoothukudi: '628001',
    tuticorin: '628001', tiruvannamalai: '606601', viluppuram: '605602', virudhunagar: '626001',
    ramanathapuram: '623501', nagapattinam: '611001', dharmapuri: '636701', krishnagiri: '635001',
    ariyalur: '621704', perambalur: '621212', nilgiris: '643001', ranipet: '632401',
    tenkasi: '627811', tirupathur: '635601', chengalpattu: '603001', kallakurichi: '606202',
  },
  Karnataka: {
    bengaluru: '560001', bangalore: '560001', mysuru: '570001', mysore: '570001',
    mangaluru: '575001', mangalore: '575001', hubballi: '580020', hubli: '580020',
    belagavi: '590001', belgaum: '590001', kalaburagi: '585101', davanagere: '577001',
    ballari: '583101', shivamogga: '577201', tumakuru: '572101', udupi: '576101',
  },
  Kerala: {
    thiruvananthapuram: '695001', trivandrum: '695001', kochi: '682001', cochin: '682001',
    kozhikode: '673001', calicut: '673001', thrissur: '680001', kollam: '691001',
    kannur: '670001', alappuzha: '688001', alleppey: '688001', palakkad: '678001',
    kottayam: '686001', malappuram: '676505', pathanamthitta: '689645', kasaragod: '671121',
  },
  'Andhra Pradesh': {
    visakhapatnam: '530001', vijayawada: '520001', guntur: '522002', nellore: '524001',
    kurnool: '518001', rajahmundry: '533101', tirupati: '517501', kakinada: '533001',
  },
  Telangana: {
    hyderabad: '500001', secunderabad: '500003', warangal: '506002', nizamabad: '503001',
  },
  Maharashtra: {
    mumbai: '400001', pune: '411001', nagpur: '440001', nashik: '422001', thane: '400601',
    aurangabad: '431001',
  },
  Delhi: { delhi: '110001', newdelhi: '110001' },
  'Uttar Pradesh': {
    noida: '201301', lucknow: '226001', kanpur: '208001', varanasi: '221001', agra: '282001',
  },
  Haryana: { gurugram: '122001', gurgaon: '122001' },
  'West Bengal': { kolkata: '700001' },
  Gujarat: { ahmedabad: '380001', surat: '395001', vadodara: '390001' },
  Rajasthan: { jaipur: '302001', jodhpur: '342001' },
  Bihar: { patna: '800001' },
  'Madhya Pradesh': { bhopal: '462001', indore: '452001' },
  Chandigarh: { chandigarh: '160001' },
  Odisha: { bhubaneswar: '751001' },
  Assam: { guwahati: '781001' },
  Uttarakhand: { dehradun: '248001' },
  Jharkhand: { ranchi: '834001' },
  Chhattisgarh: { raipur: '492001' },
  Goa: { panaji: '403001' },
};

const squash = (s: string) =>
  String(s || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]/g, '');

// Older / alternative spellings the API or saved data may use
const STATE_ALIASES: Record<string, string> = {
  orissa: 'odisha',
  pondicherry: 'puducherry',
  nctofdelhi: 'delhi',
  newdelhi: 'delhi',
};

const canonState = (s: string) => {
  const k = squash(s);
  return STATE_ALIASES[k] || k;
};

const STATE_LABEL_LANGS = ['ta', 'te', 'kn', 'ml', 'hi'];

/**
 * Accepts a state name, ISO code ("TN") or a translated state label (some
 * forms save the label shown in the app language) and returns the English
 * state name, or '' when it cannot be recognised.
 */
const resolveStateName = (stateNameOrCode?: string) => {
  const raw = String(stateNameOrCode || '').trim();
  if (!raw) return '';
  const k = squash(raw);
  const match =
    (k && indianStates.find(s => squash(s.isoCode) === k || squash(s.name) === k)) ||
    indianStates.find(s => STATE_LABEL_LANGS.some(lang => translateState(s.name, lang as any) === raw));
  if (match) return match.name;
  return k ? raw : '';
};

const sameState = (a: string, b: string) => {
  const x = canonState(a);
  const y = canonState(b);
  if (!x || !y) return false;
  // e.g. "Dadra and Nagar Haveli" vs "Dadra and Nagar Haveli and Daman and Diu"
  return x === y || (x.length > 4 && y.length > 4 && (x.includes(y) || y.includes(x)));
};

// "Coimbatore H.O", "Cheyur (Coimbatore)" -> "coimbatore", "cheyur"
const officeName = (name: string) =>
  squash(String(name || '').replace(/\(.*?\)/g, '').replace(/\b(h\.?o|s\.?o|b\.?o|g\.?p\.?o)\.?$/i, ''));

const BRANCH_RANK: Record<string, number> = {
  'head post office': 0,
  'sub post office': 1,
  'branch post office': 2,
};

type PostOffice = { Name?: string; BranchType?: string; District?: string; State?: string; Pincode?: string };

function pickPostOffice(offices: PostOffice[], city: string, stateName: string): string | null {
  const target = squash(city);
  let best: { score: number; pin: string } | null = null;
  for (const po of offices) {
    const pin = String(po?.Pincode || '').trim();
    if (!/^\d{6}$/.test(pin)) continue;
    if (stateName && !sameState(po.State || '', stateName)) continue;
    const branch = BRANCH_RANK[String(po.BranchType || '').toLowerCase()] ?? 3;
    const nameMatch = officeName(po.Name || '') === target;
    const districtMatch = squash(po.District || '') === target;
    let score: number;
    if (nameMatch) score = branch; // 0-3
    else if (districtMatch) score = 10 + branch; // 10-13
    else continue; // a different place that merely contains the text
    if (!best || score < best.score) best = { score, pin };
  }
  return best ? best.pin : null;
}

const cache = new Map<string, string | null>();

/**
 * Pincode for a city in a state. `stateNameOrCode` may be a name or ISO code;
 * without it, the lookup falls back to the best match anywhere in India.
 */
export async function lookupPincodeForCity(
  cityName: string,
  stateNameOrCode?: string,
): Promise<string | null> {
  const rawCity = String(cityName || '').trim();
  if (!rawCity) return null;
  const city = getCanonicalCity(rawCity) || rawCity;
  const stateName = resolveStateName(stateNameOrCode);
  const cacheKey = `${squash(city)}|${canonState(stateName)}`;
  if (cache.has(cacheKey)) return cache.get(cacheKey) ?? null;

  // 1. Known head-office pincode, only for the matching state
  const key = squash(city);
  for (const [st, pins] of Object.entries(PINCODES_BY_STATE)) {
    if (pins[key] && (!stateName || sameState(st, stateName))) {
      cache.set(cacheKey, pins[key]);
      return pins[key];
    }
  }

  // 2. India Post API, limited to the chosen state
  try {
    const res = await fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(city)}`);
    const data = await res.json();
    const offices: PostOffice[] =
      data?.[0]?.Status === 'Success' && Array.isArray(data[0].PostOffice) ? data[0].PostOffice : [];
    const pin = pickPostOffice(offices, city, stateName);
    cache.set(cacheKey, pin);
    return pin;
  } catch {
    return null; // best-effort: leave the field as it is
  }
}
