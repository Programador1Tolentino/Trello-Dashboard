// src/app/shared/member-select-dialog.component.ts

import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { TrelloMember } from '../../models/member.model';

@Component({
  selector: 'app-member-select-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatSelectModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
  ],
  template: `
    <div class="dialog-container">
      <div class="dialog-header">
        <div class="header-content">
          <mat-icon class="header-icon">person_add</mat-icon>
          <h2 class="dialog-title">Seleccionar responsable</h2>
        </div>
        <button mat-icon-button mat-dialog-close class="close-button">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="dialog-body">
        <p class="dialog-description">
          Elige un miembro del equipo para asignar
        </p>

        <mat-form-field appearance="outline" class="member-select">
          <mat-label>Miembro del equipo</mat-label>
          <mat-icon matPrefix>person</mat-icon>
          <mat-select [(ngModel)]="selectedId" placeholder="Selecciona un miembro">
            <mat-option *ngFor="let member of data.members" [value]="member.id">
              <div class="member-option">
                <div class="member-avatar">{{ member.initials }}</div>
                <div class="member-info">
                  <div class="member-name">{{ member.fullName }}</div>
                  <div class="member-initials">{{ member.initials }}</div>
                </div>
              </div>
            </mat-option>
          </mat-select>
        </mat-form-field>

        <div class="selected-preview" *ngIf="selectedMember">
          <div class="preview-label">Seleccionado:</div>
          <div class="preview-member">
            <div class="preview-avatar">{{ selectedMember.initials }}</div>
            <div class="preview-name">{{ selectedMember.fullName }}</div>
          </div>
        </div>
      </div>

      <div class="dialog-actions">
        <button mat-stroked-button mat-dialog-close class="cancel-button">
          Cancelar
        </button>
        <button 
          mat-raised-button 
          color="primary"
          [mat-dialog-close]="selectedId" 
          [disabled]="!selectedId"
          class="confirm-button"
        >
          <mat-icon>check</mat-icon>
          Confirmar
        </button>
      </div>
    </div>
  `,
  styles: [`
    .dialog-container {
      width: 100%;
      max-width: 500px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Header */
    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 24px 24px 20px;
      border-bottom: 1px solid #e9ecef;
    }

    .header-content {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .header-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #0d6efd;
    }

    .dialog-title {
      font-size: 20px;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0;
      letter-spacing: -0.3px;
    }

    .close-button {
      color: #6c757d;
    }

    .close-button:hover {
      background-color: #f8f9fa;
      color: #212529;
    }

    /* Body */
    .dialog-body {
      padding: 24px;
    }

    .dialog-description {
      font-size: 14px;
      color: #6c757d;
      margin: 0 0 20px 0;
      line-height: 1.5;
    }

    .member-select {
      width: 100%;
      margin-bottom: 20px;
    }

    ::ng-deep .member-select .mat-mdc-text-field-wrapper {
      background-color: #f8f9fa;
    }

    /* Member Option */
    .member-option {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
    }

    .member-avatar {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 13px;
      flex-shrink: 0;
    }

    .member-info {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .member-name {
      font-size: 14px;
      font-weight: 500;
      color: #212529;
    }

    .member-initials {
      font-size: 12px;
      color: #6c757d;
    }

    /* Selected Preview */
    .selected-preview {
      background: #e7f3ff;
      border: 1px solid #b6d7f5;
      border-radius: 8px;
      padding: 16px;
    }

    .preview-label {
      font-size: 12px;
      font-weight: 600;
      color: #0a58ca;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 12px;
    }

    .preview-member {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .preview-avatar {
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
    }

    .preview-name {
      font-size: 15px;
      font-weight: 600;
      color: #212529;
    }

    /* Actions */
    .dialog-actions {
      display: flex;
      gap: 12px;
      justify-content: flex-end;
      padding: 20px 24px 24px;
      border-top: 1px solid #e9ecef;
    }

    .cancel-button {
      min-width: 100px;
    }

    .confirm-button {
      min-width: 120px;
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .confirm-button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* Responsive */
    @media (max-width: 600px) {
      .dialog-container {
        max-width: 100%;
      }

      .dialog-header,
      .dialog-body,
      .dialog-actions {
        padding-left: 16px;
        padding-right: 16px;
      }
    }
  `]
})
export class MemberSelectDialogComponent {
  selectedId: string | null = null;

  constructor(
    public dialogRef: MatDialogRef<MemberSelectDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { members: TrelloMember[] }
  ) {}

  get selectedMember(): TrelloMember | undefined {
    return this.data.members.find(m => m.id === this.selectedId);
  }
}