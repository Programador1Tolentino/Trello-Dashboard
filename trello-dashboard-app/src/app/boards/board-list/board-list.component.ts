// src/app/boards/board-list/board-list.component.ts

import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, computed, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { RouterModule } from '@angular/router';
import { CardViewComponent } from '../../cards/card-view/card-view.component';
import { TrelloService } from '../../core/trello.service';
import { ListViewComponent } from '../../lists/list-view/list-view.component';
import { ChecklistViewComponent } from '../../checklists/checklist-view/checklist-view.component';
import { ReassignListsComponent } from '../../organization/reassign-lists/reassign-lists.component';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatOptionModule } from '@angular/material/core';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-board-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatButtonToggleModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatIconModule,
    MatButtonModule,
    MatCardModule,
    MatOptionModule,
    MatTooltipModule,
    CardViewComponent,
    ListViewComponent,
    ChecklistViewComponent,
    ReassignListsComponent,
  ],
  template: `
    <div class="page-container">
      <!-- Header -->
      <div class="page-header">
        <div class="header-content">
          <div class="title-section">
            <h1 class="page-title">Panel de Control</h1>
            <p class="page-subtitle">Gestión de tableros, listas y tareas</p>
          </div>

          <!-- View Selector -->
          <div class="view-selector">
            <button 
              mat-button 
              [class.active]="filterViewType() === 'listas'"
              (click)="filterViewType.set('listas')"
            >
              <mat-icon>view_list</mat-icon>
              Listas
            </button>
            <button 
              mat-button 
              [class.active]="filterViewType() === 'tarjetas'"
              (click)="filterViewType.set('tarjetas')"
            >
              <mat-icon>style</mat-icon>
              Tarjetas
            </button>
            <button 
              mat-button 
              [class.active]="filterViewType() === 'checklists'"
              (click)="filterViewType.set('checklists')"
            >
              <mat-icon>checklist</mat-icon>
              Checklists
            </button>
            <button 
              mat-button 
              [class.active]="filterViewType() === 'reasignar'"
              (click)="filterViewType.set('reasignar')"
            >
              <mat-icon>swap_horiz</mat-icon>
              Reasignar
            </button>
          </div>
        </div>
      </div>

      <!-- Statistics Section -->
      <div class="statistics-section" *ngIf="!trello.isLoading() && selectedBoardId()">
        <h3 class="section-title">
          <mat-icon>analytics</mat-icon>
          Estadísticas del Tablero
        </h3>

        <div class="stats-grid">
          <!-- Total Cards -->
          <div class="stat-card primary">
            <div class="stat-icon">
              <mat-icon>style</mat-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats().totalCards }}</div>
              <div class="stat-label">Total Tarjetas</div>
            </div>
          </div>

          <!-- Total Lists -->
          <div class="stat-card success">
            <div class="stat-icon">
              <mat-icon>view_list</mat-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats().totalLists }}</div>
              <div class="stat-label">Listas Activas</div>
            </div>
          </div>

          <!-- Assigned Cards -->
          <div class="stat-card info">
            <div class="stat-icon">
              <mat-icon>assignment_ind</mat-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats().assignedCards }}</div>
              <div class="stat-label">Tarjetas Asignadas</div>
              <div class="stat-progress">
                <div 
                  class="progress-bar" 
                  [style.width.%]="stats().assignedPercentage"
                ></div>
              </div>
              <div class="stat-percentage">{{ stats().assignedPercentage }}%</div>
            </div>
          </div>

          <!-- Unassigned Cards -->
          <div class="stat-card warning">
            <div class="stat-icon">
              <mat-icon>assignment_late</mat-icon>
            </div>
            <div class="stat-content">
              <div class="stat-value">{{ stats().unassignedCards }}</div>
              <div class="stat-label">Sin Asignar</div>
            </div>
          </div>
        </div>

        <!-- Charts Section -->
        <div class="charts-section">
          <!-- Pie Chart -->
          <mat-card class="chart-card">
            <div class="chart-header">
              <mat-icon>pie_chart</mat-icon>
              <h4>Distribución de Tarjetas</h4>
            </div>
            <div class="chart-container">
              <canvas #pieChart></canvas>
            </div>
            <div class="chart-legend">
              <div class="legend-item assigned">
                <span class="legend-color"></span>
                <span class="legend-text">Asignadas ({{ stats().assignedCards }})</span>
              </div>
              <div class="legend-item unassigned">
                <span class="legend-color"></span>
                <span class="legend-text">Sin asignar ({{ stats().unassignedCards }})</span>
              </div>
            </div>
          </mat-card>

          <!-- Bar Chart -->
          <mat-card class="chart-card bar-chart-card">
            <div class="chart-header">
              <mat-icon>bar_chart</mat-icon>
              <h4>Carga de Trabajo por Miembro</h4>
            </div>
            <div class="chart-container">
              <canvas #barChart></canvas>
            </div>
          </mat-card>
        </div>

        <!-- Team Section with Visual Bars -->
        <div class="team-section" *ngIf="stats().memberStats.length > 0">
          <h4 class="subsection-title">
            <mat-icon>groups</mat-icon>
            Detalle de Carga por Miembro
          </h4>

          <div class="team-grid">
            <div 
              *ngFor="let member of stats().memberStats" 
              class="team-member-card"
              [matTooltip]="member.fullName + ': ' + member.cardCount + ' tarjetas'"
            >
              <div class="member-header">
                <div class="member-avatar">{{ member.initials }}</div>
                <div class="member-info">
                  <div class="member-name">{{ member.fullName }}</div>
                  <div class="member-count">{{ member.cardCount }} tarjetas ({{ member.percentage }}%)</div>
                </div>
              </div>
              <div class="member-progress">
                <div 
                  class="member-bar" 
                  [style.width.%]="member.percentage"
                  [style.background-color]="getProgressColor(member.percentage)"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="quick-actions">
          <h4 class="subsection-title">
            <mat-icon>flash_on</mat-icon>
            Acciones Rápidas
          </h4>
          <div class="actions-grid">
            <button 
              mat-stroked-button 
              class="action-btn"
              (click)="filterMember.set('none'); filterViewType.set('tarjetas')"
            >
              <mat-icon>assignment_late</mat-icon>
              Ver sin asignar ({{ stats().unassignedCards }})
            </button>
            <button 
              mat-stroked-button 
              class="action-btn"
              (click)="filterViewType.set('reasignar')"
            >
              <mat-icon>swap_horiz</mat-icon>
              Reasignar listas
            </button>
            <button 
              mat-stroked-button 
              class="action-btn"
              (click)="clearAllFilters()"
            >
              <mat-icon>clear_all</mat-icon>
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      <!-- Filters Card -->
      <mat-card class="filters-card">
        <div class="filters-header">
          <mat-icon class="header-icon">filter_alt</mat-icon>
          <span class="header-text">Filtros</span>
        </div>

        <div class="filters-content">
          <mat-form-field appearance="outline">
            <mat-label>Tablero</mat-label>
            <mat-icon matPrefix>dashboard</mat-icon>
            <mat-select
              [ngModel]="selectedBoardId()"
              (ngModelChange)="onBoardChange($event)"
            >
              <mat-option *ngFor="let board of trello.boards()" [value]="board.id">
                {{ board.name }}
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Responsable</mat-label>
            <mat-icon matPrefix>person</mat-icon>
            <mat-select
              [ngModel]="filterMember()"
              (ngModelChange)="filterMember.set($event)"
            >
              <mat-option [value]="''">
                Todos ({{ getTotalItemCount() }})
              </mat-option>
              <mat-option [value]="'none'">
                Sin asignar ({{ getUnassignedItemCount() }})
              </mat-option>
              <mat-option
                *ngFor="let member of trello.members()"
                [value]="member.id"
              >
                <div style="display: flex; flex-direction: column; gap: 2px;">
                  <div style="display: flex; align-items: center; gap: 8px;">
                    <strong>{{ member.initials }}</strong>
                    <span style="color: #6c757d; font-size: 13px;">
                      ({{ getMemberItemCount(member.id) }})
                    </span>
                  </div>
                  <small style="color: #6c757d; font-size: 12px;">
                    {{ member.fullName }}
                  </small>
                </div>
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Buscar</mat-label>
            <mat-icon matPrefix>search</mat-icon>
            <input
              matInput
              [ngModel]="filterSearch()"
              (ngModelChange)="filterSearch.set($event)"
              placeholder="Buscar por nombre..."
            />
            <button
              *ngIf="filterSearch()"
              matSuffix
              mat-icon-button
              (click)="filterSearch.set('')"
            >
              <mat-icon>close</mat-icon>
            </button>
          </mat-form-field>
        </div>
      </mat-card>

      <!-- Content Area -->
      <div class="content-area">
        @if (trello.isLoading()) {
          <div class="loading-container">
            <mat-spinner diameter="48"></mat-spinner>
            <p class="loading-text">Cargando información...</p>
          </div>
        } @else if (!selectedBoardId()) {
          <div class="empty-state">
            <div class="empty-icon">
              <mat-icon>dashboard</mat-icon>
            </div>
            <h3>Selecciona un tablero</h3>
            <p>Elige un tablero del filtro superior para ver el contenido y estadísticas</p>
          </div>
        } @else {
          <div class="content-wrapper">
            @if (filterViewType() === 'listas') {
              <app-list-view [search]="filterSearch()" [memberId]="filterMember()" />
            } @else if (filterViewType() === 'tarjetas') {
              <app-card-view [search]="filterSearch()" [memberId]="filterMember()" />
            } @else if (filterViewType() === 'checklists') {
              <app-checklist-view />
            } @else if (filterViewType() === 'reasignar') {
              <app-reassign-lists />
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 32px 24px;
      background-color: #f8f9fa;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Header */
    .page-header {
      margin-bottom: 32px;
    }

    .header-content {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      flex-wrap: wrap;
    }

    .title-section {
      flex: 1;
      min-width: 280px;
    }

    .page-title {
      font-size: 32px;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0 0 8px 0;
      letter-spacing: -0.5px;
    }

    .page-subtitle {
      font-size: 15px;
      color: #6c757d;
      margin: 0;
      font-weight: 400;
    }

    /* View Selector */
    .view-selector {
      display: flex;
      gap: 8px;
      background: white;
      padding: 6px;
      border-radius: 10px;
      border: 1px solid #dee2e6;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    .view-selector button {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 18px;
      border-radius: 6px;
      font-size: 14px;
      font-weight: 500;
      color: #495057;
      transition: all 0.2s ease;
      border: none;
      background: transparent;
    }

    .view-selector button mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .view-selector button:hover {
      background-color: #f8f9fa;
      color: #212529;
    }

    .view-selector button.active {
      background-color: #0d6efd;
      color: white;
    }

    /* Statistics Section */
    .statistics-section {
      background: white;
      border-radius: 12px;
      padding: 28px;
      margin-bottom: 32px;
      border: 1px solid #dee2e6;
      box-shadow: 0 2px 8px rgba(0,0,0,0.08);
    }

    .section-title {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 20px;
      font-weight: 700;
      color: #212529;
      margin: 0 0 24px 0;
    }

    .section-title mat-icon {
      color: #0d6efd;
      font-size: 26px;
      width: 26px;
      height: 26px;
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      margin-bottom: 32px;
    }

    .stat-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 12px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      transition: transform 0.2s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
    }

    .stat-card.primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .stat-card.success {
      background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
    }

    .stat-card.info {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
    }

    .stat-card.warning {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
    }

    .stat-icon {
      width: 56px;
      height: 56px;
      background: rgba(255,255,255,0.2);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .stat-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: white;
    }

    .stat-content {
      flex: 1;
      color: white;
    }

    .stat-value {
      font-size: 32px;
      font-weight: 700;
      line-height: 1;
      margin-bottom: 6px;
    }

    .stat-label {
      font-size: 14px;
      opacity: 0.95;
      font-weight: 500;
    }

    .stat-progress {
      height: 6px;
      background: rgba(255,255,255,0.3);
      border-radius: 3px;
      margin-top: 10px;
      overflow: hidden;
    }

    .progress-bar {
      height: 100%;
      background: white;
      border-radius: 3px;
      transition: width 0.3s ease;
    }

    .stat-percentage {
      font-size: 12px;
      margin-top: 4px;
      opacity: 0.9;
    }

    /* Charts Section */
    .charts-section {
      display: grid;
      grid-template-columns: 1fr 1.5fr;
      gap: 24px;
      margin-bottom: 32px;
    }

    .chart-card {
      padding: 24px;
      border-radius: 12px;
      background: white;
      border: 1px solid #e9ecef;
    }

    .bar-chart-card {
      grid-column: span 1;
    }

    .chart-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
      padding-bottom: 12px;
      border-bottom: 2px solid #f8f9fa;
    }

    .chart-header mat-icon {
      color: #0d6efd;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .chart-header h4 {
      font-size: 16px;
      font-weight: 600;
      color: #212529;
      margin: 0;
    }

    .chart-container {
      position: relative;
      height: 280px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .chart-legend {
      display: flex;
      gap: 20px;
      justify-content: center;
      margin-top: 16px;
      padding-top: 16px;
      border-top: 1px solid #f1f3f5;
    }

    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      color: #495057;
    }

    .legend-color {
      width: 16px;
      height: 16px;
      border-radius: 4px;
    }

    .legend-item.assigned .legend-color {
      background: #0d6efd;
    }

    .legend-item.unassigned .legend-color {
      background: #ffc107;
    }

    /* Team Section */
    .team-section {
      margin-top: 32px;
      padding-top: 32px;
      border-top: 2px solid #f1f3f5;
    }

    .subsection-title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 16px;
      font-weight: 600;
      color: #495057;
      margin: 0 0 16px 0;
    }

    .subsection-title mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #6c757d;
    }

    .team-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
    }

    .team-member-card {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 10px;
      padding: 16px;
      transition: all 0.2s ease;
    }

    .team-member-card:hover {
      background: white;
      border-color: #0d6efd;
      box-shadow: 0 2px 8px rgba(13,110,253,0.15);
    }

    .member-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 12px;
    }

    .member-avatar {
      width: 40px;
      height: 40px;
      background: #0d6efd;
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 14px;
      flex-shrink: 0;
    }

    .member-info {
      flex: 1;
      min-width: 0;
    }

    .member-name {
      font-size: 14px;
      font-weight: 600;
      color: #212529;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .member-count {
      font-size: 12px;
      color: #6c757d;
    }

    .member-progress {
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
    }

    .member-bar {
      height: 100%;
      border-radius: 4px;
      transition: width 0.4s ease;
    }

    /* Quick Actions */
    .quick-actions {
      margin-top: 32px;
      padding-top: 32px;
      border-top: 2px solid #f1f3f5;
    }

    .actions-grid {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 500;
    }

    .action-btn mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* Filters Card */
    .filters-card {
      margin-bottom: 32px;
      padding: 24px;
      border-radius: 12px;
      background: white;
      border: 1px solid #dee2e6;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    .filters-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 2px solid #f1f3f5;
    }

    .header-icon {
      color: #0d6efd;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .header-text {
      font-size: 16px;
      font-weight: 600;
      color: #212529;
    }

    .filters-content {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
    }

    .search-field {
      grid-column: span 1;
    }

    /* Content Area */
    .content-area {
      min-height: 400px;
    }

    .content-wrapper {
      background: white;
      border-radius: 12px;
      padding: 24px;
      border: 1px solid #dee2e6;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    /* Loading State */
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 80px 20px;
      gap: 20px;
    }

    .loading-text {
      font-size: 14px;
      color: #6c757d;
      margin: 0;
    }

    /* Empty State */
    .empty-state {
      text-align: center;
      padding: 80px 20px;
    }

    .empty-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 24px;
      background-color: #f8f9fa;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #e9ecef;
    }

    .empty-icon mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #adb5bd;
    }

    .empty-state h3 {
      font-size: 20px;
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
    @media (max-width: 1024px) {
      .charts-section {
        grid-template-columns: 1fr;
      }

      .bar-chart-card {
        grid-column: span 1;
      }
    }

    @media (max-width: 768px) {
      .page-container {
        padding: 20px 16px;
      }

      .header-content {
        flex-direction: column;
      }

      .view-selector {
        width: 100%;
        flex-wrap: wrap;
      }

      .view-selector button {
        flex: 1;
        min-width: 120px;
      }

      .filters-content {
        grid-template-columns: 1fr;
      }

      .page-title {
        font-size: 26px;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .team-grid {
        grid-template-columns: 1fr;
      }
    }

    /* Material Overrides */
    ::ng-deep .filters-content .mat-mdc-form-field {
      width: 100%;
    }

    ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: #f8f9fa;
    }

    ::ng-deep .mat-mdc-form-field-focus-overlay {
      background-color: transparent;
    }
  `]
})
export class BoardListComponent implements OnInit, AfterViewInit {
  @ViewChild('pieChart') pieChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('barChart') barChartRef!: ElementRef<HTMLCanvasElement>;

  selectedBoardId = signal<string | null>(null);
  filterSearch = signal('');
  filterMember = signal('');
  filterViewType = signal<'listas' | 'tarjetas' | 'checklists' | 'reasignar'>('listas');

  private pieChartInstance: Chart | null = null;
  private barChartInstance: Chart | null = null;

  constructor(public trello: TrelloService) {}

  // Computed statistics
  stats = computed(() => {
    const cards = this.trello.cards();
    const lists = this.trello.lists();
    const members = this.trello.members();

    const totalCards = cards.length;
    const totalLists = lists.length;
    const assignedCards = cards.filter(c => c.members && c.members.length > 0).length;
    const unassignedCards = totalCards - assignedCards;
    const assignedPercentage = totalCards > 0 ? Math.round((assignedCards / totalCards) * 100) : 0;

    // Member statistics
    const memberStats = members.map(member => {
      const cardCount = cards.filter(c => 
        c.members?.some(m => m.id === member.id)
      ).length;
      
      const percentage = totalCards > 0 ? (cardCount / totalCards) * 100 : 0;

      return {
        id: member.id,
        fullName: member.fullName,
        initials: member.initials,
        cardCount,
        percentage: Math.round(percentage)
      };
    }).filter(m => m.cardCount > 0)
      .sort((a, b) => b.cardCount - a.cardCount);

    return {
      totalCards,
      totalLists,
      assignedCards,
      unassignedCards,
      assignedPercentage,
      memberStats
    };
  });

  ngOnInit() {
    this.trello.loadBoards();
  }

  ngAfterViewInit() {
    // Wait for data to load
    setTimeout(() => {
      this.createCharts();
    }, 500);
  }

  onBoardChange(boardId: string) {
    this.selectedBoardId.set(boardId);
    this.trello.selectBoard(boardId);
    
    // Update charts after data loads
    setTimeout(() => {
      this.updateCharts();
    }, 300);
  }

  createCharts() {
    if (!this.pieChartRef || !this.barChartRef) return;

    // Pie Chart
    this.pieChartInstance = new Chart(this.pieChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Asignadas', 'Sin asignar'],
        datasets: [{
          data: [this.stats().assignedCards, this.stats().unassignedCards],
          backgroundColor: ['#0d6efd', '#ffc107'],
          borderWidth: 0,
          borderRadius: 8,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#fff',
            titleColor: '#212529',
            bodyColor: '#495057',
            borderColor: '#dee2e6',
            borderWidth: 1,
            padding: 12,
            displayColors: true,
            callbacks: {
              label: (context) => {
                const label = context.label || '';
                const value = context.parsed;
                const total = this.stats().totalCards;
                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                return `${label}: ${value} (${percentage}%)`;
              }
            }
          }
        },
        cutout: '65%'
      }
    });

    // Bar Chart
    const memberStats = this.stats().memberStats.slice(0, 8); // Top 8
    this.barChartInstance = new Chart(this.barChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: memberStats.map(m => m.initials),
        datasets: [{
          label: 'Tarjetas asignadas',
          data: memberStats.map(m => m.cardCount),
          backgroundColor: '#0d6efd',
          borderRadius: 8,
          barThickness: 40,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            backgroundColor: '#fff',
            titleColor: '#212529',
            bodyColor: '#495057',
            borderColor: '#dee2e6',
            borderWidth: 1,
            padding: 12,
            callbacks: {
              title: (context) => {
                const index = context[0].dataIndex;
                return memberStats[index].fullName;
              },
              label: (context) => {
                const value = context.parsed.y;
                return `Tarjetas: ${value}`;
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: {
              stepSize: 1,
              color: '#6c757d'
            },
            grid: {
              color: '#f1f3f5'
            }
          },
          x: {
            ticks: {
              color: '#6c757d'
            },
            grid: {
              display: false
            }
          }
        }
      }
    });
  }

  updateCharts() {
    if (!this.pieChartInstance || !this.barChartInstance) {
      this.createCharts();
      return;
    }

    // Update Pie Chart
    this.pieChartInstance.data.datasets[0].data = [
      this.stats().assignedCards,
      this.stats().unassignedCards
    ];
    this.pieChartInstance.update();

    // Update Bar Chart
    const memberStats = this.stats().memberStats.slice(0, 8);
    this.barChartInstance.data.labels = memberStats.map(m => m.initials);
    this.barChartInstance.data.datasets[0].data = memberStats.map(m => m.cardCount);
    this.barChartInstance.update();
  }

  getTotalItemCount(): number {
    return this.filterViewType() === 'tarjetas'
      ? this.trello.cards().length
      : this.trello.lists().length;
  }

  getUnassignedItemCount(): number {
    return this.filterViewType() === 'tarjetas'
      ? this.trello.cards().filter((c) => !c.members || c.members.length === 0).length
      : this.trello.lists().filter((l) => !l.members || l.members.length === 0).length;
  }

  getMemberItemCount(memberId: string): number {
    return this.filterViewType() === 'tarjetas'
      ? this.trello.cards().filter((c) => c.members?.some((m) => m.id === memberId)).length
      : this.trello.lists().filter((l) => l.members?.some((m) => m.id === memberId)).length;
  }

  getProgressColor(percentage: number): string {
    if (percentage > 70) return '#dc3545';
    if (percentage > 50) return '#ffc107';
    if (percentage > 30) return '#17a2b8';
    return '#28a745';
  }

  clearAllFilters(): void {
    this.filterMember.set('');
    this.filterSearch.set('');
  }
}