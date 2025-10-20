import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../enviroments/enviroment';
import { Board } from '../models/board.model';
import { Card } from '../models/card.model';
import { List } from '../models/list.model';
import { TrelloMember } from '../models/member.model';
import { Label } from '../models/label.model';
import { TrelloAction } from '../models/action.model';
import { Checklist } from '../models/checklist.model';

@Injectable({ providedIn: 'root' })
export class TrelloRepository {
  private readonly baseUrl = environment.trello.baseUrl;
  private readonly apiKey = environment.trello.apiKey;
  private readonly token = environment.trello.token;

  constructor(private http: HttpClient) {}

  private authParams(extra?: Record<string, string>): HttpParams {
    let params = new HttpParams()
      .set('key', this.apiKey)
      .set('token', this.token);
    if (extra) {
      Object.entries(extra).forEach(([k, v]) => {
        params = params.set(k, v);
      });
    }
    return params;
  }

  getBoards(): Observable<Board[]> {
    return this.http.get<Board[]>(`${this.baseUrl}/members/me/boards`, {
      params: this.authParams(),
    });
  }

  getBoardLists(boardId: string): Observable<List[]> {
    return this.http.get<List[]>(`${this.baseUrl}/boards/${boardId}/lists`, {
      params: this.authParams({ filter: 'open' }),
    });
  }

  getBoardCards(boardId: string): Observable<Card[]> {
    return this.http.get<Card[]>(`${this.baseUrl}/boards/${boardId}/cards`, {
      params: this.authParams({
        filter: 'open',
        fields: 'name,desc,idList,idMembers,dateLastActivity,idLabels',
      }),
    });
  }

  getBoardMembers(boardId: string): Observable<TrelloMember[]> {
    return this.http.get<TrelloMember[]>(
      `${this.baseUrl}/boards/${boardId}/members`,
      {
        params: this.authParams({
          fields: 'fullName,initials,avatarUrl,avatarHash',
        }),
      }
    );
  }

  updateCardMembers(cardId: string, memberIds: string[]) {
    const params = this.authParams().set('value', memberIds.join(','));
    return this.http.put(
      `${this.baseUrl}/cards/${cardId}/idMembers`,
      {},
      { params }
    );
  }

  addCardMember(cardId: string, memberId: string) {
    return this.http.post(
      `${this.baseUrl}/cards/${cardId}/idMembers`,
      {},
      {
        params: this.authParams({ value: memberId }),
      }
    );
  }

  removeCardMember(cardId: string, memberId: string) {
    return this.http.delete(
      `${this.baseUrl}/cards/${cardId}/idMembers/${memberId}`,
      {
        params: this.authParams(),
      }
    );
  }

  getOrganizations() {
    return this.http.get<any[]>(`${this.baseUrl}/members/me/organizations`, {
      params: this.authParams(),
    });
  }

  getOrganizationMembers(orgId: string) {
    return this.http.get<TrelloMember[]>(
      `${this.baseUrl}/organizations/${orgId}/members`,
      {
        params: this.authParams({
          fields: 'fullName,initials,username,avatarUrl,avatarHash',
        }),
      }
    );
  }

  getMemberActions(memberId: string) {
    const since = new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString();
    return this.http.get<any[]>(`${this.baseUrl}/members/${memberId}/actions`, {
      params: this.authParams({ since }),
    });
  }

  getCardChecklists(cardId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/cards/${cardId}/checklists`, {
      params: this.authParams(),
    });
  }

  getList(listId: string): Observable<List> {
    return this.http.get<List>(`${this.baseUrl}/lists/${listId}`, {
      params: this.authParams(),
    });
  }

  getCardsInList(listId: string): Observable<Card[]> {
    return this.http.get<Card[]>(`${this.baseUrl}/lists/${listId}/cards`, {
      params: this.authParams({
        fields: 'name,desc,idList,idMembers,dateLastActivity,idLabels',
      }),
    });
  }

  getBoardLabels(boardId: string): Observable<Label[]> {
    return this.http.get<Label[]>(`${this.baseUrl}/boards/${boardId}/labels`, {
      params: this.authParams(),
    });
  }

  getCard(cardId: string): Observable<Card> {
    return this.http.get<Card>(`${this.baseUrl}/cards/${cardId}`, {
      params: this.authParams({
        fields: 'name,desc,idList,idMembers,idLabels,dateLastActivity,shortUrl',
      }),
    });
  }

  getCardActions(cardId: string): Observable<TrelloAction[]> {
    return this.http.get<TrelloAction[]>(`${this.baseUrl}/cards/${cardId}/actions`, {
      params: this.authParams({ filter: 'commentCard' })
    });
  }

  getBoardChecklists(boardId: string): Observable<Checklist[]> {
    return this.http.get<Checklist[]>(`${this.baseUrl}/boards/${boardId}/checklists`, {
      params: this.authParams()
    });
  }
}
