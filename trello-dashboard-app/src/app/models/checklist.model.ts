export interface ChecklistItem {
    id: string;
    name: string;
    state: 'complete' | 'incomplete';
  }
  
  export interface Checklist {
    id: string;
    idBoard: string;
    idCard: string;
    name: string;
    checkItems: ChecklistItem[];
  }
  