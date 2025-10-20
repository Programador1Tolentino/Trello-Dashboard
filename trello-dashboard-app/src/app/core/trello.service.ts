import { Injectable, signal } from '@angular/core';
import { catchError, forkJoin, Observable, of, tap } from 'rxjs';
import { Board } from '../models/board.model';
import { Card } from '../models/card.model';
import { List } from '../models/list.model';
import { TrelloMember } from '../models/member.model';
import { TrelloRepository } from './trello.repository';
import { Label } from '../models/label.model';
import { Checklist } from '../models/checklist.model';

@Injectable({ providedIn: 'root' })
export class TrelloService {
  private boardsSignal = signal<Board[]>([]);
  private selectedBoardIdSignal = signal<string | null>(null);
  private listsSignal = signal<List[]>([]);
  private cardsSignal = signal<Card[]>([]);
  private checklistsSignal = signal<Checklist[]>([]);
  private membersSignal = signal<TrelloMember[]>([]);
  private isLoadingSignal = signal(false);
  private organizationsSignal = signal<any[]>([]);
  private selectedOrganizationIdSignal = signal<string | null>(null);
  private organizationMembersSignal = signal<TrelloMember[]>([]);
  private selectedMemberSignal = signal<TrelloMember | null>(null);
  private selectedMemberActionsSignal = signal<any[]>([]);
  private isLoadingMemberActionsSignal = signal(false);
  private boardLabelsSignal = signal<Label[]>([]);

  constructor(private repo: TrelloRepository) {}

  // Getters
  get boards() {
    return this.boardsSignal.asReadonly();
  }

  get selectedBoardId() {
    return this.selectedBoardIdSignal.asReadonly();
  }

  get lists() {
    return this.listsSignal.asReadonly();
  }

  get cards() {
    return this.cardsSignal.asReadonly();
  }

  get checklists() {
    return this.checklistsSignal.asReadonly();
  }

  get members() {
    return this.membersSignal.asReadonly();
  }

  get isLoading() {
    return this.isLoadingSignal.asReadonly();
  }

  get organizations() {
    return this.organizationsSignal.asReadonly();
  }

  get selectedOrganizationId() {
    return this.selectedOrganizationIdSignal.asReadonly();
  }

  get organizationMembers() {
    return this.organizationMembersSignal.asReadonly();
  }

  get selectedMember() {
    return this.selectedMemberSignal.asReadonly();
  }

  get selectedMemberActions() {
    return this.selectedMemberActionsSignal.asReadonly();
  }

  get isLoadingMemberActions() {
    return this.isLoadingMemberActionsSignal.asReadonly();
  }

  get boardLabels() {
    return this.boardLabelsSignal.asReadonly();
  }

  loadBoards() {
    this.isLoadingSignal.set(true);
    this.repo.getBoards().subscribe({
      next: (boards) => this.boardsSignal.set(boards),
      error: (err) => console.error('Error loading boards:', err),
      complete: () => this.isLoadingSignal.set(false),
    });
  }

  selectBoard(boardId: string) {
    this.isLoadingSignal.set(true);
    this.selectedBoardIdSignal.set(boardId);

    forkJoin({
      lists: this.repo.getBoardLists(boardId),
      cards: this.repo.getBoardCards(boardId),
      members: this.repo.getBoardMembers(boardId),
      labels: this.repo.getBoardLabels(boardId),
      checklists: this.repo.getBoardChecklists(boardId),
    }).subscribe(({ lists, cards, members, labels, checklists }) => {
      this.membersSignal.set(members);
      this.boardLabelsSignal.set(labels);
      this.checklistsSignal.set(checklists);

      const enrichedCards = cards
        .filter((card) => {
          const list = lists.find((l) => l.id === card.idList);
          return list && !list.closed;
        })
        .map((card) => ({
          ...card,
          dateCreated: this.getCreationDateFromTrelloId(card.id),
          members: (card.idMembers || [])
            .map((id) => members.find((m) => m.id === id))
            .filter((m): m is TrelloMember => !!m),
          labels: (card.idLabels || [])
            .map((id) => labels.find((label) => label.id === id))
            .filter((l): l is Label => !!l),
          listName: lists.find((list) => list.id === card.idList)?.name || '—',
        }));

      this.cardsSignal.set(enrichedCards);
      this.updateListsFromCards(enrichedCards, lists);

      this.isLoadingSignal.set(false);
    });
  }

  private getCreationDateFromTrelloId(id: string): Date {
    const timestampHex = id.substring(0, 8);
    const timestamp = parseInt(timestampHex, 16);
    return new Date(timestamp * 1000);
  }

  private enrichMembers(memberIds: string[]): TrelloMember[] {
    return memberIds
      .map((id) => this.members().find((m) => m.id === id))
      .filter((m): m is TrelloMember => !!m);
  }

  private updateListsFromCards(
    cards: Card[] = this.cards(),
    originalLists: List[] = this.lists()
  ): void {
    const cardsByList = new Map<string, Card[]>();
    for (const card of cards) {
      if (!cardsByList.has(card.idList)) cardsByList.set(card.idList, []);
      cardsByList.get(card.idList)!.push(card);
    }

    const updatedLists = originalLists.map((list) => {
      const listCards = cardsByList.get(list.id) || [];

      const uniqueMembers = Array.from(
        new Map(
          listCards.flatMap((c) => c.members ?? []).map((m) => [m.id, m])
        ).values()
      );

      const latestActivity = listCards.reduce((latest, card) => {
        const activity = new Date(card.dateLastActivity ?? 0);
        return activity > latest ? activity : latest;
      }, new Date(0));

      const oldestCreation = listCards.reduce((earliest, card) => {
        const created = new Date(card.dateCreated ?? 0);
        return !earliest || created < earliest ? created : earliest;
      }, undefined as Date | undefined);

      return {
        ...list,
        members: uniqueMembers,
        dateLastActivity: latestActivity,
        dateCreated: oldestCreation,
      };
    });

    this.listsSignal.set(updatedLists);
  }

  addMemberToCard(cardId: string, memberId: string) {
    this.repo.addCardMember(cardId, memberId).subscribe({
      next: () => {
        const updatedCards = this.cards().map((card) => {
          if (card.id !== cardId || card.idMembers?.includes(memberId))
            return card;

          const newIds = [...(card.idMembers || []), memberId];
          return {
            ...card,
            idMembers: newIds,
            members: this.enrichMembers(newIds),
          };
        });

        this.cardsSignal.set(updatedCards);
        this.updateListsFromCards(updatedCards);
      },
      error: (err) => console.error(`❌ Error añadiendo miembro: ${err}`),
    });
  }

  removeMemberFromCard(cardId: string, memberId: string) {
    this.repo.removeCardMember(cardId, memberId).subscribe({
      next: () => {
        const updatedCards = this.cards().map((card) => {
          if (card.id !== cardId || !card.idMembers?.includes(memberId))
            return card;

          const newIds = card.idMembers.filter((id) => id !== memberId);
          return {
            ...card,
            idMembers: newIds,
            members: this.enrichMembers(newIds),
          };
        });

        this.cardsSignal.set(updatedCards);
        this.updateListsFromCards(updatedCards);
      },
      error: (err) => console.error(`❌ Error quitando miembro: ${err}`),
    });
  }

  replaceCardMembers(cardId: string, memberIds: string[]) {
    this.repo.updateCardMembers(cardId, memberIds).subscribe({
      next: () => {
        const updatedCards = this.cards().map((card) =>
          card.id === cardId
            ? {
                ...card,
                idMembers: memberIds,
                members: this.enrichMembers(memberIds),
              }
            : card
        );

        this.cardsSignal.set(updatedCards);
        this.updateListsFromCards(updatedCards);
      },
      error: (err) => console.error(`❌ Error reasignando miembros: ${err}`),
    });
  }

  loadOrganizations() {
    return this.repo
      .getOrganizations()
      .pipe(tap((orgs) => this.organizationsSignal.set(orgs)));
  }

  selectOrganization(orgId: string) {
    this.selectedOrganizationIdSignal.set(orgId);
    this.repo.getOrganizationMembers(orgId).subscribe((members) => {
      this.organizationMembersSignal.set(members);
    });
  }

  selectMember(memberId: string): Observable<any[]> {
    this.isLoadingSignal.set(true);

    const member =
      this.organizationMembers().find((m) => m.id === memberId) || null;
    this.selectedMemberSignal.set(member);

    return this.repo.getMemberActions(memberId).pipe(
      tap((actions) => {
        this.selectedMemberActionsSignal.set(actions ?? []);
        this.isLoadingSignal.set(false);
      }),
      catchError((err) => {
        console.error('Error cargando acciones del miembro', err);
        this.selectedMemberActionsSignal.set([]);
        this.isLoadingSignal.set(false);
        return of([]);
      })
    );
  }

  reassignLists(fromMemberId: string, toMemberIds: string[]) {
    const cardsToUpdate = this.cards().filter((card) =>
      card.members?.some((m) => m.id === fromMemberId)
    );

    if (cardsToUpdate.length === 0 || toMemberIds.length === 0) return;

    let i = 0;

    for (const card of cardsToUpdate) {
      const newId = toMemberIds[i % toMemberIds.length];
      i++;

      const newMembers = (card.idMembers ?? []).filter(
        (id) => id !== fromMemberId
      );
      newMembers.push(newId);

      this.replaceCardMembers(card.id, newMembers);
    }
  }
}
