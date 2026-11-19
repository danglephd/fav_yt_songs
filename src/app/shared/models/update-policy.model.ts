export type UpdateStatus = 'UP_TO_DATE' | 'UPDATE_AVAILABLE' | 'UPDATE_REQUIRED';

export interface UpdatePolicy {
  latestVersion: string;
  minSupportedVersion: string;
  message?: string;
}

export interface UpdateCheckResult {
  status: UpdateStatus;
  currentVersion: string;
  latestVersion: string;
  minSupportedVersion: string;
  message: string;
}
