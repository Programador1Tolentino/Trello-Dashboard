import { TrelloMember } from './member.model';

export interface TrelloAction {
  id: string;
  idMemberCreator: string;
  type: string; // e.g. "commentCard", "updateCard", etc.
  date: string; // ISO 8601
  memberCreator: TrelloMember;
  data: {
    text?: string; // para commentCard
    card?: {
      id: string;
      name: string;
    };
    list?: {
      id: string;
      name: string;
    };
    board?: {
      id: string;
      name: string;
      shortLink: string;
    };
    [key: string]: any; // para capturar otros posibles campos
  };
}
