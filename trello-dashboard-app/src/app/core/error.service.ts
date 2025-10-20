// core/error.service.ts
import { Injectable, signal } from '@angular/core';
import { ErrorRepository } from './errors.repository';
import { ErrorLog } from '../models/error.model';

@Injectable({ providedIn: 'root' })
export class ErrorService {
  private erroresSignal = signal<ErrorLog[]>([]);
  private isLoadingSignal = signal<boolean>(false);

  constructor(private repo: ErrorRepository) {}

  // 👀 Getters tipo readonly
  get errores() {
    return this.erroresSignal.asReadonly();
  }

  get isLoading() {
    return this.isLoadingSignal.asReadonly();
  }

  // 📥 Método para cargar los errores desde el repositorio
  loadErrores() {
    this.isLoadingSignal.set(true);
    this.repo.getErrores().subscribe({
      next: (data) => this.erroresSignal.set(data),
      error: (err) => console.error('❌ Error al cargar errores:', err),
      complete: () => this.isLoadingSignal.set(false),
    });
  }

  // 👉 Método para limpiar si lo necesitas
  clear() {
    this.erroresSignal.set([]);
  }
}
