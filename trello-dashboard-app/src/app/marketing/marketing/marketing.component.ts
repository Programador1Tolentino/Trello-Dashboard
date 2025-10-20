import { CommonModule } from '@angular/common';
import { Component, computed } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatButtonModule } from '@angular/material/button';
import { RouterModule } from '@angular/router';
import { TrelloService } from '../../core/trello.service';

@Component({
  standalone: true,
  selector: 'app-marketing',
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatChipsModule,
    MatProgressBarModule,
    MatButtonModule,
  ],
  template: `
    <div class="marketing-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <div class="header-icon">
            📢
          </div>
          <div>
            <h1 class="page-title">Marketing Dashboard</h1>
            <p class="page-subtitle">
              Gestión de campañas, contenido y estrategia de marketing
            </p>
          </div>
        </div>
      </div>

      <!-- Debug Info (temporal) -->
      <div class="debug-info">
        <h4>🔍 Debug Info:</h4>
        <p>Total de tarjetas: {{ trelloService.cards().length }}</p>
        <p>Tarjetas de marketing encontradas: {{ marketingCampaigns().length }}</p>
        <details>
          <summary style="cursor: pointer; color: #0d6efd;">Ver todas las etiquetas disponibles</summary>
          <ul>
            <li *ngFor="let label of allLabels()">
              {{ label }} ({{ getLabelCount(label) }} tarjetas)
            </li>
          </ul>
        </details>
      </div>

      <!-- Stats Section -->
      <div class="stats-section">
        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Campañas Activas</span>
            <div class="stat-icon" style="background-color: #e7f3ff; color: #0d6efd;">
              🎯
            </div>
          </div>
          <div class="stat-value">{{ marketingStats().activeCampaigns }}</div>
          <div class="stat-change">En progreso</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Contenido Pendiente</span>
            <div class="stat-icon" style="background-color: #fff7ed; color: #ea580c;">
              📝
            </div>
          </div>
          <div class="stat-value">{{ marketingStats().pendingContent }}</div>
          <div class="stat-change">Por publicar</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Tareas Completadas</span>
            <div class="stat-icon" style="background-color: #f0fdf4; color: #16a34a;">
              ✓
            </div>
          </div>
          <div class="stat-value">{{ marketingStats().completedTasks }}</div>
          <div class="stat-change">Este mes</div>
        </div>

        <div class="stat-card">
          <div class="stat-header">
            <span class="stat-label">Progreso General</span>
            <div class="stat-icon" style="background-color: #f3e8ff; color: #7c3aed;">
              📊
            </div>
          </div>
          <div class="stat-value">{{ marketingStats().overallProgress }}%</div>
          <div class="stat-change">Avance total</div>
        </div>
      </div>

      <!-- Campaigns Section -->
      <div class="campaigns-section">
        <h3 class="section-title">
          <mat-icon>campaign</mat-icon>
          Campañas en Curso
        </h3>

        <div class="campaigns-grid" *ngIf="marketingCampaigns().length > 0">
          <div *ngFor="let campaign of marketingCampaigns()" class="campaign-card">
            <div class="campaign-header">
              <h4 class="campaign-name">{{ campaign.name }}</h4>
              <span class="campaign-status" [ngClass]="getStatusClass(campaign.status)">
                {{ campaign.status }}
              </span>
            </div>

            <div class="campaign-meta">
              <span class="meta-item">
                <mat-icon>person</mat-icon>
                {{ campaign.assignee || 'Sin asignar' }}
              </span>
              <span class="meta-item">
                <mat-icon>event</mat-icon>
                {{ campaign.dueDate || 'Sin fecha' }}
              </span>
            </div>

            <div class="campaign-labels" *ngIf="campaign.labels.length > 0">
              <span *ngFor="let label of campaign.labels" class="label-chip" [style.background-color]="label.color">
                {{ label.name }}
              </span>
            </div>

            <div class="campaign-progress">
              <div class="progress-label">
                <span>Progreso</span>
                <span>{{ campaign.progress }}%</span>
              </div>
              <div class="progress-bar-wrapper">
                <div 
                  class="progress-bar-fill" 
                  [style.width.%]="campaign.progress"
                ></div>
              </div>
            </div>

            <div class="campaign-actions">
              <a 
                *ngIf="campaign.cardId" 
                [routerLink]="['/tarjetas', campaign.cardId]"
                class="action-link"
              >
                <mat-icon>open_in_new</mat-icon>
                Ver detalles
              </a>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <div class="empty-state" *ngIf="marketingCampaigns().length === 0">
          <div class="empty-state-icon">
            <mat-icon>campaign</mat-icon>
          </div>
          <h3>No hay campañas de marketing</h3>
          <p>Las tarjetas con etiquetas relacionadas a marketing aparecerán aquí</p>
          <p style="font-size: 12px; color: #adb5bd; margin-top: 16px;">
            Etiquetas buscadas: Marketing, Campaña, Campaign, Social Media, Contenido, Email
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .marketing-container {
      max-width: 1600px;
      margin: 0 auto;
      padding: 32px;
      background-color: #f8f9fa;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Debug Info */
    .debug-info {
      background: #fff3cd;
      border: 1px solid #ffc107;
      border-radius: 8px;
      padding: 16px;
      margin-bottom: 24px;
    }

    .debug-info h4 {
      margin: 0 0 12px 0;
      color: #856404;
    }

    .debug-info p {
      margin: 4px 0;
      color: #856404;
      font-size: 14px;
    }

    .debug-info ul {
      margin: 12px 0 0 0;
      padding-left: 20px;
      color: #856404;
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
      background: linear-gradient(135deg, #fff7ed 0%, #fed7aa 100%);
      border: 2px solid #fdba74;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 28px;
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

    /* Campaigns Section */
    .campaigns-section {
      background: white;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 28px;
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 18px;
      font-weight: 600;
      color: #212529;
      margin: 0 0 24px 0;
    }

    .section-title mat-icon {
      color: #ea580c;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .campaigns-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 20px;
    }

    .campaign-card {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 10px;
      padding: 20px;
      transition: all 0.2s ease;
    }

    .campaign-card:hover {
      background: white;
      border-color: #ea580c;
      box-shadow: 0 2px 8px rgba(234, 88, 12, 0.15);
    }

    .campaign-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 16px;
      gap: 12px;
    }

    .campaign-name {
      font-size: 16px;
      font-weight: 600;
      color: #212529;
      margin: 0;
      flex: 1;
    }

    .campaign-status {
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 600;
      white-space: nowrap;
    }

    .status-active {
      background: #e7f3ff;
      color: #0d6efd;
    }

    .status-planning {
      background: #fff7ed;
      color: #ea580c;
    }

    .status-completed {
      background: #f0fdf4;
      color: #16a34a;
    }

    .campaign-meta {
      display: flex;
      gap: 16px;
      margin-bottom: 12px;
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
    }

    .campaign-labels {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      margin-bottom: 16px;
    }

    .label-chip {
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 600;
      color: white;
    }

    .campaign-progress {
      margin-bottom: 16px;
    }

    .progress-label {
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: #6c757d;
      margin-bottom: 8px;
      font-weight: 600;
    }

    .progress-bar-wrapper {
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #ea580c 0%, #f97316 100%);
      border-radius: 4px;
      transition: width 0.5s ease;
    }

    .campaign-actions {
      padding-top: 12px;
      border-top: 1px solid #e9ecef;
    }

    .action-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #ea580c;
      text-decoration: none;
      font-size: 13px;
      font-weight: 500;
      transition: color 0.15s ease;
    }

    .action-link:hover {
      color: #c2410c;
    }

    .action-link mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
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
      .marketing-container {
        padding: 16px;
      }

      .stats-section {
        grid-template-columns: 1fr;
      }

      .campaigns-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class MarketingComponent {
  constructor(public trelloService: TrelloService) {}

  // Computed para obtener todas las etiquetas únicas (debug)
  allLabels = computed(() => {
    const cards = this.trelloService.cards();
    const labels = new Set<string>();
    
    cards.forEach((card: any) => {
      card.labels?.forEach((label: any) => {
        if (label.name) {
          labels.add(label.name);
        }
      });
    });
    
    return Array.from(labels).sort();
  });

  // Contar tarjetas por etiqueta (debug)
  getLabelCount(labelName: string): number {
    return this.trelloService.cards().filter((card: any) =>
      card.labels?.some((label: any) => label.name === labelName)
    ).length;
  }

  // Computed para obtener tarjetas de marketing (filtros ampliados)
  marketingCampaigns = computed(() => {
    const cards = this.trelloService.cards();
    
    // Palabras clave ampliadas para buscar
    const marketingKeywords = [
      'marketing',
      'campaña',
      'campaign',
      'social',
      'contenido',
      'content',
      'email',
      'publicidad',
      'advertising',
      'promo',
      'promoción'
    ];
    
    // Filtrar tarjetas con cualquiera de estas etiquetas
    const marketingCards = cards.filter((card: any) =>
      card.labels?.some((label: any) => 
        marketingKeywords.some((keyword: string) =>
          label.name?.toLowerCase().includes(keyword)
        )
      )
    );

    return marketingCards.map((card: any) => ({
      cardId: card.id,
      name: card.name,
      status: this.getCardStatus(card),
      assignee: card.members?.[0]?.fullName || null,
      dueDate: card.due ? new Date(card.due).toLocaleDateString() : null,
      progress: this.calculateProgress(card),
      labels: card.labels || [],
    }));
  });

  // Computed para estadísticas
  marketingStats = computed(() => {
    const campaigns = this.marketingCampaigns();
    
    return {
      activeCampaigns: campaigns.filter((c: any) => c.status === 'Activa').length,
      pendingContent: campaigns.filter((c: any) => c.progress < 100).length,
      completedTasks: campaigns.filter((c: any) => c.progress === 100).length,
      overallProgress: campaigns.length > 0
        ? Math.round(campaigns.reduce((sum: number, c: any) => sum + c.progress, 0) / campaigns.length)
        : 0,
    };
  });

  getCardStatus(card: any): string {
    if (card.dueComplete) return 'Completada';
    if (card.due && new Date(card.due) < new Date()) return 'Atrasada';
    return 'Activa';
  }

  calculateProgress(card: any): number {
    // Calcular basado en checklists si existen
    const checklists = this.trelloService.checklists().filter((c: any) => c.idCard === card.id);
    
    if (checklists.length > 0) {
      const totalItems = checklists.reduce((sum: number, cl: any) => sum + cl.checkItems.length, 0);
      const completedItems = checklists.reduce(
        (sum: number, cl: any) => sum + cl.checkItems.filter((i: any) => i.state === 'complete').length,
        0
      );
      return totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;
    }

    return card.dueComplete ? 100 : 50; // Default
  }

  getStatusClass(status: string): string {
    if (status === 'Completada') return 'status-completed';
    if (status === 'Atrasada') return 'status-planning';
    return 'status-active';
  }
}