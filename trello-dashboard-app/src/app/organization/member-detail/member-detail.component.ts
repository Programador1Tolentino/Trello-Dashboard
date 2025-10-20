import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute } from '@angular/router';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { TrelloService } from '../../core/trello.service';

@Component({
  selector: 'app-member-detail',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule, MatProgressSpinnerModule, MatIconModule, MatSelectModule, MatTooltipModule],
  template: `
    <mat-card *ngIf="trello.selectedMember()" style="margin: 16px; padding: 24px;">
      <h2 style="margin-bottom: 0.5rem;">{{ trello.selectedMember()?.fullName }}</h2>
      <p style="margin-top: 0; color: #666;"><strong>Usuario:</strong> {{ trello.selectedMember()?.fullName }}</p>

      <h3 style="margin-top: 2rem;">Actividad reciente</h3>

      <mat-form-field appearance="outline" style="width: 100%; margin-bottom: 16px;">
        <mat-label>Filtrar por tipo de acción</mat-label>
        <mat-select [(value)]="selectedActionType" (selectionChange)="applyFilter()">
          <mat-option value="">Todos</mat-option>
          <mat-option *ngFor="let type of actionTypes" [value]="type">{{ type }}</mat-option>
        </mat-select>
      </mat-form-field>

      <ng-container *ngIf="!isLoading; else loading">
        <table mat-table [dataSource]="filteredActivityRows" class="mat-elevation-z1" style="width: 100%; border-radius: 8px; overflow: hidden;" *ngIf="filteredActivityRows.length; else noActions">

          <ng-container matColumnDef="icon">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let row">
              <mat-icon matTooltip="{{ getTooltip(row.type) }}" color="primary">{{ getIcon(row.type) }}</mat-icon>
            </td>
          </ng-container>

          <ng-container matColumnDef="type">
            <th mat-header-cell *matHeaderCellDef>Tipo</th>
            <td mat-cell *matCellDef="let row">{{ row.type }}</td>
          </ng-container>

          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Fecha</th>
            <td mat-cell *matCellDef="let row">{{ row.date | date:'short' }}</td>
          </ng-container>

          <ng-container matColumnDef="ago">
            <th mat-header-cell *matHeaderCellDef>Hace</th>
            <td mat-cell *matCellDef="let row">{{ row.ago }}</td>
          </ng-container>

          <ng-container matColumnDef="card">
            <th mat-header-cell *matHeaderCellDef>Tarjeta</th>
            <td mat-cell *matCellDef="let row">
              <a [href]="row.cardUrl" target="_blank" rel="noopener" style="text-decoration: none; color: #1976d2;">{{ row.cardName }}</a>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns;"></tr>
        </table>

        <ng-template #noActions>
          <p style="padding: 16px; font-style: italic; color: #888; text-align: center;">Sin actividad registrada.</p>
        </ng-template>
      </ng-container>

      <ng-template #loading>
        <div style="display: flex; justify-content: center; padding: 24px;">
          <mat-spinner diameter="50"></mat-spinner>
        </div>
      </ng-template>
    </mat-card>
  `
})
export class MemberDetailComponent implements OnInit {
  columns = ['icon', 'type', 'date', 'ago', 'card'];
  activityRows: any[] = [];
  filteredActivityRows: any[] = [];
  actionTypes: string[] = [];
  selectedActionType = '';
  isLoading = false;

  private iconsMap: Record<string, string> = {
    commentCard: 'comment',
    updateCard: 'edit',
    deleteCard: 'delete',
    addMemberToCard: 'person_add',
    removeMemberFromCard: 'person_remove'
  };

  private tooltipsMap: Record<string, string> = {
    commentCard: 'Comentario en la tarjeta',
    updateCard: 'Tarjeta actualizada',
    deleteCard: 'Tarjeta eliminada',
    addMemberToCard: 'Miembro añadido a la tarjeta',
    removeMemberFromCard: 'Miembro eliminado de la tarjeta'
  };

  constructor(public trello: TrelloService, private route: ActivatedRoute) { }

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.loadMemberActions(id);
      }
    });
  }

  loadMemberActions(memberId: string) {
    this.isLoading = true;
    this.trello.selectMember(memberId).subscribe(actions => {
      this.activityRows = actions.map(action => ({
        type: action.type,
        date: new Date(action.date),
        ago: formatDistanceToNow(new Date(action.date), { addSuffix: true, locale: es }),
        cardName: action.data?.card?.name ?? '—',
        cardUrl: action.data?.card?.shortLink ? `https://trello.com/c/${action.data.card.shortLink}` : null,
      }));
      this.actionTypes = Array.from(new Set(this.activityRows.map(a => a.type)));
      this.filteredActivityRows = this.activityRows;
      this.isLoading = false;
    });
  }

  applyFilter() {
    if (this.selectedActionType) {
      this.filteredActivityRows = this.activityRows.filter(a => a.type === this.selectedActionType);
    } else {
      this.filteredActivityRows = this.activityRows;
    }
  }

  getIcon(type: string): string {
    return this.iconsMap[type] || 'info';
  }

  getTooltip(type: string): string {
    return this.tooltipsMap[type] || 'Acción general';
  }
}
