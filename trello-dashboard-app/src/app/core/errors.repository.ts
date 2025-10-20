// core/errors.repository.ts
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { map, of } from 'rxjs';
import { ErrorLog } from '../models/error.model';

@Injectable({ providedIn: 'root' })
export class ErrorRepository {
  private readonly url = 'https://script.google.com/macros/s/AKfycbyIKQn6iksay2UHL50igAcfU_NLJc_6y79RDdUIzLnWya-w1NhAccQlGQ/exec?API=read&sheetID=1u6Kl1_OXIhW_YtOpB-1-FZoTsahjKUZdSsnt0DLODBI&sheetname=errores&TOKEN=KAS3dek0qkl29idcsdjo45z';

  constructor(private http: HttpClient) {}

  getErrores() {
    return this.http.get<any[]>(this.url).pipe(
      map((response) => {
        const headers = response[2]; // ['robot','fecha','level'...]
        const rows = response.slice(3);

        return rows
          .filter((row: any[]) => row.length > 1)
          .map((row: any[]) =>
            headers.reduce((obj: any, key: string, i: number) => {
              obj[this.camelCase(key)] = row[i];
              return obj;
            }, {} as ErrorLog)
          );
      })
    );
  }

  private camelCase(str: string): string {
    return str
      .toLowerCase()
      .replace(/[\s_-](.)/g, (_, g) => g.toUpperCase())
      .replace(/[\s_-]/g, '');
  }
}
