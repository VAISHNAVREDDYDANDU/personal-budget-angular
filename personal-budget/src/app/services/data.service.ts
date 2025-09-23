import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { shareReplay, tap } from 'rxjs/operators';

export interface BudgetItem {
  title: string;
  budget: number | string;
}

export interface BudgetResponse {
  myBudget: BudgetItem[];
}

@Injectable({ providedIn: 'root' })
export class DataService {
  private cache: BudgetResponse | null = null;
  private inflight$?: Observable<BudgetResponse>;

  constructor(private http: HttpClient) {}

  getBudget(): Observable<BudgetResponse> {
    if (this.cache) {
      return of(this.cache);
    }
    if (!this.inflight$) {
      this.inflight$ = this.http
        .get<BudgetResponse>('http://localhost:3000/budget')
        .pipe(
          tap((data) => (this.cache = data)),
          shareReplay(1)
        );
    }
    return this.inflight$;
  }
}


