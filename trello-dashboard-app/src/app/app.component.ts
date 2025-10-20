import { Component } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { TrelloService } from './core/trello.service';
import { MaterialModule } from './material.module';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    MaterialModule,
  ],
  template: `
    <div class="app-container">
      <!-- Modern Navbar -->
      <nav class="navbar">
        <div class="navbar-content">
          <!-- Logo & Brand -->
          <div class="navbar-brand">
            <div class="brand-icon">
              📋
            </div>
            <div class="brand-text">
              <span class="brand-name">Trellentino</span>
              <span class="brand-tagline">Dashboard Pro</span>
            </div>
          </div>

          <!-- Navigation Links -->
          <div class="navbar-nav">
            <a 
              mat-button 
              routerLink="/trello" 
              routerLinkActive="active"
              class="nav-link"
            >
              <mat-icon>dashboard</mat-icon>
              <span>Trello</span>
            </a>

            <a 
              mat-button 
              [disabled]="trello.organizations().length === 0"
              (click)="goToOrgMembers()"
              class="nav-link"
              [class.disabled]="trello.organizations().length === 0"
            >
              <mat-icon>groups</mat-icon>
              <span>Miembros</span>
              <span class="badge" *ngIf="trello.organizations().length > 0">
                {{ getMemberCount() }}
              </span>
            </a>

            <a 
              mat-button 
              routerLink="/errores" 
              routerLinkActive="active"
              class="nav-link"
            >
              <mat-icon>bug_report</mat-icon>
              <span>Errores</span>
            </a>

            <a 
              mat-button 
              routerLink="/marketing" 
              routerLinkActive="active"
              class="nav-link"
            >
              <mat-icon>campaign</mat-icon>
              <span>Marketing</span>
            </a>
          </div>

          <!-- User Actions -->
          <div class="navbar-actions">
            <button 
              mat-icon-button 
              class="action-button"
              matTooltip="Notificaciones"
            >
              <mat-icon>notifications</mat-icon>
            </button>
            
            <button 
              mat-icon-button 
              class="action-button"
              matTooltip="Configuración"
            >
              <mat-icon>settings</mat-icon>
            </button>

            <div class="user-avatar">
              <mat-icon>account_circle</mat-icon>
            </div>
          </div>
        </div>
      </nav>

      <!-- Main Content -->
      <main class="main-content">
        <router-outlet></router-outlet>
      </main>
    </div>
  `,
  styles: [`
    .app-container {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background-color: #f8f9fa;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    }

    /* Navbar */
    .navbar {
      background: linear-gradient(135deg, #0d6efd 0%, #0a58ca 100%);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      position: sticky;
      top: 0;
      z-index: 1000;
      border-bottom: 3px solid rgba(255, 255, 255, 0.1);
    }

    .navbar-content {
      max-width: 1600px;
      margin: 0 auto;
      display: flex;
      align-items: center;
      padding: 0 24px;
      height: 64px;
      gap: 32px;
    }

    /* Brand */
    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
      padding: 8px 12px;
      border-radius: 8px;
      transition: background-color 0.2s ease;
    }

    .navbar-brand:hover {
      background-color: rgba(255, 255, 255, 0.1);
    }

    .brand-icon {
      font-size: 32px;
      line-height: 1;
      filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
    }

    .brand-text {
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    .brand-name {
      font-size: 20px;
      font-weight: 700;
      color: white;
      letter-spacing: -0.5px;
      line-height: 1;
    }

    .brand-tagline {
      font-size: 11px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.8);
      text-transform: uppercase;
      letter-spacing: 1px;
    }

    /* Navigation */
    .navbar-nav {
      display: flex;
      align-items: center;
      gap: 4px;
      flex: 1;
    }

    .nav-link {
      display: flex !important;
      align-items: center;
      gap: 8px;
      height: 44px;
      padding: 0 16px !important;
      color: rgba(255, 255, 255, 0.9) !important;
      font-weight: 500 !important;
      font-size: 14px !important;
      border-radius: 8px !important;
      transition: all 0.2s ease !important;
      position: relative;
      text-transform: none !important;
      letter-spacing: 0.3px;
    }

    .nav-link:hover:not(.disabled) {
      background-color: rgba(255, 255, 255, 0.15) !important;
      color: white !important;
    }

    .nav-link.active {
      background-color: rgba(255, 255, 255, 0.2) !important;
      color: white !important;
      font-weight: 600 !important;
    }

    .nav-link.active::after {
      content: '';
      position: absolute;
      bottom: -3px;
      left: 0;
      right: 0;
      height: 3px;
      background: white;
      border-radius: 3px 3px 0 0;
    }

    .nav-link.disabled {
      opacity: 0.4;
      cursor: not-allowed;
    }

    .nav-link mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .badge {
      background: rgba(255, 255, 255, 0.3);
      color: white;
      padding: 2px 8px;
      border-radius: 10px;
      font-size: 11px;
      font-weight: 700;
      margin-left: 4px;
    }

    /* Actions */
    .navbar-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-left: auto;
    }

    .action-button {
      color: rgba(255, 255, 255, 0.9) !important;
      width: 40px;
      height: 40px;
      transition: all 0.2s ease;
    }

    .action-button:hover {
      background-color: rgba(255, 255, 255, 0.15) !important;
      color: white !important;
    }

    .action-button mat-icon {
      font-size: 22px;
      width: 22px;
      height: 22px;
    }

    .user-avatar {
      width: 40px;
      height: 40px;
      background: rgba(255, 255, 255, 0.2);
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s ease;
      margin-left: 8px;
    }

    .user-avatar:hover {
      background: rgba(255, 255, 255, 0.3);
      border-color: rgba(255, 255, 255, 0.5);
      transform: scale(1.05);
    }

    .user-avatar mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: white;
    }

    /* Main Content */
    .main-content {
      flex: 1;
      background-color: #f8f9fa;
    }

    /* Responsive */
    @media (max-width: 768px) {
      .navbar-content {
        padding: 0 16px;
        gap: 16px;
      }

      .brand-tagline {
        display: none;
      }

      .nav-link span:not(.badge) {
        display: none;
      }

      .nav-link {
        min-width: 44px;
        padding: 0 12px !important;
        justify-content: center;
      }

      .badge {
        position: absolute;
        top: 4px;
        right: 4px;
        min-width: 16px;
        height: 16px;
        padding: 0 4px;
        font-size: 9px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0;
      }

      .navbar-actions {
        gap: 4px;
      }
    }

    /* Material Overrides */
    ::ng-deep .mat-mdc-button .mat-icon {
      margin-right: 0 !important;
    }

    ::ng-deep .mat-mdc-button {
      --mdc-text-button-label-text-size: 14px;
    }
  `]
})
export class AppComponent {
  constructor(public trello: TrelloService, private router: Router) {
    this.trello.loadOrganizations().subscribe();
  }

  goToOrgMembers() {
    const orgId = this.trello.organizations()[0]?.id;
    if (orgId) {
      this.router.navigate(['/organizaciones', orgId, 'miembros']);
    }
  }

  getMemberCount(): number {
    // Puedes ajustar esto según tu lógica real
    return this.trello.organizations()[0]?.memberships?.length || 0;
  }
}