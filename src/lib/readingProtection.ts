export function isEditingTarget(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && !!target.closest('input,textarea,[contenteditable="true"]');
}
export function blockReadingShortcut(key: string, modified: boolean, editing: boolean): boolean {
  return modified && (['p', 's'].includes(key.toLowerCase()) || (!editing && key.toLowerCase() === 'a'));
}
