import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { TrelloService } from '../../core/trello.service';

@Component({
  selector: 'app-reassign-lists',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatSelectModule,
    MatCardModule,
    MatButtonModule,
  ],
  template: `
    <mat-card>
      <h3>Reasignar Listas</h3>

      <!-- Usuario origen -->
      <mat-form-field appearance="outline">
        <mat-label>Usuario origen</mat-label>
        <mat-select
          [(ngModel)]="selectedSourceId"
          (ngModelChange)="sourceId.set($event)"
        >
          <mat-option *ngFor="let m of members()" [value]="m.id">
            {{ m.fullName }} ({{ getListCount(m.id) }})
          </mat-option>
        </mat-select>
      </mat-form-field>

      <!-- Usuarios destino -->
      <mat-form-field appearance="outline">
        <mat-label>Usuarios destino</mat-label>
        <mat-select
          [(ngModel)]="selectedTargetIds"
          (ngModelChange)="targetIds.set($event)"
          multiple
        >
          <mat-option *ngFor="let m of members()" [value]="m.id">
            {{ m.fullName }}
          </mat-option>
        </mat-select>
      </mat-form-field>

      <button
        mat-raised-button
        color="primary"
        style="font-size: 12px; padding: 4px 12px; min-height: 32px; line-height: 1.2; max-width: 200px;"
        (click)="reassign()"
        [disabled]="!sourceId() || targetIds().length === 0"
      >
        Reasignar
      </button>

      <p style="margin-top: 1rem;" *ngIf="success()">
        ✅ Reasignación completada.
      </p>
    </mat-card>
  `,
  styles: [
    `
      mat-card {
        margin: 16px;
        padding: 16px;
      }
    `,
  ],
})
export class ReassignListsComponent {
  sourceId = signal<string>('');
  targetIds = signal<string[]>([]);
  success = signal(false);

  // Propiedades auxiliares para ngModel (porque signals no funcionan directamente)
  get selectedSourceId(): string {
    return this.sourceId();
  }

  set selectedSourceId(value: string) {
    this.sourceId.set(value);
  }

  get selectedTargetIds(): string[] {
    return this.targetIds();
  }

  set selectedTargetIds(value: string[]) {
    this.targetIds.set(value);
  }

  constructor(private trello: TrelloService) {}

  members = computed(() => this.trello.members());
  lists = computed(() => this.trello.lists());

  getListCount(memberId: string): number {
    return this.lists().filter((l) => l.members?.some((m) => m.id === memberId))
      .length;
  }

  reassign() {
    const from = this.sourceId();
    const to = this.targetIds();

    const fromLists = this.lists().filter((l) =>
      l.members?.some((m) => m.id === from)
    );

    fromLists.forEach((list, i) => {
      const newMember = to[i % to.length];
      const listCards = this.trello.cards().filter((c) => c.idList === list.id);
      for (const card of listCards) {
        this.trello.replaceCardMembers(card.id, [newMember]);
      }
    });

    this.success.set(true);
    setTimeout(() => this.success.set(false), 4000);
  }
}
