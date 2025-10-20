// src/app/errors/errors/errors.component.ts

import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatMenuModule } from '@angular/material/menu';
import { ErrorService } from '../../core/error.service';
import { RouterModule } from '@angular/router';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';

type SortColumn = 'fecha' | 'expediente' | 'responsable' | 'error' | '';
type SortDirection = 'asc' | 'desc' | '';

@Component({
  selector: 'app-errors',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatCardModule,
    MatTableModule,
    MatChipsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatMenuModule,
  ],
  template: `
    <div class="error-dashboard">
      <div class="page-header">
        <div class="header-content">
          <h1 class="page-title">Control de Calidad</h1>
          <p class="page-subtitle">Sistema de monitoreo y gestión de errores operativos</p>
        </div>
        <div class="header-actions">
          <button mat-raised-button color="primary" class="export-btn" (click)="exportToExcel()" [disabled]="filteredErrors().length === 0">
            <mat-icon>download</mat-icon>
            Exportar Excel
          </button>
        </div>
      </div>

      <ng-container *ngIf="loading; else contentTpl">
        <div class="loading-container">
          <mat-spinner diameter="48"></mat-spinner>
          <p class="loading-text">Cargando errores...</p>
        </div>
      </ng-container>

      <ng-template #contentTpl>
        <div class="stats-section">
          <div class="stat-card" (click)="clearAllFilters()">
            <div class="stat-header">
              <span class="stat-label">Total de Errores</span>
              <div class="stat-icon" style="background-color: #e7f3ff; color: #0d6efd;">📊</div>
            </div>
            <div class="stat-value">{{ errores.length }}</div>
            <div class="stat-footer">
              <div class="stat-change">Todos los registros</div>
              <div class="stat-trend" [class.positive]="errorTrend() < 0" [class.negative]="errorTrend() > 0">
                <mat-icon>{{ errorTrend() < 0 ? 'trending_down' : 'trending_up' }}</mat-icon>
                {{ Math.abs(errorTrend()) }}%
              </div>
            </div>
          </div>

          <div class="stat-card" (click)="filterInitials = ''">
            <div class="stat-header">
              <span class="stat-label">Responsables</span>
              <div class="stat-icon" style="background-color: #f3e8ff; color: #7c3aed;">👥</div>
            </div>
            <div class="stat-value">{{ initialsOptions().length }}</div>
            <div class="stat-footer">
              <div class="stat-change">Miembros del equipo</div>
            </div>
          </div>

          <div class="stat-card" (click)="filterErrorType = ''">
            <div class="stat-header">
              <span class="stat-label">Tipos de Error</span>
              <div class="stat-icon" style="background-color: #fff7ed; color: #ea580c;">🏷️</div>
            </div>
            <div class="stat-value">{{ errorTypeOptions().length }}</div>
            <div class="stat-footer">
              <div class="stat-change">Categorías únicas</div>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-header">
              <span class="stat-label">Resultados Filtrados</span>
              <div class="stat-icon" style="background-color: #f0fdf4; color: #16a34a;">✓</div>
            </div>
            <div class="stat-value">{{ filteredErrors().length }}</div>
            <div class="stat-footer">
              <div class="stat-change">Vista actual</div>
            </div>
          </div>
        </div>

        <div class="charts-section">
          <div class="chart-card">
            <div class="chart-header">
              <mat-icon>donut_large</mat-icon>
              <h4>Distribución por Tipo</h4>
            </div>
            <div class="circular-chart">
              <div *ngFor="let item of errorTypeOptions().slice(0, 5); let i = index" class="circular-item">
                <div class="circular-progress">
                  <svg viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="45" class="circle-bg"></circle>
                    <circle cx="50" cy="50" r="45" class="circle-progress" [style.stroke]="getChartColor(i)" [style.stroke-dasharray]="(item.count / errores.length * 283) + ' 283'"></circle>
                    <text x="50" y="50" class="circle-text">{{ ((item.count / errores.length) * 100).toFixed(0) }}%</text>
                  </svg>
                </div>
                <div class="circular-label">
                  <div class="circular-name">{{ item.value }}</div>
                  <div class="circular-count">{{ item.count }} errores</div>
                </div>
              </div>
            </div>
          </div>

          <div class="chart-card">
            <div class="chart-header">
              <mat-icon>people</mat-icon>
              <h4>Top 10 Responsables</h4>
            </div>
            <div class="responsables-list">
              <div *ngFor="let item of initialsOptions().slice(0, 10)" class="responsable-item">
                <div class="responsable-info">
                  <span class="responsable-initials">{{ item.value }}</span>
                  <span class="responsable-count">{{ item.count }} errores</span>
                </div>
                <div class="responsable-bar-container">
                  <div 
                    class="responsable-bar" 
                    [style.width.%]="initialsOptions()[0] ? (item.count / initialsOptions()[0].count) * 100 : 0"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="filters-section">
          <div class="filters-header">
            <h3>Filtros de búsqueda</h3>
          </div>
          <div class="filters-grid">
            <mat-form-field appearance="outline">
              <mat-label>Responsable</mat-label>
              <mat-select [(ngModel)]="filterInitials">
                <mat-option value="">Todos los responsables</mat-option>
                <mat-option *ngFor="let item of initialsOptions()" [value]="item.value">
                  {{ item.value }} · {{ item.count }} error{{item.count !== 1 ? 'es' : ''}}
                </mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Tipo de error</mat-label>
              <mat-select [(ngModel)]="filterErrorType">
                <mat-option value="">Todos los tipos</mat-option>
                <mat-option *ngFor="let item of errorTypeOptions()" [value]="item.value">
                  {{ item.value }} · {{ item.count }}
                </mat-option>
              </mat-select>
            </mat-form-field>

            <div class="date-range-wrapper">
              <mat-form-field appearance="outline">
                <mat-label>Fecha desde</mat-label>
                <input matInput [matDatepicker]="pickerStart" [(ngModel)]="filterDateStart">
                <mat-datepicker-toggle matSuffix [for]="pickerStart"></mat-datepicker-toggle>
                <mat-datepicker #pickerStart></mat-datepicker>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Fecha hasta</mat-label>
                <input matInput [matDatepicker]="pickerEnd" [(ngModel)]="filterDateEnd">
                <mat-datepicker-toggle matSuffix [for]="pickerEnd"></mat-datepicker-toggle>
                <mat-datepicker #pickerEnd></mat-datepicker>
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline">
              <mat-label>Buscar</mat-label>
              <input matInput [(ngModel)]="filterSearch" placeholder="Buscar en expediente, error o solución...">
              <mat-icon matPrefix>search</mat-icon>
              <button matSuffix mat-icon-button *ngIf="filterSearch" (click)="filterSearch = ''">
                <mat-icon>close</mat-icon>
              </button>
            </mat-form-field>
          </div>

          <div *ngIf="hasActiveFilters()" class="active-filters">
            <span style="font-size: 13px; color: #6c757d; font-weight: 500;">Filtros activos:</span>
            <span *ngIf="filterInitials" class="filter-tag">
              {{ filterInitials }}
              <mat-icon (click)="filterInitials = ''">close</mat-icon>
            </span>
            <span *ngIf="filterErrorType" class="filter-tag">
              {{ filterErrorType }}
              <mat-icon (click)="filterErrorType = ''">close</mat-icon>
            </span>
            <span *ngIf="filterDateStart" class="filter-tag">
              Desde: {{ filterDateStart | date:'dd/MM/yyyy' }}
              <mat-icon (click)="filterDateStart = null">close</mat-icon>
            </span>
            <span *ngIf="filterDateEnd" class="filter-tag">
              Hasta: {{ filterDateEnd | date:'dd/MM/yyyy' }}
              <mat-icon (click)="filterDateEnd = null">close</mat-icon>
            </span>
            <span *ngIf="filterSearch" class="filter-tag">
              "{{ filterSearch }}"
              <mat-icon (click)="filterSearch = ''">close</mat-icon>
            </span>
            <button mat-stroked-button color="primary" (click)="clearAllFilters()" class="btn-clear" style="margin-left: auto;">
              Limpiar filtros
            </button>
          </div>
        </div>

        <div class="table-section">
          <div class="table-header">
            <h3>Listado de errores</h3>
            <span class="results-count">
              {{ filteredAndSortedErrors().length }} registro{{ filteredAndSortedErrors().length !== 1 ? 's' : '' }}
            </span>
          </div>

          <ng-container *ngIf="filteredAndSortedErrors().length > 0; else emptyTpl">
            <div style="overflow-x: auto;">
              <table mat-table [dataSource]="filteredAndSortedErrors()" class="error-table">
                <ng-container matColumnDef="fecha">
                  <th mat-header-cell *matHeaderCellDef (click)="sortBy('fecha')">
                    <div class="sortable-header">
                      <span>Fecha</span>
                      <mat-icon class="sort-icon" [class.active]="sortColumn() === 'fecha'">
                        {{ getSortIcon('fecha') }}
                      </mat-icon>
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let row">
                    <div class="cell-date">
                      <mat-icon>schedule</mat-icon>
                      {{ row.fecha | date: 'dd/MM/yyyy HH:mm' }}
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="expediente">
                  <th mat-header-cell *matHeaderCellDef (click)="sortBy('expediente')">
                    <div class="sortable-header">
                      <span>Expediente</span>
                      <mat-icon class="sort-icon" [class.active]="sortColumn() === 'expediente'">
                        {{ getSortIcon('expediente') }}
                      </mat-icon>
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let row">
                    <div class="cell-expediente">
                      <ng-container *ngIf="isTrelloUrl(row.url); else plainExp">
                        <a [routerLink]="getTrelloLink(row.url)">
                          <mat-icon>folder_open</mat-icon>
                          {{ row.expediente }}
                        </a>
                      </ng-container>
                      <ng-template #plainExp>
                        <mat-icon style="color: #adb5bd;">folder</mat-icon>
                        {{ row.expediente }}
                      </ng-template>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="responsable">
                  <th mat-header-cell *matHeaderCellDef (click)="sortBy('responsable')">
                    <div class="sortable-header">
                      <span>Responsable</span>
                      <mat-icon class="sort-icon" [class.active]="sortColumn() === 'responsable'">
                        {{ getSortIcon('responsable') }}
                      </mat-icon>
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let row">
                    <span class="badge-member">{{ row.iniciales }}</span>
                  </td>
                </ng-container>

                <ng-container matColumnDef="error">
                  <th mat-header-cell *matHeaderCellDef (click)="sortBy('error')">
                    <div class="sortable-header">
                      <span>Descripción del error</span>
                      <mat-icon class="sort-icon" [class.active]="sortColumn() === 'error'">
                        {{ getSortIcon('error') }}
                      </mat-icon>
                    </div>
                  </th>
                  <td mat-cell *matCellDef="let row">
                    <div class="cell-error-content">
                      <div class="error-type">{{ row.tipoError }}</div>
                      <div class="error-message" [matTooltip]="row.error">{{ row.error }}</div>
                    </div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="solucion">
                  <th mat-header-cell *matHeaderCellDef>Solución recomendada</th>
                  <td mat-cell *matCellDef="let row">
                    <div class="cell-solution" [matTooltip]="row.solucion">{{ row.solucion }}</div>
                  </td>
                </ng-container>

                <ng-container matColumnDef="acciones">
                  <th mat-header-cell *matHeaderCellDef style="text-align: center;">Acción</th>
                  <td mat-cell *matCellDef="let row" style="text-align: center;">
                    <a *ngIf="row.url" [href]="row.url" target="_blank" class="action-link" matTooltip="Abrir en Trello">
                      <mat-icon>open_in_new</mat-icon>
                    </a>
                  </td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="columnas"></tr>
                <tr mat-row *matRowDef="let row; columns: columnas"></tr>
              </table>
            </div>
          </ng-container>

          <ng-template #emptyTpl>
            <div class="empty-state">
              <div class="empty-state-icon">
                <mat-icon>check_circle_outline</mat-icon>
              </div>
              <h3>No se encontraron errores</h3>
              <p>No hay registros que coincidan con los filtros aplicados</p>
            </div>
          </ng-template>
        </div>
      </ng-template>
    </div>
  `,
  styles: [`
    .error-dashboard {
      max-width: 1600px;
      margin: 0 auto;
      padding: 32px;
      background-color: #f8f9fa;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    }

    .page-header {
      margin-bottom: 32px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      flex-wrap: wrap;
      gap: 16px;
    }

    .header-content {
      flex: 1;
      min-width: 280px;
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
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .export-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      height: 40px;
      font-weight: 500;
      font-size: 14px;
    }

    .export-btn mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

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
      cursor: pointer;
      position: relative;
      overflow: hidden;
    }

    .stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, #0d6efd 0%, #0a58ca 100%);
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .stat-card:hover {
      border-color: #0d6efd;
      box-shadow: 0 4px 12px rgba(13, 110, 253, 0.1);
      transform: translateY(-2px);
    }

    .stat-card:hover::before {
      opacity: 1;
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

    .stat-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 12px;
      padding-top: 12px;
      border-top: 1px solid #f1f3f5;
    }

    .stat-change {
      font-size: 12px;
      color: #6c757d;
    }

    .stat-trend {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 12px;
      font-weight: 600;
    }

    .stat-trend.positive {
      color: #16a34a;
    }

    .stat-trend.negative {
      color: #dc2626;
    }

    .stat-trend mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .charts-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 32px;
    }

    .chart-card {
      background: white;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 24px;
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

    .circular-chart {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
      gap: 24px;
      padding: 12px 0;
    }

    .circular-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 12px;
    }

    .circular-progress {
      width: 100px;
      height: 100px;
      position: relative;
    }

    .circular-progress svg {
      transform: rotate(-90deg);
    }

    .circle-bg {
      fill: none;
      stroke: #e9ecef;
      stroke-width: 8;
    }

    .circle-progress {
      fill: none;
      stroke-width: 8;
      stroke-linecap: round;
      transition: stroke-dasharray 0.6s ease;
    }

    .circle-text {
      transform: rotate(90deg);
      transform-origin: center;
      font-size: 20px;
      font-weight: 700;
      fill: #1a1a1a;
      text-anchor: middle;
      dominant-baseline: middle;
    }

    .circular-label {
      text-align: center;
    }

    .circular-name {
      font-size: 13px;
      font-weight: 600;
      color: #212529;
      margin-bottom: 4px;
    }

    .circular-count {
      font-size: 12px;
      color: #6c757d;
    }

    /* Responsables List - NUEVO */
    .responsables-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      padding: 12px 0;
      max-height: 440px;
      overflow-y: auto;
    }

    .responsable-item {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 12px;
      background: #f8f9fa;
      border-radius: 8px;
      transition: all 0.2s ease;
    }

    .responsable-item:hover {
      background: #e7f3ff;
      transform: translateX(4px);
    }

    .responsable-info {
      display: flex;
      align-items: center;
      gap: 12px;
      min-width: 140px;
    }

    .responsable-initials {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%);
      color: white;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 700;
      flex-shrink: 0;
    }

    .responsable-count {
      font-size: 14px;
      font-weight: 600;
      color: #495057;
    }

    .responsable-bar-container {
      flex: 1;
      height: 8px;
      background: #e9ecef;
      border-radius: 4px;
      overflow: hidden;
    }

    .responsable-bar {
      height: 100%;
      background: linear-gradient(90deg, #0d6efd 0%, #0a58ca 100%);
      border-radius: 4px;
      transition: width 0.6s ease;
    }

    .filters-section {
      background: white;
      border: 1px solid #e9ecef;
      border-radius: 8px;
      padding: 24px;
      margin-bottom: 32px;
    }

    .filters-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
    }

    .filters-header h3 {
      font-size: 16px;
      font-weight: 600;
      color: #1a1a1a;
      margin: 0;
    }

    .filters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }

    .date-range-wrapper {
      display: flex;
      gap: 12px;
      grid-column: span 2;
    }

    .active-filters {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
      padding-top: 16px;
      border-top: 1px solid #e9ecef;
    }

    .filter-tag {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background-color: #e7f3ff;
      color: #0d6efd;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 13px;
      font-weight: 500;
    }

    .filter-tag mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
      cursor: pointer;
    }

    .filter-tag mat-icon:hover {
      color: #0a58ca;
    }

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

    .error-table {
      width: 100%;
      background: white;
    }

    .error-table th {
      background-color: #f8f9fa;
      color: #495057;
      font-weight: 600;
      padding: 16px;
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 2px solid #e9ecef;
      cursor: pointer;
      user-select: none;
    }

    .error-table th:hover {
      background-color: #e9ecef;
    }

    .sortable-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }

    .sort-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #adb5bd;
      transition: color 0.2s ease;
    }

    .sort-icon.active {
      color: #0d6efd;
    }

    .error-table td {
      padding: 20px 16px;
      font-size: 14px;
      border-bottom: 1px solid #f1f3f5;
      color: #495057;
    }

    .error-table tbody tr {
      transition: background-color 0.15s ease;
    }

    .error-table tbody tr:hover {
      background-color: #f8f9fa;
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

    .cell-expediente {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .cell-expediente a {
      color: #0d6efd;
      text-decoration: none;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 6px;
      transition: color 0.15s ease;
    }

    .cell-expediente a:hover {
      color: #0a58ca;
      text-decoration: underline;
    }

    .cell-expediente mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .badge-member {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 48px;
      height: 32px;
      background-color: #0d6efd;
      color: white;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      padding: 0 12px;
      letter-spacing: 0.3px;
    }

    .cell-error-content {
      max-width: 400px;
    }

    .error-type {
      font-weight: 600;
      color: #212529;
      margin-bottom: 4px;
      font-size: 14px;
    }

    .error-message {
      color: #6c757d;
      font-size: 13px;
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .cell-solution {
      max-width: 400px;
      color: #495057;
      font-size: 13px;
      line-height: 1.6;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .action-link {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 6px;
      background-color: #f8f9fa;
      color: #6c757d;
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .action-link:hover {
      background-color: #0d6efd;
      color: white;
    }

    .action-link mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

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

    .btn-clear {
      height: 36px;
      font-size: 13px;
      font-weight: 500;
      text-transform: none;
      letter-spacing: 0.3px;
    }

    @media (max-width: 1200px) {
      .charts-section {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .error-dashboard {
        padding: 16px;
      }

      .stats-section {
        grid-template-columns: 1fr;
      }

      .filters-grid {
        grid-template-columns: 1fr;
      }

      .date-range-wrapper {
        grid-column: span 1;
        flex-direction: column;
      }

      .page-title {
        font-size: 24px;
      }

      .page-header {
        flex-direction: column;
      }

      .circular-chart {
        grid-template-columns: repeat(2, 1fr);
      }

      .responsable-info {
        min-width: 100px;
      }

      .responsable-count {
        font-size: 12px;
      }
    }

    ::ng-deep .mat-mdc-form-field {
      width: 100%;
    }

    ::ng-deep .mat-mdc-text-field-wrapper {
      background-color: #f8f9fa;
    }
  `]
})
export class ErrorsComponent implements OnInit {
  columnas = ['fecha', 'expediente', 'responsable', 'error', 'solucion', 'acciones'];

  Math = Math;

  private filterInitialsSignal = signal('');
  private filterErrorTypeSignal = signal('');
  private filterSearchSignal = signal('');
  private sortColumnSignal = signal<SortColumn>('');
  private sortDirectionSignal = signal<SortDirection>('desc');

  filterDateStart: Date | null = null;
  filterDateEnd: Date | null = null;

  constructor(private errorService: ErrorService) {}

  get errores() {
    return this.errorService.errores();
  }

  get loading() {
    return this.errorService.isLoading();
  }

  get filterInitials(): string {
    return this.filterInitialsSignal();
  }
  set filterInitials(value: string) {
    this.filterInitialsSignal.set(value);
  }

  get filterErrorType(): string {
    return this.filterErrorTypeSignal();
  }
  set filterErrorType(value: string) {
    this.filterErrorTypeSignal.set(value);
  }

  get filterSearch(): string {
    return this.filterSearchSignal();
  }
  set filterSearch(value: string) {
    this.filterSearchSignal.set(value);
  }

  sortColumn = computed(() => this.sortColumnSignal());
  sortDirection = computed(() => this.sortDirectionSignal());

  ngOnInit(): void {
    this.errorService.loadErrores?.();
  }

  hasActiveFilters(): boolean {
    return !!(this.filterInitials || this.filterErrorType || this.filterSearch || this.filterDateStart || this.filterDateEnd);
  }

  clearAllFilters(): void {
    this.filterInitials = '';
    this.filterErrorType = '';
    this.filterSearch = '';
    this.filterDateStart = null;
    this.filterDateEnd = null;
  }

  isTrelloUrl(url: string): boolean {
    return typeof url === 'string' && url.includes('trello.com/c/');
  }

  getTrelloLink(url: string): string[] {
    const match = url.match(/trello\.com\/c\/([a-zA-Z0-9]+)/);
    return match ? ['/tarjetas', match[1]] : ['/tarjetas', 'not-found'];
  }

  sortBy(column: SortColumn): void {
    if (this.sortColumn() === column) {
      const currentDir = this.sortDirection();
      this.sortDirectionSignal.set(currentDir === 'asc' ? 'desc' : currentDir === 'desc' ? '' : 'asc');
      if (this.sortDirection() === '') {
        this.sortColumnSignal.set('');
      }
    } else {
      this.sortColumnSignal.set(column);
      this.sortDirectionSignal.set('asc');
    }
  }

  getSortIcon(column: SortColumn): string {
    if (this.sortColumn() !== column) return 'unfold_more';
    return this.sortDirection() === 'asc' ? 'expand_less' : 'expand_more';
  }

  filteredErrors = computed(() => {
    const initials = this.filterInitialsSignal();
    const errorType = this.filterErrorTypeSignal();
    const search = this.filterSearchSignal().toLowerCase();
    const dateStart = this.filterDateStart;
    const dateEnd = this.filterDateEnd;

    return this.errores.filter((e) => {
      const matchesInitials = initials === '' || e.iniciales === initials;
      const matchesType = errorType === '' || e.tipoError === errorType;
      const matchesSearch = search === '' || (e.expediente || '').toLowerCase().includes(search) || e.error.toLowerCase().includes(search) || e.solucion.toLowerCase().includes(search);

      let matchesDateRange = true;
      if (dateStart || dateEnd) {
        const errorDate = new Date(e.fecha);
        if (dateStart) {
          matchesDateRange = matchesDateRange && errorDate >= dateStart;
        }
        if (dateEnd) {
          const endOfDay = new Date(dateEnd);
          endOfDay.setHours(23, 59, 59, 999);
          matchesDateRange = matchesDateRange && errorDate <= endOfDay;
        }
      }

      return matchesInitials && matchesType && matchesSearch && matchesDateRange;
    });
  });

  filteredAndSortedErrors = computed(() => {
    const filtered = [...this.filteredErrors()];
    const column = this.sortColumn();
    const direction = this.sortDirection();

    if (!column || !direction) return filtered;

    return filtered.sort((a, b) => {
      let aVal: any;
      let bVal: any;

      switch (column) {
        case 'fecha':
          aVal = new Date(a.fecha).getTime();
          bVal = new Date(b.fecha).getTime();
          break;
        case 'expediente':
          aVal = a.expediente || '';
          bVal = b.expediente || '';
          break;
        case 'responsable':
          aVal = a.iniciales;
          bVal = b.iniciales;
          break;
        case 'error':
          aVal = a.tipoError;
          bVal = b.tipoError;
          break;
        default:
          return 0;
      }

      if (aVal < bVal) return direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return direction === 'asc' ? 1 : -1;
      return 0;
    });
  });

  initialsOptions = computed(() => {
    const counts = new Map<string, number>();
    this.errores.forEach((e) => {
      counts.set(e.iniciales, (counts.get(e.iniciales) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
  });

  errorTypeOptions = computed(() => {
    const counts = new Map<string, number>();
    this.errores.forEach((e) => {
      counts.set(e.tipoError, (counts.get(e.tipoError) || 0) + 1);
    });
    return Array.from(counts.entries()).map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count);
  });

  errorTrend = computed(() => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000);

    const last30 = this.errores.filter(e => new Date(e.fecha) >= thirtyDaysAgo).length;
    const previous30 = this.errores.filter(e => {
      const date = new Date(e.fecha);
      return date >= sixtyDaysAgo && date < thirtyDaysAgo;
    }).length;

    if (previous30 === 0) return 0;
    return Math.round(((last30 - previous30) / previous30) * 100);
  });

  getChartColor(index: number): string {
    const colors = ['#0d6efd', '#6610f2', '#6f42c1', '#d63384', '#dc3545', '#fd7e14', '#ffc107', '#20c997', '#0dcaf0', '#198754'];
    return colors[index % colors.length];
  }

  exportToExcel(): void {
    const errors = this.filteredAndSortedErrors();
    const headers = ['Fecha', 'Expediente', 'Responsable', 'Tipo de Error', 'Error', 'Solución', 'URL'];
    const rows = errors.map(e => [
      new Date(e.fecha).toLocaleString('es-ES'),
      e.expediente || '',
      e.iniciales,
      e.tipoError,
      e.error,
      e.solucion,
      e.url || ''
    ]);

    let csvContent = headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `errores_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
}