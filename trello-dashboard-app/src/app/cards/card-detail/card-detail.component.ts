// src/app/cards/card-detail/card-detail.component.ts

import { CommonModule } from '@angular/common';
import { Component, OnInit, signal, computed } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { TrelloRepository } from '../../core/trello.repository';
import { Card } from '../../models/card.model';
import { List } from '../../models/list.model';
import { Label } from '../../models/label.model';
import { TrelloMember } from '../../models/member.model';

@Component({
  selector: 'app-card-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatButtonModule,
    MatDividerModule,
  ],
  template: `
    <div class="detail-container">
      @if (loading()) {
        <div class="loading-state">
          <mat-spinner diameter="48"></mat-spinner>
          <p class="loading-text">Cargando tarjeta...</p>
        </div>
      } @else {
        <!-- Header Card -->
        <mat-card class="header-card">
          <div class="card-header">
            <div class="header-left">
              <mat-icon class="header-icon">style</mat-icon>
              <div>
                <h1 class="card-title">{{ card().name }}</h1>
                <div class="card-meta">
                  <span class="meta-item">
                    <mat-icon>folder</mat-icon>
                    {{ list().name }}
                  </span>
                  <span class="meta-item">
                    <mat-icon>schedule</mat-icon>
                    {{ card().dateCreated | date: 'dd/MM/yyyy HH:mm' }}
                  </span>
                </div>
              </div>
            </div>

            <div class="header-right">
              <a 
                [href]="card().shortUrl" 
                target="_blank" 
                mat-raised-button 
                color="primary"
                class="trello-button"
              >
                <mat-icon>open_in_new</mat-icon>
                Abrir en Trello
              </a>
            </div>
          </div>

          <!-- Members -->
          <div *ngIf="card().members?.length" class="members-section">
            <div class="section-label">
              <mat-icon>group</mat-icon>
              Responsables
            </div>
            <div class="members-list">
              @for (member of card().members; track member.id) {
                <div class="member-badge" [matTooltip]="member.fullName">
                  <span class="member-initials">{{ member.initials }}</span>
                  <span class="member-name">{{ member.fullName }}</span>
                </div>
              }
            </div>
          </div>

          <!-- Labels -->
          <div *ngIf="card().labels?.length" class="labels-section">
            <div class="section-label">
              <mat-icon>label</mat-icon>
              Etiquetas
            </div>
            <div class="labels-list">
              <span 
                *ngFor="let label of card().labels" 
                class="label-chip"
                [style.backgroundColor]="label.color"
              >
                {{ label.name || 'Sin nombre' }}
              </span>
            </div>
          </div>
        </mat-card>

        <!-- Content Cards -->
        <div class="content-grid">
          <!-- Description -->
          <mat-card class="content-card">
            <div class="card-section-header">
              <mat-icon>description</mat-icon>
              <h3>Descripción</h3>
            </div>

            @if (hasDefinicion()) {
              <!-- Variables obligatorias -->
              <div class="info-section">
                <h4 class="info-title">Variables obligatorias</h4>
                <div class="info-list">
                  @for (line of obligatorias(); track line) {
                    <div class="info-item">
                      <mat-icon class="info-icon">check_circle</mat-icon>
                      <span>{{ line }}</span>
                    </div>
                  }
                </div>
              </div>

              <!-- Variables complementarias -->
              <div class="info-section">
                <h4 class="info-title">Variables complementarias</h4>
                <div class="info-list">
                  @for (line of complementarias(); track line) {
                    <div class="info-item">
                      <mat-icon class="info-icon">info</mat-icon>
                      <span>{{ line }}</span>
                    </div>
                  }
                </div>
              </div>

              <!-- Roberta comments -->
              <div class="info-section" *ngIf="robertaLinks().length > 0">
                <h4 class="info-title">Roberta comments</h4>
                <div class="links-list">
                  @for (link of robertaLinks(); track link.href) {
                    <a [href]="link.href" target="_blank" class="external-link">
                      <mat-icon>link</mat-icon>
                      <span>{{ link.label }}</span>
                    </a>
                  }
                </div>
              </div>
            } @else {
              <p class="description-text">
                {{ card().desc || 'Sin descripción' }}
              </p>
            }
          </mat-card>

          <!-- Checklists -->
          <mat-card class="content-card" *ngIf="checklists().length > 0">
            <div class="card-section-header">
              <mat-icon>checklist</mat-icon>
              <h3>Checklist</h3>
            </div>

            @for (checklist of checklists(); track checklist.id) {
              <div class="checklist-section">
                <h4 class="checklist-title">{{ checklist.name }}</h4>
                <div class="checklist-items">
                  @for (item of checklist.checkItems; track item.id) {
                    <div class="checklist-item" [class.completed]="item.state === 'complete'">
                      <mat-icon class="check-icon">
                        {{ item.state === 'complete' ? 'check_circle' : 'radio_button_unchecked' }}
                      </mat-icon>
                      <span>{{ item.name }}</span>
                    </div>
                  }
                </div>
              </div>
            }
          </mat-card>

          <!-- Comments -->
          <mat-card class="content-card full-width" *ngIf="comments().length > 0">
            <div class="card-section-header">
              <mat-icon>comment</mat-icon>
              <h3>Comentarios ({{ comments().length }})</h3>
            </div>

            <div class="comments-list">
              @for (comment of comments(); track comment.id) {
                <div class="comment-item">
                  <div class="comment-header">
                    <div class="comment-author">
                      <mat-icon>account_circle</mat-icon>
                      <strong>{{ comment.memberCreator?.fullName || 'Usuario' }}</strong>
                    </div>
                    <span class="comment-date">
                      {{ comment.date | date: 'dd/MM/yyyy HH:mm' }}
                    </span>
                  </div>
                  <div class="comment-body">
                    {{ comment.data.text }}
                  </div>
                </div>
              }
            </div>
          </mat-card>
        </div>
      }
    </div>
  `,
  styles: [`
    .detail-container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 32px 24px;
      background-color: #f8f9fa;
      min-height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    /* Loading State */
    .loading-state {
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
      margin: 0;
    }

    /* Header Card */
    .header-card {
      margin-bottom: 24px;
      padding: 32px;
      border-radius: 12px;
      background: white;
      border: 1px solid #dee2e6;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      flex-wrap: wrap;
    }

    .header-left {
      display: flex;
      gap: 16px;
      flex: 1;
      min-width: 300px;
    }

    .header-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      color: #0d6efd;
    }

    .card-title {
      font-size: 28px;
      font-weight: 700;
      color: #1a1a1a;
      margin: 0 0 12px 0;
      letter-spacing: -0.5px;
      line-height: 1.2;
    }

    .card-meta {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 14px;
      color: #6c757d;
    }

    .meta-item mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #adb5bd;
    }

    .header-right {
      display: flex;
      gap: 12px;
    }

    .trello-button {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    /* Members Section */
    .members-section,
    .labels-section {
      margin-top: 24px;
      padding-top: 24px;
      border-top: 1px solid #e9ecef;
    }

    .section-label {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
      font-weight: 600;
      color: #495057;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 12px;
    }

    .section-label mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #6c757d;
    }

    .members-list {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }

    .member-badge {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #f8f9fa;
      padding: 8px 16px;
      border-radius: 20px;
      border: 1px solid #dee2e6;
      transition: all 0.2s ease;
    }

    .member-badge:hover {
      background: #e9ecef;
      border-color: #0d6efd;
    }

    .member-initials {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 32px;
      height: 32px;
      background: #0d6efd;
      color: white;
      border-radius: 50%;
      font-weight: 700;
      font-size: 13px;
    }

    .member-name {
      font-size: 14px;
      font-weight: 500;
      color: #495057;
    }

    /* Labels Section */
    .labels-list {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .label-chip {
      padding: 6px 14px;
      border-radius: 16px;
      font-size: 13px;
      font-weight: 500;
      color: white;
      text-shadow: 0 1px 2px rgba(0,0,0,0.2);
    }

    /* Content Grid */
    .content-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
      gap: 24px;
    }

    .content-card {
      padding: 24px;
      border-radius: 12px;
      background: white;
      border: 1px solid #dee2e6;
      box-shadow: 0 1px 3px rgba(0,0,0,0.08);
    }

    .content-card.full-width {
      grid-column: 1 / -1;
    }

    .card-section-header {
      display: flex;
      align-items: center;
      gap: 10px;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 2px solid #f1f3f5;
    }

    .card-section-header mat-icon {
      color: #0d6efd;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .card-section-header h3 {
      font-size: 18px;
      font-weight: 600;
      color: #212529;
      margin: 0;
    }

    /* Info Sections */
    .info-section {
      margin-bottom: 24px;
    }

    .info-section:last-child {
      margin-bottom: 0;
    }

    .info-title {
      font-size: 15px;
      font-weight: 600;
      color: #495057;
      margin: 0 0 12px 0;
    }

    .info-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .info-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 10px;
      background: #f8f9fa;
      border-radius: 6px;
      font-size: 14px;
      color: #495057;
      line-height: 1.5;
    }

    .info-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #0d6efd;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .description-text {
      font-size: 14px;
      color: #495057;
      line-height: 1.7;
      white-space: pre-line;
      margin: 0;
    }

    /* Links */
    .links-list {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .external-link {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      background: #f8f9fa;
      border: 1px solid #dee2e6;
      border-radius: 6px;
      color: #0d6efd;
      text-decoration: none;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .external-link:hover {
      background: #e7f3ff;
      border-color: #0d6efd;
    }

    .external-link mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* Checklists */
    .checklist-section {
      margin-bottom: 20px;
    }

    .checklist-section:last-child {
      margin-bottom: 0;
    }

    .checklist-title {
      font-size: 15px;
      font-weight: 600;
      color: #495057;
      margin: 0 0 12px 0;
    }

    .checklist-items {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .checklist-item {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 14px;
      background: #f8f9fa;
      border-radius: 6px;
      font-size: 14px;
      color: #495057;
      border: 1px solid #e9ecef;
    }

    .checklist-item.completed {
      background: #d1e7dd;
      border-color: #a3cfbb;
      color: #0a3622;
    }

    .check-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    .checklist-item.completed .check-icon {
      color: #198754;
    }

    .checklist-item:not(.completed) .check-icon {
      color: #adb5bd;
    }

    /* Comments */
    .comments-list {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .comment-item {
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }

    .comment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
      gap: 12px;
    }

    .comment-author {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      color: #212529;
    }

    .comment-author mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #6c757d;
    }

    .comment-date {
      font-size: 12px;
      color: #6c757d;
    }

    .comment-body {
      font-size: 14px;
      color: #495057;
      line-height: 1.6;
      white-space: pre-line;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .detail-container {
        padding: 20px 16px;
      }

      .header-card {
        padding: 20px;
      }

      .card-header {
        flex-direction: column;
      }

      .card-title {
        font-size: 22px;
      }

      .content-grid {
        grid-template-columns: 1fr;
      }

      .member-badge {
        flex: 1;
        justify-content: center;
      }
    }
  `]
})
export class CardDetailComponent implements OnInit {
  private cardId!: string;

  private cardSignal = signal<Card>({} as Card);
  private listSignal = signal<List>({} as List);
  private checklistsSignal = signal<any[]>([]);
  private commentsSignal = signal<any[]>([]);
  private membersSignal = signal<TrelloMember[]>([]);
  private loadingSignal = signal(true);

  card = computed(() => this.cardSignal());
  list = computed(() => this.listSignal());
  checklists = computed(() => this.checklistsSignal());
  comments = computed(() => this.commentsSignal());
  members = computed(() => this.membersSignal());
  loading = computed(() => this.loadingSignal());

  hasDefinicion = computed(
    () =>
      this.card()?.labels?.some(
        (label) => label.name?.toLowerCase() === 'definición'
      ) ?? false
  );

  obligatorias = computed(() => {
    const desc = this.card()?.desc ?? '';
    const lines = desc.split('\n');
    const result: string[] = [];

    for (const line of lines) {
      const match = line.match(/^###\s*(.*?):\s*(.*)/);
      if (match) {
        const key = match[1].trim();
        const value = this.cleanMarkdownLinks(match[2]?.trim() ?? '');
        result.push(`${key}: ${value}`);
      }
    }

    return result;
  });

  complementarias = computed(() => {
    const desc = this.card()?.desc ?? '';
    const lines = desc.split('\n');
    const result: string[] = [];

    for (const line of lines) {
      const match = line.match(/`([^`]+)`\s*:\s*(.*)/);
      if (match) {
        const key = match[1].trim();
        const value = this.cleanMarkdownLinks(match[2]?.trim() ?? '');
        result.push(`${key}: ${value}`);
      }
    }

    return result;
  });

  robertaLinks = computed(() => {
    const blockMatch = this.card()?.desc.match(
      /## Roberta comments:\s*((?:^>.*\n?)+)/m
    );
    if (!blockMatch) return [];

    const links: { label: string; href: string }[] = [];
    const lines = blockMatch[1]
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.startsWith('>'));

    lines.forEach((line) => {
      const labelMatch = line.match(/^>\s*(.+?):/);
      const label = labelMatch?.[1] ?? 'Link';

      const urlRegex = /\[(.*?)\]\((.*?)\)/g;
      let match;
      while ((match = urlRegex.exec(line)) !== null) {
        links.push({ label, href: match[2] });
      }
    });

    return links;
  });

  constructor(private route: ActivatedRoute, private repo: TrelloRepository) {}

  ngOnInit() {
    this.cardId = this.route.snapshot.paramMap.get('id')!;

    this.repo.getCard(this.cardId).subscribe({
      next: (card) => {
        card.dateCreated = this.getCreationDateFromTrelloId(card.id);

        this.repo.getList(card.idList).subscribe({
          next: (list) => {
            this.listSignal.set(list);

            this.repo.getBoardLabels(list.idBoard).subscribe({
              next: (labels: Label[]) => {
                card.labels = (card.idLabels || [])
                  .map((id) => labels.find((l) => l.id === id))
                  .filter((l): l is Label => !!l);

                this.repo.getBoardMembers(list.idBoard).subscribe({
                  next: (members) => {
                    this.membersSignal.set(members);

                    card.members = (card.idMembers || [])
                      .map((id) => members.find((m) => m.id === id))
                      .filter((m): m is TrelloMember => !!m);

                    this.cardSignal.set(card);

                    this.repo.getCardChecklists(card.id).subscribe({
                      next: (checklists) =>
                        this.checklistsSignal.set(checklists),
                    });

                    this.repo.getCardActions(card.id).subscribe({
                      next: (actions) => {
                        const comments = actions.filter(
                          (a: any) => a.type === 'commentCard'
                        );
                        this.commentsSignal.set(comments);
                        this.loadingSignal.set(false);
                      },
                    });
                  },
                });
              },
            });
          },
        });
      },
    });
  }

  private cleanMarkdownLinks(value: string): string {
    const markdownLinkRegex = /\[([^\]]+)\]\((mailto:)?[^)]+\)/g;
    return value.replace(markdownLinkRegex, '$1');
  }

  getCreationDateFromTrelloId(id: string): Date {
    return new Date(parseInt(id.substring(0, 8), 16) * 1000);
  }
}