import { Component, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TrelloService } from '../../core/trello.service';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-checklist-view',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatProgressBarModule,
    MatChipsModule,
    MatTooltipModule,
  ],
  template: `
    <div class="checklist-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <div class="header-icon">
            ✅
          </div>
          <div>
            <h1 class="page-title">Checklists de Definición</h1>
            <p class="page-subtitle">
              Seguimiento de progreso en tarjetas con etiqueta "definición"
            </p>
          </div>
        </div>
      </div>

      <!-- Stats Section -->
      <div class="stats-section">
        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Total Checklists</span>
            <div class="stat-icon" style="background-color: #e7f3ff; color: #0d6efd;">
              📋
            </div>
          </div>
          <div class="stat-value">{{ checklistCards().length }}</div>
          <div class="stat-change">En seguimiento</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Completadas</span>
            <div class="stat-icon" style="background-color: #f0fdf4; color: #16a34a;">
              ✓
            </div>
          </div>
          <div class="stat-value">{{ completedCount() }}</div>
          <div class="stat-change">{{ completionRate() }}% del total</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">En Progreso</span>
            <div class="stat-icon" style="background-color: #fff7ed; color: #ea580c;">
              ⏳
            </div>
          </div>
          <div class="stat-value">{{ inProgressCount() }}</div>
          <div class="stat-change">Pendientes de completar</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Progreso Global</span>
            <div class="stat-icon" style="background-color: #f3e8ff; color: #7c3aed;">
              📊
            </div>
          </div>
          <div class="stat-value">{{ overallProgress() }}%</div>
          <div class="stat-change">Promedio general</div>
        </div>
      </div>

      <!-- Checklists List -->
      <div class="checklists-section">
        <ng-container *ngIf="checklistCards().length > 0; else noChecklists">
          <div *ngFor="let item of checklistCards(); trackBy: trackByChecklistId" class="checklist-card">
            <!-- Card Header -->
            <div class="card-header">
              <div class="card-header-left">
                <div class="checklist-icon" [class.completed]="item.progress === 100">
                  <mat-icon>{{ item.progress === 100 ? 'check_circle' : 'checklist' }}</mat-icon>
                </div>
                <div class="card-info">
                  <h3 class="card-title">{{ item.checklist.name }}</h3>
                  <div class="card-meta">
                    <span class="meta-item">
                      <mat-icon>list</mat-icon>
                      <a [routerLink]="['/listas', item.card.idList]">
                        {{ item.card.listName }}
                      </a>
                    </span>
                    <span class="meta-item">
                      <mat-icon>schedule</mat-icon>
                      {{ item.card.dateLastActivity | date:'dd/MM/yyyy HH:mm' }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Status Badge -->
              <div class="status-badge" [ngClass]="{
                'status-completed': item.progress === 100,
                'status-high': item.progress >= 70 && item.progress < 100,
                'status-medium': item.progress >= 40 && item.progress < 70,
                'status-low': item.progress < 40
              }">
                <mat-icon>{{ getStatusIcon(item.progress) }}</mat-icon>
                <span>{{ getStatusText(item.progress) }}</span>
              </div>
            </div>

            <!-- Progress Section -->
            <div class="progress-section">
              <div class="progress-header">
                <span class="progress-label">Progreso</span>
                <span class="progress-stats">
                  <strong>{{ item.completed }}</strong> de <strong>{{ item.total }}</strong> completadas
                </span>
              </div>

              <!-- Progress Bar -->
              <div class="progress-bar-container">
                <div class="progress-bar-wrapper">
                  <div 
                    class="progress-bar-fill" 
                    [style.width.%]="item.progress"
                    [ngClass]="{
                      'progress-completed': item.progress === 100,
                      'progress-high': item.progress >= 70 && item.progress < 100,
                      'progress-medium': item.progress >= 40 && item.progress < 70,
                      'progress-low': item.progress < 40
                    }"
                  ></div>
                  <span class="progress-percentage">{{ item.progress }}%</span>
                </div>
              </div>

              <!-- Additional Info -->
              <div class="progress-footer" *ngIf="item.progress < 100">
                <mat-icon class="info-icon">info</mat-icon>
                <span class="remaining-text">
                  Quedan <strong>{{ item.total - item.completed }}</strong> 
                  tarea{{ (item.total - item.completed) !== 1 ? 's' : '' }} por completar 
                  ({{ 100 - item.progress }}%)
                </span>
              </div>
            </div>
          </div>
        </ng-container>

        <ng-template #noChecklists>
          <div class="empty-state">
            <div class="empty-state-icon">
              <mat-icon>checklist</mat-icon>
            </div>
            <h3>No hay checklists</h3>
            <p>No se encontraron checklists en tarjetas con la etiqueta "definición"</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .checklist-container {
      max-width: 1600px;
      margin: 0 auto;
      padding: 32px;
      background-color: #f8f9fa;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    }

    /* Header */
    .page-header {
      margin-bottom: 32px;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .header-icon {
      width: 56px;
      height: 56px;
      background: linear-gradient(135deg, #e7f3ff 0%, #cfe2ff 100%);
      border: 2px solid #b6d7f5;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
      flex-shrink: 0;
    }

    .page-title {
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0 0 4px 0;
      letter-spacing: -0.5px;
    }

    .page-subtitle {
      font-size: 14px;
      color: #6c757d;
      margin: 0;
      font-weight: 400;
    }

    /* Stats Section */
    .stats-section {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 24px;
      margin-bottom: 32px;
    }

    .stat-card {
      background: white;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 24px;
      transition: all 0.2s ease;
    }

    .stat-card:hover {
      box-shadow: 0 4px 12px rgba(13, 110, 253, 0.1);
      transform: translateY(-2px);
    }

    .stat-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 16px;
    }

    .stat-label {
      font-size: 13px;
      font-weight: 500;
      color: #6c757d;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-icon {
      width: 40px;
      height: 40px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 20px;
    }

    .stat-value {
      font-size: 36px;
      font-weight: 700;
      color: #1a1a1a;
      line-height: 1;
    }

    .stat-change {
      font-size: 12px;
      color: #6c757d;
      margin-top: 8px;
    }

    /* Checklists Section */
    .checklists-section {
      background: white;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      overflow: hidden;
    }

    .checklist-card {
      padding: 24px;
      border-bottom: 1px solid #e9ecef;
      transition: background-color 0.2s ease;
    }

    .checklist-card:last-child {
      border-bottom: none;
    }

    .checklist-card:hover {
      background-color: #f8f9fa;
    }

    /* Card Header */
    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
      gap: 16px;
    }

    .card-header-left {
      display: flex;
      align-items: center;
      gap: 16px;
      flex: 1;
      min-width: 0;
    }

    .checklist-icon {
      width: 48px;
      height: 48px;
      background: #f8f9fa;
      border: 2px solid #e9ecef;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      transition: all 0.2s ease;
    }

    .checklist-icon mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
      color: #6c757d;
    }

    .checklist-icon.completed {
      background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
      border-color: #86efac;
    }

    .checklist-icon.completed mat-icon {
      color: #16a34a;
    }

    .card-info {
      flex: 1;
      min-width: 0;
    }

    .card-title {
      font-size: 18px;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0 0 8px 0;
      line-height: 1.3;
    }

    .card-meta {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #6c757d;
    }

    .meta-item mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #adb5bd;
    }

    .meta-item a {
      color: #0d6efd;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.15s ease;
    }

    .meta-item a:hover {
      color: #0a58ca;
      text-decoration: underline;
    }

    /* Status Badge */
    .status-badge {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 13px;
      font-weight: 600;
      white-space: nowrap;
    }

    .status-badge mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .status-completed {
      background: #f0fdf4;
      color: #16a34a;
      border: 1px solid #86efac;
    }

    .status-high {
      background: #e7f3ff;
      color: #0d6efd;
      border: 1px solid #b6d7f5;
    }

    .status-medium {
      background: #fff7ed;
      color: #ea580c;
      border: 1px solid #fdba74;
    }

    .status-low {
      background: #fef2f2;
      color: #dc2626;
      border: 1px solid #fca5a5;
    }

    /* Progress Section */
    .progress-section {
      background: #f8f9fa;
      border-radius: 8px;
      padding: 16px;
    }

    .progress-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }

    .progress-label {
      font-size: 12px;
      font-weight: 600;
      color: #6c757d;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .progress-stats {
      font-size: 13px;
      color: #495057;
    }

    .progress-stats strong {
      color: #1a1a1a;
      font-weight: 700;
    }

    /* Progress Bar */
    .progress-bar-container {
      margin-bottom: 12px;
    }

    .progress-bar-wrapper {
      position: relative;
      height: 32px;
      background: white;
      border: 2px solid #e9ecef;
      border-radius: 16px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      transition: width 0.5s ease;
      position: relative;
    }

    .progress-completed {
      background: linear-gradient(90deg, #16a34a 0%, #22c55e 100%);
    }

    .progress-high {
      background: linear-gradient(90deg, #0d6efd 0%, #3b82f6 100%);
    }

    .progress-medium {
      background: linear-gradient(90deg, #ea580c 0%, #f97316 100%);
    }

    .progress-low {
      background: linear-gradient(90deg, #dc2626 0%, #ef4444 100%);
    }

    .progress-percentage {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      font-size: 14px;
      font-weight: 700;
      color: #1a1a1a;
      pointer-events: none;
      z-index: 1;
    }

    /* Progress Footer */
    .progress-footer {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      background: white;
      border-radius: 6px;
      font-size: 13px;
      color: #495057;
    }

    .info-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      color: #0d6efd;
    }

    .remaining-text strong {
      color: #1a1a1a;
      font-weight: 600;
    }

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 80px 20px;
    }

    .empty-state-icon {
      width: 64px;
      height: 64px;
      margin: 0 auto 20px;
      background-color: #f8f9fa;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .empty-state-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #adb5bd;
    }

    .empty-state h3 {
      font-size: 18px;
      font-weight: 600;
      color: #495057;
      margin: 0 0 8px 0;
    }

    .empty-state p {
      font-size: 14px;
      color: #6c757d;
      margin: 0;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .checklist-container {
        padding: 16px;
      }

      .stats-section {
        grid-template-columns: 1fr;
      }

      .page-title {
        font-size: 24px;
      }

      .card-header {
        flex-direction: column;
        align-items: flex-start;
      }

      .status-badge {
        align-self: flex-end;
      }

      .card-meta {
        flex-direction: column;
        gap: 8px;
      }
    }
  `]
})
export class ChecklistViewComponent {
  constructor(private trello: TrelloService) {}

  checklistCards = computed(() => {
    const cards = this.trello.cards();
    const checklists = this.trello.checklists();

    const definicionCards = cards.filter(card =>
      card.labels?.some(label => label.name?.toLowerCase() === 'definición')
    );

    return checklists
      .map(check => {
        const card = definicionCards.find(c => c.id === check.idCard);
        if (!card) return null;

        const total = check.checkItems.length;
        const completed = check.checkItems.filter(i => i.state === 'complete').length;
        const progress = total === 0 ? 0 : Math.round((completed / total) * 100);

        return {
          checklist: check,
          card,
          total,
          completed,
          progress,
        };
      })
      .filter((item): item is NonNullable<typeof item> => !!item)
      .sort((a, b) => a.progress - b.progress); // Ordenar por progreso
  });

  completedCount = computed(() => 
    this.checklistCards().filter(item => item.progress === 100).length
  );

  inProgressCount = computed(() => 
    this.checklistCards().filter(item => item.progress < 100).length
  );

  overallProgress = computed(() => {
    const items = this.checklistCards();
    if (items.length === 0) return 0;
    const totalProgress = items.reduce((sum, item) => sum + item.progress, 0);
    return Math.round(totalProgress / items.length);
  });

  completionRate = computed(() => {
    const total = this.checklistCards().length;
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  });

  getStatusText(progress: number): string {
    if (progress === 100) return 'Completada';
    if (progress >= 70) return 'Casi lista';
    if (progress >= 40) return 'En progreso';
    return 'Iniciando';
  }

  getStatusIcon(progress: number): string {
    if (progress === 100) return 'check_circle';
    if (progress >= 70) return 'trending_up';
    if (progress >= 40) return 'schedule';
    return 'hourglass_empty';
  }

  trackByChecklistId(index: number, item: any): string {
    return item.checklist.id;
  }
}