import { CommonModule, DatePipe } from '@angular/common';
import { AfterViewInit, Component, effect, ViewChild } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterModule } from '@angular/router';
import { TrelloService } from '../../core/trello.service';
import { OrganizationSelectorComponent } from '../organization-selector/organization-selector.component';

@Component({
  selector: 'app-organization-members',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatTableModule,
    MatSortModule,
    MatTooltipModule,
    MatIconModule,
    OrganizationSelectorComponent
  ],
  providers: [DatePipe],
  template: `
    <app-organization-selector />

    <mat-card>

      <table mat-table [dataSource]="dataSource" matSort class="mat-elevation-z1 full-width-table">

        <!-- Nombre -->
        <ng-container matColumnDef="name">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Nombre</th>
          <td mat-cell *matCellDef="let member" class="clickable" (click)="goToMember(member.id)">
            {{ member.fullName }}
          </td>
        </ng-container>

        <!-- Iniciales -->
        <ng-container matColumnDef="initials">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Iniciales</th>
          <td mat-cell *matCellDef="let member">
            {{ member.initials }}
          </td>
        </ng-container>

        <!-- Última actividad -->
        <ng-container matColumnDef="lastActive">
          <th mat-header-cell *matHeaderCellDef mat-sort-header>Última actividad</th>
          <td mat-cell *matCellDef="let member">
            <div>{{ formatDate(member.lastActive) }}</div>
            <div class="secondary">{{ relativeTime(member.lastActive) }}</div>
          </td>
        </ng-container>

        <tr mat-header-row *matHeaderRowDef="columnsToDisplay"></tr>
        <tr mat-row *matRowDef="let row; columns: columnsToDisplay"></tr>
      </table>

      <p *ngIf="dataSource.data.length === 0" style="padding: 1rem; font-style: italic;">
        No se encontraron miembros en la organización seleccionada.
      </p>
    </mat-card>
  `,
  styles: [`
    .full-width-table {
      width: 100%;
      margin-top: 16px;
    }

    .clickable {
      cursor: pointer;
      color: #1976d2;
      text-decoration: underline;
    }

    .secondary {
      font-size: 12px;
      color: gray;
    }

    mat-card {
      margin-top: 1rem;
    }
  `]
})
export class OrganizationMembersComponent implements AfterViewInit {
  @ViewChild(MatSort) sort!: MatSort;

  columnsToDisplay = ['name', 'initials', 'lastActive'];
  dataSource = new MatTableDataSource<any>();

  constructor(
    public trello: TrelloService,
    private router: Router,
    private datePipe: DatePipe
  ) {
    effect(() => {
      this.dataSource.data = this.trello.organizationMembers();
    });
  }

  ngAfterViewInit() {
    this.dataSource.sort = this.sort;
  }

  goToMember(id: string) {
    this.router.navigate(['/miembros', id]);
  }

  formatDate(date: string): string {
    return this.datePipe.transform(date, 'dd/MM/yyyy HH:mm') || '';
  }

  relativeTime(iso: string): string {
    const now = new Date();
    const past = new Date(iso);
    const diffMs = now.getTime() - past.getTime();

    const minutes = Math.floor(diffMs / (1000 * 60)) % 60;
    const hours = Math.floor(diffMs / (1000 * 60 * 60)) % 24;
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    const parts = [];
    if (days > 0) parts.push(`${days} día${days > 1 ? 's' : ''}`);
    if (hours > 0) parts.push(`${hours} h`);
    if (minutes > 0) parts.push(`${minutes} min`);
    if (parts.length === 0) return 'hace unos segundos';

    return `hace ${parts.join(' y ')}`;
  }
}
