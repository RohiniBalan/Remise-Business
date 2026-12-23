// Per-store "which categories do I use" setting (mirrors web
// client/app/utils/hiddenCategories.ts).
// The owner unchecks categories on the Categories screen; those names are
// saved on their store (store.hiddenCategories) and filtered out of the
// owner's own product category pickers. Empty list = everything visible.
//
// Stores registered from now on also carry store.enabledCategories (the
// ticked categories, starting with only the category chosen at registration).
// When present it wins: anything not in it counts as hidden. It rides on the
// shared list as `.enabled` so every existing caller keeps working unchanged.
//
// Dashboard contexts call setHiddenCategories(store.hiddenCategories) after
// loading the store; pickers read it with useHiddenCategories().

import { useState, useSyncExternalStore } from 'react';
import { Alert } from 'react-native';
import { storeApi } from '../api/storeApi';
import { useTranslation } from '../i18n';

export type CategoryVisibility = string[] & { enabled?: string[] };

let hidden: CategoryVisibility = [];
const listeners = new Set<() => void>();

const cleanList = (list: unknown): string[] | null =>
  Array.isArray(list) ? list.filter((c): c is string => typeof c === 'string' && !!c.trim()) : null;

const norm = (s: string) => s.trim().toLowerCase();

export function setHiddenCategories(list: unknown, enabledList?: unknown) {
  const next = (cleanList(list) ?? []) as CategoryVisibility;
  const enabled = cleanList(enabledList);
  if (enabled && enabled.length > 0) next.enabled = enabled;
  hidden = next;
  listeners.forEach((l) => l());
}

export function getHiddenCategories(): CategoryVisibility {
  return hidden;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function useHiddenCategories(): CategoryVisibility {
  return useSyncExternalStore(subscribe, getHiddenCategories, getHiddenCategories);
}

export function isCategoryHidden(name: string | undefined | null, hiddenList: string[]): boolean {
  if (!name) return false;
  const n = norm(name);
  const enabled = (hiddenList as CategoryVisibility).enabled;
  if (enabled) return !enabled.some((e) => norm(e) === n);
  if (hiddenList.length === 0) return false;
  return hiddenList.some((h) => norm(h) === n);
}

/**
 * Drop hidden categories from a picker list. `keep` names (e.g. the category
 * a product already has) always stay so an existing value never disappears.
 */
export function filterVisibleCategories<T>(
  items: T[],
  hiddenList: string[],
  getName: (item: T) => string | undefined | null = (i: any) => (typeof i === 'string' ? i : i?.name),
  keep: (string | undefined | null)[] = [],
): T[] {
  const enabled = (hiddenList as CategoryVisibility).enabled;
  if (!enabled && hiddenList.length === 0) return items;
  const keepSet = new Set(keep.filter(Boolean).map((k) => norm(String(k))));
  const visible = items.filter((item) => {
    const name = getName(item);
    if (name && keepSet.has(norm(name))) return true;
    return !isCategoryHidden(name, hiddenList);
  });
  // Never leave a picker empty (e.g. the ticked names no longer exist).
  return enabled && visible.length === 0 ? items : visible;
}

/**
 * Checkbox handler for the Categories screen. Optimistic update, saved to the
 * store, rolled back on failure. At least one category must stay checked.
 */
export function useCategoryVisibilityToggle() {
  const hiddenList = useHiddenCategories();
  const { t } = useTranslation();
  const [savingName, setSavingName] = useState<string | null>(null);

  const toggle = async (name: string, allNames: string[]) => {
    if (savingName) return;
    const prev = getHiddenCategories();
    // Always save as a tick-list (allow-list) from here on; hiddenCategories
    // is kept in step for older app builds that only read the deny-list.
    const ticked = allNames.filter((n) => !isCategoryHidden(n, prev));
    let nextEnabled: string[];
    if (isCategoryHidden(name, prev)) {
      nextEnabled = [...ticked, name];
    } else {
      if (ticked.length <= 1) {
        Alert.alert(t('store.keepOneCategoryChecked') || 'Keep at least one category ticked.');
        return;
      }
      nextEnabled = ticked.filter((n) => norm(n) !== norm(name));
    }
    const next = allNames.filter((n) => !nextEnabled.some((e) => norm(e) === norm(n)));
    setHiddenCategories(next, nextEnabled);
    setSavingName(name);
    try {
      await storeApi.updateHiddenCategories(next, nextEnabled);
    } catch {
      setHiddenCategories(prev, prev.enabled);
      Alert.alert(t('common.error') || 'Error', t('store.categoryVisibilitySaveFailed') || 'Could not save your category selection. Please try again.');
    } finally {
      setSavingName(null);
    }
  };

  return { hiddenList, toggle, savingName };
}
