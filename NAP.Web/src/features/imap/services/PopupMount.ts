"use client";

type OnMountChange = () => void;

const mounts = new Map<string, HTMLElement>();
let onMountChange: OnMountChange | null = null;

export function registerPopupMountChangeListener(fn: OnMountChange | null) {
  onMountChange = fn;
};

export function setPopupMountForKey(key: string, el: HTMLElement) {
  mounts.set(key, el);
  onMountChange?.();
};

export function getPopupMountForKey(key: string) {
    const el = mounts.get(key) ?? null;
    return el;
};

export function clearPopupMounts() {
  mounts?.clear();
  onMountChange?.();
};