// No conflict resolution (unlike tailwind-merge): don't pass two classes for the same property.
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
