// list-detail.component.ts

import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { List } from '../../models/list.model';
import { Card } from '../../models/card.model';
import { TrelloRepository } from '../../core/trello.repository';

@Component({
  selector: 'app-list-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatTableModule,
    MatChipsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
  ],
  styles: [`
    .list-detail-container {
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

    .breadcrumb {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 16px;
      font-size: 14px;
      color: #6c757d;
    }

    .breadcrumb a {
      color: #0d6efd;
      text-decoration: none;
      transition: color 0.15s ease;
    }

    .breadcrumb a:hover {
      color: #0a58ca;
      text-decoration: underline;
    }

    .breadcrumb mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .page-title {
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0 0 8px 0;
      letter-spacing: -0.5px;
    }

    .page-subtitle {
      font-size: 14px;
      color: #6c757d;
      margin: 0;
      font-weight: 400;
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .page-subtitle mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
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

    /* Table Section */
    .table-section {
      background: white;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      overflow: hidden;
    }

    .table-header {
      padding: 20px 24px;
      border-bottom: 1px solid #e9ecef;
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .table-header h3 {
      font-size: 16px;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0;
    }

    .results-count {
      font-size: 13px;
      color: #6c757d;
      background-color: #f8f9fa;
      padding: 6px 12px;
      border-radius: 12px;
      font-weight: 500;
    }

    /* Table */
    .cards-table {
      width: 100%;
      background: white;
    }

    .cards-table th {
      background-color: #f8f9fa;
      color: #495057;
      font-weight: 600;
      padding: 16px;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 2px solid #e9ecef;
    }

    .cards-table td {
      padding: 20px 16px;
      font-size: 14px;
      border-bottom: 1px solid #f1f3f5;
      color: #495057;
    }

    .cards-table tbody tr {
      transition: background-color 0.15s ease;
    }

    .cards-table tbody tr:hover {
      background-color: #f8f9fa;
    }

    /* Table Cell Content */
    .cell-card-name {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .cell-card-name a {
      color: #0d6efd;
      text-decoration: none;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: color 0.15s ease;
    }

    .cell-card-name a:hover {
      color: #0a58ca;
      text-decoration: underline;
    }

    .cell-card-name mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .cell-date {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #6c757d;
      font-size: 13px;
    }

    .cell-date mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #adb5bd;
    }

    .cell-labels {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }

    .label-chip {
      display: inline-flex;
      align-items: center;
      padding: 4px 10px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
      color: white;
      min-width: 60px;
      justify-content: center;
    }

    .label-chip.empty {
      background-color: #dee2e6;
      color: #6c757d;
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

    /* Loading State */
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 100px 20px;
      gap: 20px;
    }

    .loading-text {
      font-size: 14px;
      color: #6c757d;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .list-detail-container {
        padding: 16px;
      }

      .stats-section {
        grid-template-columns: 1fr;
      }

      .page-title {
        font-size: 24px;
      }
    }
  `],
  template: `
    <div class="list-detail-container">
      <ng-container *ngIf="loading; else contentTpl">
        <div class="loading-container">
          <mat-spinner diameter="48"></mat-spinner>
          <p class="loading-text">Cargando lista...</p>
        </div>
      </ng-container>

      <ng-template #contentTpl>
        @if (list(); as list) {
          <!-- Header -->
          <div class="page-header">
            <div class="breadcrumb">
              <a routerLink="/listas">Listas</a>
              <mat-icon>chevron_right</mat-icon>
              <span>{{ list.name }}</span>
            </div>
            <h1 class="page-title">{{ list.name }}</h1>
            <p class="page-subtitle">
              <mat-icon>schedule</mat-icon>
              Creada el {{ list.dateCreated | date:'dd/MM/yyyy HH:mm' }}
            </p>
          </div>

          <!-- Stats Cards -->
          <div class="stats-section">
            <div class="stat-card">
              <div class="stat-header">
                <span class="stat-label">Total de Tarjetas</span>
                <div class="stat-icon" style="background-color: #e7f3ff; color: #0d6efd;">
                  📋
                </div>
              </div>
              <div class="stat-value">{{ cards().length }}</div>
              <div class="stat-change">En esta lista</div>
            </div>

            <div class="stat-card">
              <div class="stat-header">
                <span class="stat-label">Etiquetas Únicas</span>
                <div class="stat-icon" style="background-color: #f3e8ff; color: #7c3aed;">
                  🏷️
                </div>
              </div>
              <div class="stat-value">{{ uniqueLabelsCount() }}</div>
              <div class="stat-change">Categorías diferentes</div>
            </div>

            <div class="stat-card">
              <div class="stat-header">
                <span class="stat-label">Actividad Reciente</span>
                <div class="stat-icon" style="background-color: #f0fdf4; color: #16a34a;">
                  ⚡
                </div>
              </div>
              <div class="stat-value">{{ recentActivityCount() }}</div>
              <div class="stat-change">Últimas 24 horas</div>
            </div>
          </div>

          <!-- Table -->
          <div class="table-section">
            <div class="table-header">
              <h3>Tarjetas de la lista</h3>
              <span class="results-count">
                {{ cards().length }} tarjeta{{ cards().length !== 1 ? 's' : '' }}
              </span>
            </div>

            @if (cards().length > 0) {
              <div style="overflow-x: auto;">
                <table mat-table [dataSource]="cards()" class="cards-table">

                  <!-- Nombre de la Tarjeta -->
                  <ng-container matColumnDef="name">
                    <th mat-header-cell *matHeaderCellDef>Tarjeta</th>
                    <td mat-cell *matCellDef="let card">
                      <div class="cell-card-name">
                        <a [routerLink]="['/tarjetas', card.id]">
                          <mat-icon>description</mat-icon>
                          {{ card.name }}
                        </a>
                      </div>
                    </td>
                  </ng-container>

                  <!-- Etiquetas -->
                  <ng-container matColumnDef="labels">
                    <th mat-header-cell *matHeaderCellDef>Etiquetas</th>
                    <td mat-cell *matCellDef="let card">
                      <div class="cell-labels">
                        @if (card.labels && card.labels.length > 0) {
                          @for (label of card.labels; track label.id) {
                            <span 
                              class="label-chip" 
                              [style.backgroundColor]="label.color"
                              [matTooltip]="label.name || 'Etiqueta sin nombre'"
                            >
                              {{ label.name || 'Sin nombre' }}
                            </span>
                          }
                        } @else {
                          <span class="label-chip empty">Sin etiquetas</span>
                        }
                      </div>
                    </td>
                  </ng-container>

                  <!-- Fecha de Creación -->
                  <ng-container matColumnDef="dateCreated">
                    <th mat-header-cell *matHeaderCellDef>Creada</th>
                    <td mat-cell *matCellDef="let card">
                      <div class="cell-date">
                        <mat-icon>add_circle_outline</mat-icon>
                        {{ card.dateCreated | date:'dd/MM/yyyy HH:mm' }}
                      </div>
                    </td>
                  </ng-container>

                  <!-- Última Actividad -->
                  <ng-container matColumnDef="dateLastActivity">
                    <th mat-header-cell *matHeaderCellDef>Última actividad</th>
                    <td mat-cell *matCellDef="let card">
                      <div class="cell-date">
                        <mat-icon>history</mat-icon>
                        {{ card.dateLastActivity | date:'dd/MM/yyyy HH:mm' }}
                      </div>
                    </td>
                  </ng-container>

                  <tr mat-header-row *matHeaderRowDef="columns"></tr>
                  <tr mat-row *matRowDef="let row; columns: columns"></tr>
                </table>
              </div>
            } @else {
              <div class="empty-state">
                <div class="empty-state-icon">
                  <mat-icon>inbox</mat-icon>
                </div>
                <h3>No hay tarjetas</h3>
                <p>Esta lista no contiene ninguna tarjeta todavía</p>
              </div>
            }
          </div>
        }
      </ng-template>
    </div>
  `,
})
export class ListDetailComponent implements OnInit {
  listId!: string;
  columns = ['name', 'labels', 'dateCreated', 'dateLastActivity'];
  loading = signal(true);

  private listSignal = signal<List | null>(null);
  private cardsSignal = signal<Card[]>([]);
  private boardLabelsSignal = signal<any[]>([]);

  list = computed(() => this.listSignal());
  cards = computed(() => this.cardsSignal());

  // Computed para contar etiquetas únicas
  uniqueLabelsCount = computed(() => {
    const allLabels = this.cards()
      .flatMap(card => card.labels || [])
      .filter(label => label && label.id);
    const uniqueIds = new Set(allLabels.map(l => l.id));
    return uniqueIds.size;
  });

  // Computed para contar actividad reciente (últimas 24 horas)
// Reemplaza el computed de recentActivityCount con este:

// Computed para contar actividad reciente (últimas 24 horas)
recentActivityCount = computed(() => {
  const now = new Date();
  const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  return this.cards().filter(card => {
    if (!card.dateLastActivity) return false;
    return new Date(card.dateLastActivity) > yesterday;
  }).length;
});

  constructor(private route: ActivatedRoute, private repo: TrelloRepository) {}

  ngOnInit() {
    this.listId = this.route.snapshot.paramMap.get('id')!;
    this.loading.set(true);

    this.repo.getList(this.listId).subscribe(list => {
      list.dateCreated = this.getCreationDateFromTrelloId(list.id);
      this.listSignal.set(list);

      this.repo.getBoardLabels(list.idBoard).subscribe(labels => {
        this.boardLabelsSignal.set(labels);

        this.repo.getCardsInList(this.listId).subscribe(cards => {
          const enriched = cards.map(card => ({
            ...card,
            dateCreated: this.getCreationDateFromTrelloId(card.id),
            labels: (card.idLabels || []).map(id => labels.find(l => l.id === id)).filter((l): l is any => !!l)
          }));
          this.cardsSignal.set(enriched);
          this.loading.set(false);
        });
      });
    });
  }

  getCreationDateFromTrelloId(id: string): Date {
    const timestampHex = id.substring(0, 8);
    return new Date(parseInt(timestampHex, 16) * 1000);
  }
}