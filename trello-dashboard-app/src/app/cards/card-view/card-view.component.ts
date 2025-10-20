import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  Input,
  ViewChild,
  effect,
  signal,
} from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { TrelloService } from '../../core/trello.service';
import { Card } from '../../models/card.model';
import { TrelloMember } from '../../models/member.model';
import { MemberSelectDialogComponent } from '../../shared/member-select-dialog.component.ts/member-select-dialog.component.ts.component';

@Component({
  selector: 'app-card-view',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatMenuModule,
    MatCardModule,
    MatTableModule,
    MatSortModule,
    MatTooltipModule,
    MatIconModule,
    MatDialogModule,
    FormsModule,
  ],
  template: `
    <table
      mat-table
      [dataSource]="dataSource"
      matSort
      class="mat-elevation-z1 full-width-table"
    >
      <!-- Nombre -->
      <ng-container matColumnDef="name">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Tarjeta</th>
        <td mat-cell *matCellDef="let card">
          <a
            [routerLink]="['/tarjetas', card.id]"
            style="text-decoration: none;"
          >
            {{ card.name }}
          </a>
        </td>
      </ng-container>

      <!-- Lista -->
      <ng-container matColumnDef="list">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Lista</th>
        <td mat-cell *matCellDef="let card">
          {{ card.listName || '—' }}
        </td>
      </ng-container>

      <!-- Miembros -->
      <ng-container matColumnDef="members">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Responsables</th>
        <td mat-cell *matCellDef="let card">
          <div class="avatar-chip-container">
            @for (member of card.members ?? []; track member.id) {
            <span
              class="avatar-chip"
              [ngStyle]="{ 'background-color': getColorFromId(member.id) }"
              matTooltip="{{ member.fullName }}"
            >
              {{ member.initials }}
            </span>
            }
          </div>
        </td>
      </ng-container>

      <!-- Etiquetas -->
      <ng-container matColumnDef="labels">
        <th mat-header-cell *matHeaderCellDef>Etiquetas</th>
        <td mat-cell *matCellDef="let card">
          <div style="display: flex; gap: 4px; flex-wrap: wrap;">
            <span
              *ngFor="let label of card.labels"
              [style.backgroundColor]="label.color"
              style="
          padding: 2px 6px;
          border-radius: 4px;
          color: white;
          font-size: 11px;
          font-weight: 500;
        "
            >
              {{ label.name || 'Etiqueta' }}
            </span>
          </div>
        </td>
      </ng-container>

      <!-- Fecha creación -->
      <ng-container matColumnDef="dateCreated">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>Creado</th>
        <td mat-cell *matCellDef="let card">
          {{ card.dateCreated | date : 'short' }}
        </td>
      </ng-container>

      <!-- Última actividad -->
      <ng-container matColumnDef="dateLastActivity">
        <th mat-header-cell *matHeaderCellDef mat-sort-header>
          Última actividad
        </th>
        <td mat-cell *matCellDef="let card">
          {{ card.dateLastActivity | date : 'short' }}
        </td>
      </ng-container>

      <!-- Acciones -->
      <ng-container matColumnDef="actions">
        <th mat-header-cell *matHeaderCellDef>Acciones</th>
        <td mat-cell *matCellDef="let card">
          <button
            mat-icon-button
            [matMenuTriggerFor]="cardMenu"
            matTooltip="Acciones de tarjeta"
          >
            <mat-icon>more_vert</mat-icon>
          </button>
          <mat-menu #cardMenu="matMenu">
            <button mat-menu-item (click)="promptAddMember(card)">
              <mat-icon>person_add</mat-icon> Añadir miembro
            </button>
            <button mat-menu-item (click)="promptRemoveMember(card)">
              <mat-icon>person_remove</mat-icon> Quitar miembro
            </button>
            <button mat-menu-item (click)="promptReassignMember(card)">
              <mat-icon>autorenew</mat-icon> Reasignar miembro
            </button>
          </mat-menu>
        </td>
      </ng-container>

      <tr mat-header-row *matHeaderRowDef="columnsToDisplay"></tr>
      <tr mat-row *matRowDef="let row; columns: columnsToDisplay"></tr>
    </table>

    @if (dataSource.data.length === 0) {
    <p style="padding: 1rem; font-style: italic;">
      No se encontraron tarjetas.
    </p>
    }
  `,
  styles: [
    `
      .full-width-table {
        width: 100%;
        margin-top: 16px;
      }

      .avatar-chip-container {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }

      .avatar-chip {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 28px;
        height: 28px;
        border-radius: 50%;
        background-color: #2196f3;
        color: white;
        font-size: 12px;
        font-weight: 600;
        text-transform: uppercase;
        cursor: default;
      }
    `,
  ],
})
export class CardViewComponent implements AfterViewInit {
  @Input() set search(value: string) {
    this.searchSignal.set(value || '');
  }

  @Input() set memberId(value: string) {
    this.memberIdSignal.set(value || '');
  }

  dataSource = new MatTableDataSource<Card>();
  columnsToDisplay = [
    'name',
    'list',
    'members',
    'labels',
    'dateCreated',
    'dateLastActivity',
    'actions',
  ];

  private searchSignal = signal('');
  private memberIdSignal = signal('');

  @ViewChild(MatSort) sort!: MatSort;

  constructor(public trello: TrelloService, private dialog: MatDialog) {
    effect(() => {
      const search = this.searchSignal().toLowerCase();
      const memberId = this.memberIdSignal();
      const cards = this.trello.cards();

      const filtered = cards.filter(
        (card) =>
          card.name.toLowerCase().includes(search) &&
          (memberId === ''
            ? true
            : memberId === 'none'
            ? !card.members || card.members.length === 0
            : card.members?.some((m) => m.id === memberId))
      );

      this.dataSource.data = filtered;
    });
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (item, property) => {
      switch (property) {
        case 'members':
          return (
            item.members?.map((m) => m.fullName.toLowerCase()).join(', ') ?? ''
          );
        case 'list':
          return item.listName?.toLowerCase() ?? '';
        default:
          return (item as any)[property];
      }
    };
  }

  getColorFromId(id: string): string {
    const colors = [
      '#f44336',
      '#e91e63',
      '#9c27b0',
      '#3f51b5',
      '#03a9f4',
      '#009688',
      '#4caf50',
      '#ff9800',
    ];
    let hash = 0;
    for (let i = 0; i < id.length; i++) {
      hash = id.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  }

  async openMemberDialog(members: TrelloMember[]): Promise<string | undefined> {
    const dialogRef = this.dialog.open(MemberSelectDialogComponent, {
      width: '300px',
      data: { members },
    });
    return dialogRef.afterClosed().toPromise();
  }

  async promptAddMember(card: Card) {
    const assignedIds = new Set(card.members?.map((m) => m.id));
    const candidates = this.trello
      .members()
      .filter((m) => !assignedIds.has(m.id));

    const memberId = await this.openMemberDialog(candidates);
    if (!memberId) return;

    this.trello.addMemberToCard(card.id, memberId);
  }

  async promptRemoveMember(card: Card) {
    const assigned = card.members ?? [];
    const memberId = await this.openMemberDialog(assigned);
    if (!memberId) return;

    this.trello.removeMemberFromCard(card.id, memberId);
  }

  async promptReassignMember(card: Card) {
    const memberId = await this.openMemberDialog(this.trello.members());
    if (!memberId) return;

    this.trello.replaceCardMembers(card.id, [memberId]);
  }
}
