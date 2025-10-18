
"use client";

const PASSWORD_KEY = 'app-access-password';

// Função para obter a senha do localStorage
export function getPassword(): string {
  if (typeof window !== 'undefined') {
    return localStorage.getItem(PASSWORD_KEY) || 'sabioselvagem';
  }
  return 'sabioselvagem';
}

// Função para definir a senha no localStorage
export function setPassword(newPassword: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(PASSWORD_KEY, newPassword);
  }
}
