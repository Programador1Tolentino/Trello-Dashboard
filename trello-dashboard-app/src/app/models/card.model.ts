import { Label } from "./label.model";
import { TrelloMember } from "./member.model";

export interface Card {
  id: string;
  name: string;
  idList: string;
  idMembers?: string[];     // Original de la API
  idLabels?: string[];      // Original de la API
  dateLastActivity?: Date;
  dateCreated?: Date;
  members?: TrelloMember[]; // Enriquecido localmente
  desc: string;
  labels?: Label[];         // Enriquecido localmente
  shortUrl: string;
  listName?: string;       // Enriquecido localmente
}
