import { CommonModule } from '@angular/common';
import {
  AfterViewInit,
  Component,
  Input,
  ViewChild,
  effect,
  signal,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { RouterModule } from '@angular/router';
import { TrelloService } from '../../core/trello.service';
import { List } from '../../models/list.model';
import { TrelloMember } from '../../models/member.model';
import { MemberSelectDialogComponent } from '../../shared/member-select-dialog.component.ts/member-select-dialog.component.ts.component';
import { MaterialModule } from '../../material.module';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-list-view',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MaterialModule,
    MatTableModule, // MatTableModule is needed here because of the datasource
    MatSortModule, // MatSortModule is needed here because of the sort directive
  ],
  template: `
    <mat-card>
      <mat-card-title>Listas del Tablero</mat-card-title>
      <mat-card-content>
        <table
          mat-table
          [dataSource]="dataSource"
          matSort
          class="full-width-table"
        >
          <!-- Nombre -->
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Lista</th>
            <td mat-cell *matCellDef="let list">
              <a
                [routerLink]="['/listas', list.id]"
                style="text-decoration: none;"
                matTooltip="Ver detalle de la lista"
              >
                {{ list.name }}
              </a>
            </td>
          </ng-container>

          <!-- Miembros -->
          <ng-container matColumnDef="members">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Responsables</th>
            <td mat-cell *matCellDef="let list">
              <div class="avatar-chip-container">
                @for (member of list.members ?? []; track member.id) {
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

          <!-- Fecha creación -->
          <ng-container matColumnDef="dateCreated">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>Creado</th>
            <td mat-cell *matCellDef="let list">
              {{ list.dateCreated | date : 'short' }}
            </td>
          </ng-container>

          <!-- Última actividad -->
          <ng-container matColumnDef="dateLastActivity">
            <th mat-header-cell *matHeaderCellDef mat-sort-header>
              Última actividad
            </th>
            <td mat-cell *matCellDef="let list">
              {{ list.dateLastActivity | date : 'short' }}
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columnsToDisplay"></tr>
          <tr mat-row *matRowDef="let row; columns: columnsToDisplay"></tr>

          <!-- Acciones -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Acciones</th>
            <td mat-cell *matCellDef="let list">
              <button
                mat-icon-button
                color="primary"
                [matMenuTriggerFor]="menu"
                matTooltip="Acciones de lista"
              >
                <mat-icon>more_vert</mat-icon>
              </button>

              <mat-menu #menu="matMenu">
                <button mat-menu-item (click)="promptAddMember(list)">
                  <mat-icon>person_add</mat-icon> Añadir miembro
                </button>
                <button mat-menu-item (click)="promptRemoveMember(list)">
                  <mat-icon>person_remove</mat-icon> Quitar miembro
                </button>
                <button mat-menu-item (click)="promptReassignMember(list)">
                  <mat-icon>autorenew</mat-icon> Reasignar miembro
                </button>
              </mat-menu>
            </td>
          </ng-container>
        </table>

        @if (dataSource.data.length === 0) {
        <p style="padding: 1rem; font-style: italic;">No se encontraron listas.</p>
        }
      </mat-card-content>
    </mat-card>
  `,
  styles: [
    `
      .full-width-table {
        width: 100%;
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

      mat-card-title {
        padding: 16px;
      }
    `,
  ],
})
export class ListViewComponent implements AfterViewInit {
  @Input() set search(value: string) {
    this.searchSignal.set(value || '');
  }

  @Input() set memberId(value: string) {
    this.memberIdSignal.set(value || '');
  }

  dataSource = new MatTableDataSource<List>();
  columnsToDisplay = [
    'name',
    'members',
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
      const lists = this.trello.lists();

      const filtered = lists.filter(
        (list) =>
          list.name.toLowerCase().includes(search) &&
          (memberId === ''
            ? true
            : memberId === 'none'
            ? !list.members || list.members.length === 0
            : list.members?.some((m) => m.id === memberId))
      );

      this.dataSource.data = filtered;
    });
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
    this.dataSource.sortingDataAccessor = (item, property) => {
      if (property === 'members') {
        return (
          item.members?.map((m) => m.fullName.toLowerCase()).join(', ') ?? ''
        );
      }
      return (item as any)[property];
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

  async promptAddMember(list: List) {
    const assignedIds = new Set(list.members?.map((m) => m.id));
    const candidates = this.trello
      .members()
      .filter((m) => !assignedIds.has(m.id));

    const memberId = await this.openMemberDialog(candidates);
    if (!memberId) return;

    for (const card of this.trello
      .cards()
      .filter((c) => c.idList === list.id)) {
      if (!card.idMembers?.includes(memberId)) {
        this.trello.addMemberToCard(card.id, memberId);
      }
    }
  }

  async promptRemoveMember(list: List) {
    const assigned = list.members ?? [];

    const memberId = await this.openMemberDialog(assigned);
    if (!memberId) return;

    for (const card of this.trello
      .cards()
      .filter((c) => c.idList === list.id)) {
      if (card.idMembers?.includes(memberId)) {
        this.trello.removeMemberFromCard(card.id, memberId);
      }
    }
  }

  async promptReassignMember(list: List) {
    const memberId = await this.openMemberDialog(this.trello.members());
    if (!memberId) return;

    for (const card of this.trello
      .cards()
      .filter((c) => c.idList === list.id)) {
      this.trello.replaceCardMembers(card.id, [memberId]);
    }
  }
}
