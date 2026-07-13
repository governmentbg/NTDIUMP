"use client";

import { useToastContext } from '../contexts/ToastContext';

export interface ToastMethods {
  success: (message: string, description?: string) => void;
  error: (message: string, description?: string) => void;
  warning: (message: string, description?: string) => void;
  info: (message: string, description?: string) => void;
}

export function useToast(): ToastMethods {
  const context = useToastContext();
  return context;
}
