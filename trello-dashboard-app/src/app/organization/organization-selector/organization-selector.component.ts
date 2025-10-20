import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Router, RouterModule } from '@angular/router';
import { environment } from '../../../enviroments/enviroment';
import { TrelloService } from '../../core/trello.service';

@Component({
  selector: 'app-organization-selector',
  standalone: true,
  imports: [
    CommonModule,
    MatSelectModule,
    MatFormFieldModule,
    MatIconModule,
    MatButtonModule,
    FormsModule,
    RouterModule,
  ],
  template: `
    <div class="org-selector-container">
      <div class="selector-wrapper">
        <!-- Icon -->
        <div class="selector-icon">
          <mat-icon>business</mat-icon>
        </div>

        <!-- Select Field -->
        <mat-form-field appearance="outline" class="org-select">
          <mat-label>Seleccionar Organización</mat-label>
          <mat-icon matPrefix class="prefix-icon">corporate_fare</mat-icon>
          <mat-select 
            [(ngModel)]="selectedOrg" 
            (ngModelChange)="onChange($event)"
            placeholder="Elige una organización..."
          >
            <mat-option *ngFor="let org of trello.organizations()" [value]="org.id">
              {{ org.displayName }}
            </mat-option>
          </mat-select>
        </mat-form-field>

        <!-- Info Badge -->
        <div class="info-badge" *ngIf="selectedOrg">
          <mat-icon>info</mat-icon>
          <span>{{ trello.organizations().length }} organización{{ trello.organizations().length !== 1 ? 'es' : '' }} disponible{{ trello.organizations().length !== 1 ? 's' : '' }}</span>
        </div>
      </div>

      <!-- Selected Organization Card -->
      <div class="selected-org-card" *ngIf="selectedOrg && getSelectedOrg()">
        <div class="card-header">
          <mat-icon>verified</mat-icon>
          <span class="card-label">Organización Activa</span>
        </div>
        <div class="card-content">
          <div class="org-avatar-large">
            {{ getInitials(getSelectedOrg()!.displayName) }}
          </div>
          <div class="org-details">
            <div class="org-name-large">{{ getSelectedOrg()!.displayName }}</div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .org-selector-container {
      max-width: 600px;
      margin: 0 auto;
      padding: 32px 24px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    }

    /* Selector Wrapper */
    .selector-wrapper {
      background: white;
      border: 1px solid #e9ecef;
      border-radius: 12px;
      padding: 24px;
      margin-bottom: 24px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
    }

    /* Icon */
    .selector-icon {
      width: 56px;
      height: 56px;
      background: linear-gradient(135deg, #e7f3ff 0%, #cfe2ff 100%);
      border: 2px solid #b6d7f5;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
    }

    .selector-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #0d6efd;
    }

    /* Select Field */
    .org-select {
      width: 100%;
      margin-bottom: 16px;
    }

    ::ng-deep .org-select .mat-mdc-text-field-wrapper {
      background-color: #f8f9fa;
      border-radius: 8px;
    }

    ::ng-deep .org-select .mat-mdc-form-field-focus-overlay {
      background-color: transparent;
    }

    .prefix-icon {
      color: #6c757d;
      margin-right: 8px;
    }

    /* Info Badge */
    .info-badge {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 16px;
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      font-size: 13px;
      color: #495057;
      font-weight: 500;
    }

    .info-badge mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #0d6efd;
    }

    /* Selected Organization Card */
    .selected-org-card {
      background: linear-gradient(135deg, #e7f3ff 0%, #f0f7ff 100%);
      border: 2px solid #b6d7f5;
      border-radius: 12px;
      padding: 24px;
      box-shadow: 0 4px 12px rgba(13, 110, 253, 0.1);
    }

    .card-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
    }

    .card-header mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #0d6efd;
    }

    .card-label {
      font-size: 12px;
      font-weight: 700;
      color: #0a58ca;
      text-transform: uppercase;
      letter-spacing: 0.8px;
    }

    .card-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .org-avatar-large {
      width: 72px;
      height: 72px;
      background: linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%);
      color: white;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 24px;
      flex-shrink: 0;
      border: 3px solid rgba(255, 255, 255, 0.5);
      box-shadow: 0 4px 12px rgba(13, 110, 253, 0.2);
    }

    .org-details {
      flex: 1;
      min-width: 0;
    }

    .org-name-large {
      font-size: 22px;
      font-weight: 700;
      color: #1a1a1a;
      line-height: 1.2;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .org-selector-container {
        padding: 20px 16px;
      }

      .selector-wrapper {
        padding: 20px;
      }

      .card-content {
        flex-direction: column;
        align-items: flex-start;
      }

      .org-avatar-large {
        width: 60px;
        height: 60px;
        font-size: 20px;
      }

      .org-name-large {
        font-size: 18px;
      }
    }
  `]
})
export class OrganizationSelectorComponent implements OnInit {
  selectedOrg: string | null = null;

  constructor(public trello: TrelloService, private router: Router) { }

  ngOnInit(): void {
    this.trello.loadOrganizations().subscribe(() => {
      const current = this.trello.selectedOrganizationId();
      const defaultOrg = this.trello.organizations().find(o =>
        o.id === environment.trello.defaultOrganizationId
      );

      if (!current && defaultOrg) {
        this.selectedOrg = defaultOrg.id;
        this.trello.selectOrganization(defaultOrg.id);
        this.router.navigate(['/organizaciones', defaultOrg.id, 'miembros']);
      } else {
        this.selectedOrg = current;
      }
    });
  }

  onChange(orgId: string) {
    this.trello.selectOrganization(orgId);
    this.router.navigate(['/organizaciones', orgId, 'miembros']);
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  getSelectedOrg() {
    return this.trello.organizations().find(o => o.id === this.selectedOrg);
  }
}