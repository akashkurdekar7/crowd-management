export interface AnalyticsRequest {
  siteId: string;
  fromUtc: number;
  toUtc: number;
}

export interface FootfallResponse extends AnalyticsRequest {
  footfall: number;
}

export interface DwellResponse extends AnalyticsRequest {
  avgDwellMinutes: number;
  dwellRecords: number;
}

export interface OccupancyBucket {
  utc: number;
  local: string;
  avg: number;
}

export interface OccupancyResponse extends AnalyticsRequest {
  timezone: string;
  buckets: OccupancyBucket[];
}

export interface DemographicsBucket {
  utc: number;
  local: string;
  male: number;
  female: number;
}

export interface DemographicsResponse extends AnalyticsRequest {
  timezone: string;
  buckets: DemographicsBucket[];
}

export interface EntryExitRequest extends AnalyticsRequest {
  pageSize: number;
  pageNumber: number;
}

export interface EntryExitRecord {
  personId: string;
  personName: string;
  gender: string;
  zoneId: string;
  zoneName: string;
  severity: string;
  entryUtc: number;
  entryLocal: string;
  exitUtc: number | null;
  exitLocal: string | null;
  dwellMinutes: number | null;
}

export interface EntryExitResponse {
  siteId: string;
  totalRecords: number;
  totalPages: number;
  pageNumber: number;
  pageSize: number;
  records: EntryExitRecord[];
}
