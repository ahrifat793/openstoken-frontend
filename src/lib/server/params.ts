import 'server-only';

/** Reads the part of the address after "?". Anyone can write there, so what is wrong is left out. */

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type Value = string | string[] | undefined;

export function searchText(value: Value) {
    return typeof value === 'string' ? value.trim().slice(0, 100) : '';
}

export function oneOf<T extends string>(value: Value, options: readonly T[]): T | undefined {
    return options.find((option) => option === value);
}

/** The id of a row, or undefined */
export function rowId(value: Value) {
    return typeof value === 'string' && /^[1-9]\d{0,14}$/.test(value) ? Number(value) : undefined;
}

export function pageNumber(value: Value) {
    return Math.min(rowId(value) ?? 1, 1_000_000);
}
