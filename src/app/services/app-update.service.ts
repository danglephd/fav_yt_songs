import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom, Subject, Subscription, timer } from 'rxjs';
import { UpdateCheckResult, UpdatePolicy, UpdateStatus } from '../shared/models/update-policy.model';

const POLICY_URL = '/update-policy.json';
const CHECK_INTERVAL_MS = 5 * 60 * 1000;

interface PackageMetadata {
  version: string;
}

@Injectable({ providedIn: 'root' })
export class AppUpdateService {
  private readonly dismissedNormalUpdateVersions = new Set<string>();
  private checkInProgress = false;
  private latestResult: UpdateCheckResult | null = null;
  private timerSubscription: Subscription | null = null;

  readonly result$ = new Subject<UpdateCheckResult>();
  readonly error$ = new Subject<string>();

  constructor(private http: HttpClient) {}

  start(): void {
    void this.checkForUpdate();
    this.timerSubscription = timer(CHECK_INTERVAL_MS, CHECK_INTERVAL_MS).subscribe(() => {
      void this.checkForUpdate();
    });
    document.addEventListener('visibilitychange', this.handleVisibilityChange);
  }

  stop(): void {
    this.timerSubscription?.unsubscribe();
    this.timerSubscription = null;
    document.removeEventListener('visibilitychange', this.handleVisibilityChange);
  }

  dismissNormalUpdate(): void {
    if (this.latestResult?.status === 'UPDATE_AVAILABLE') {
      this.dismissedNormalUpdateVersions.add(this.latestResult.latestVersion);
    }
  }

  async checkForUpdate(): Promise<UpdateCheckResult | null> {
    if (this.checkInProgress) {
      return this.latestResult;
    }

    this.checkInProgress = true;

    try {
      const [packageMetadata, policy] = await Promise.all([
        this.loadPackageMetadata(),
        this.loadPolicy()
      ]);

      if (!this.isValidSemVer(packageMetadata.version) || !this.isValidPolicy(policy)) {
        this.error$.next('Không thể xác nhận chính sách cập nhật vì dữ liệu phiên bản không hợp lệ.');
        return null;
      }

      const result: UpdateCheckResult = {
        status: this.compareStatus(packageMetadata.version, policy),
        currentVersion: packageMetadata.version,
        latestVersion: policy.latestVersion,
        minSupportedVersion: policy.minSupportedVersion,
        message: typeof policy.message === 'string' && policy.message.trim()
          ? policy.message.trim()
          : 'Đã có phiên bản mới.'
      };

      this.latestResult = result;

      if (result.status === 'UPDATE_AVAILABLE'
        && this.dismissedNormalUpdateVersions.has(result.latestVersion)) {
        return result;
      }

      this.result$.next(result);
      return result;
    } catch (_error) {
      this.error$.next('Không thể tải chính sách cập nhật. Ứng dụng vẫn hoạt động bình thường.');
      return null;
    } finally {
      this.checkInProgress = false;
    }
  }

  reloadApplication(): void {
    window.location.reload();
  }

  private loadPackageMetadata(): Promise<PackageMetadata> {
    return firstValueFrom(this.http.get<PackageMetadata>('/app-version.json', {
      headers: { 'Cache-Control': 'no-cache' }
    }));
  }

  private loadPolicy(): Promise<UpdatePolicy> {
    return firstValueFrom(this.http.get<UpdatePolicy>(`${POLICY_URL}?_=${Date.now()}`, {
      headers: { 'Cache-Control': 'no-cache' }
    }));
  }

  private compareStatus(currentVersion: string, policy: UpdatePolicy): UpdateStatus {
    if (this.compareVersions(currentVersion, policy.minSupportedVersion) < 0) {
      return 'UPDATE_REQUIRED';
    }
    if (this.compareVersions(currentVersion, policy.latestVersion) < 0) {
      return 'UPDATE_AVAILABLE';
    }
    return 'UP_TO_DATE';
  }

  private isValidPolicy(policy: UpdatePolicy): boolean {
    return !!policy
      && this.isValidSemVer(policy.latestVersion)
      && this.isValidSemVer(policy.minSupportedVersion)
      && this.compareVersions(policy.minSupportedVersion, policy.latestVersion) <= 0;
  }

  private isValidSemVer(version: unknown): version is string {
    return typeof version === 'string'
      && /^\d+\.\d+\.\d+(?:-[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?(?:\+[0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*)?$/.test(version);
  }

  private parseSemVer(version: string): { major: number; minor: number; patch: number; prerelease: string[] } {
    const withoutBuild = version.split('+')[0];
    const parts = withoutBuild.split('-');
    const core = parts[0].split('.').map(part => Number(part));
    return {
      major: core[0] || 0,
      minor: core[1] || 0,
      patch: core[2] || 0,
      prerelease: parts.length > 1 ? parts.slice(1).join('-').split('.') : []
    };
  }

  private compareVersions(left: string, right: string): number {
    const a = this.parseSemVer(left);
    const b = this.parseSemVer(right);

    for (const key of ['major', 'minor', 'patch'] as const) {
      if (a[key] !== b[key]) {
        return a[key] - b[key];
      }
    }

    if (a.prerelease.length === 0 && b.prerelease.length === 0) return 0;
    if (a.prerelease.length === 0) return 1;
    if (b.prerelease.length === 0) return -1;

    const length = Math.max(a.prerelease.length, b.prerelease.length);
    for (let index = 0; index < length; index++) {
      const aPart = a.prerelease[index];
      const bPart = b.prerelease[index];
      if (aPart === undefined) return -1;
      if (bPart === undefined) return 1;
      if (aPart === bPart) continue;

      const aNumeric = /^\d+$/.test(aPart);
      const bNumeric = /^\d+$/.test(bPart);
      if (aNumeric && bNumeric) return Number(aPart) - Number(bPart);
      if (aNumeric) return -1;
      if (bNumeric) return 1;
      return aPart < bPart ? -1 : 1;
    }

    return 0;
  }

  private readonly handleVisibilityChange = (): void => {
    if (document.visibilityState === 'visible') {
      void this.checkForUpdate();
    }
  };
}
