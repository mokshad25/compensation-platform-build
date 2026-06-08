export interface CompanyMeta {
  slug: string;
  name: string;
  logoUrl: string | null;
  category: string;        // "BIG TECH / FAANG", "Startup", etc.
  verified: boolean;
  reportCount: number;
  medianTotalComp: number;
  currency: string;
  levelRange: string;      // "L3 - L10"
  quartileRank: string;    // "TOP 10%"
  topLocation: string;
  yoyDelta: number;        // decimal, e.g. 0.042 = +4.2%
}

export interface CompanyProfile extends CompanyMeta {
  levels: import('./compensation').LevelBand[];
  sentiment: number | null;  // 0–5 rating
}
