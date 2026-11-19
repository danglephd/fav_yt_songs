import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { AppUpdateService } from './services/app-update.service';
import { UpdateCheckResult } from './shared/models/update-policy.model';

@Component({
  selector: 'app-root',
  template: `
    <router-outlet></router-outlet>

    <div class="app-update-banner" *ngIf="normalUpdate">
      <div>
        <strong>Đã có phiên bản mới</strong>
        <div>{{ normalUpdate.currentVersion }} → {{ normalUpdate.latestVersion }}</div>
        <div *ngIf="normalUpdate.message">{{ normalUpdate.message }}</div>
      </div>
      <div class="app-update-actions">
        <button mat-button type="button" (click)="dismissNormalUpdate()">Để sau</button>
        <button mat-raised-button color="primary" type="button" (click)="updateNow()">Cập nhật</button>
      </div>
    </div>

    <div class="app-update-required" *ngIf="requiredUpdate">
      <div class="app-update-required-card" role="dialog" aria-modal="true" aria-labelledby="required-update-title">
        <h2 id="required-update-title">Cần cập nhật ứng dụng</h2>
        <p>Phiên bản hiện tại {{ requiredUpdate.currentVersion }} không còn được hỗ trợ.</p>
        <p>Bắt buộc cập nhật lên phiên bản {{ requiredUpdate.latestVersion }} để tiếp tục sử dụng.</p>
        <p *ngIf="requiredUpdate.message">{{ requiredUpdate.message }}</p>
        <p class="app-update-error" *ngIf="updateError">{{ updateError }}</p>
        <button mat-raised-button color="primary" type="button" (click)="updateNow()">
          Cập nhật và tải lại
        </button>
      </div>
    </div>
  `,
  styles: [`
    .app-update-banner {
      position: fixed; right: 16px; bottom: 16px; z-index: 1100;
      max-width: 420px; display: flex; gap: 16px; align-items: center;
      padding: 12px 16px; border-radius: 8px; background: #fff;
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.24);
    }
    .app-update-actions { display: flex; gap: 4px; flex-shrink: 0; }
    .app-update-required {
      position: fixed; inset: 0; z-index: 1200; display: flex;
      align-items: center; justify-content: center; padding: 24px;
      background: rgba(32, 32, 32, 0.92);
    }
    .app-update-required-card {
      width: min(440px, 100%); box-sizing: border-box; border-radius: 8px;
      background: #fff; padding: 24px; text-align: center;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.35);
    }
    .app-update-error { color: #b00020; }
  `]
})
export class AppComponent implements OnInit, OnDestroy {
  normalUpdate: UpdateCheckResult | null = null;
  requiredUpdate: UpdateCheckResult | null = null;
  updateError: string | null = null;
  private subscriptions = new Subscription();

  constructor(private appUpdateService: AppUpdateService) {}

  ngOnInit(): void {
    this.subscriptions.add(this.appUpdateService.result$.subscribe(result => {
      this.normalUpdate = result.status === 'UPDATE_AVAILABLE' ? result : null;
      this.requiredUpdate = result.status === 'UPDATE_REQUIRED' ? result : null;
      this.updateError = null;
      if (result.status === 'UP_TO_DATE') {
        this.normalUpdate = null;
        this.requiredUpdate = null;
      }
    }));

    this.subscriptions.add(this.appUpdateService.error$.subscribe(message => {
      this.updateError = message;
    }));

    this.appUpdateService.start();
  }

  ngOnDestroy(): void {
    this.appUpdateService.stop();
    this.subscriptions.unsubscribe();
  }

  dismissNormalUpdate(): void {
    this.appUpdateService.dismissNormalUpdate();
    this.normalUpdate = null;
  }

  updateNow(): void {
    this.appUpdateService.reloadApplication();
  }
}
