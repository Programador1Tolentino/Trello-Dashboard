import { Routes } from '@angular/router';
import { BoardListComponent } from './boards/board-list/board-list.component';
import { ErrorsComponent } from './errors/errors/errors.component';
import { MarketingComponent } from './marketing/marketing/marketing.component';
import { MemberDetailComponent } from './organization/member-detail/member-detail.component';
import { OrganizationMembersComponent } from './organization/organization-members/organization-members.component';
import { ListDetailComponent } from './lists/list-detail/list-detail.component';
import { CardDetailComponent } from './cards/card-detail/card-detail.component';
import { ReassignListsComponent } from './organization/reassign-lists/reassign-lists.component';

export const routes: Routes = [
  { path: '', redirectTo: 'trello', pathMatch: 'full' },
  { path: 'trello', component: BoardListComponent },
  { path: 'errores', component: ErrorsComponent },
  { path: 'marketing', component: MarketingComponent },
  { path: 'organizaciones/:org/miembros', component: OrganizationMembersComponent },
  { path: 'miembros/:id', component: MemberDetailComponent },
  { path: 'listas/:id', component: ListDetailComponent },
  { path: 'tarjetas/:id', component: CardDetailComponent },
  { path: 'reasign-lists', component: ReassignListsComponent },
  { path: '**', redirectTo: 'trello' }
];
