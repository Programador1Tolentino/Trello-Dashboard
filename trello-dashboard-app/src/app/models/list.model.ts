import { TrelloMember } from "./member.model";

export interface List {
  id: string;
  name: string;
  closed: boolean;
  idBoard: string;
  pos: number;
  dateCreated?: Date;
  dateLastActivity?: Date;
  members?: TrelloMember[];
}
