export interface Opened { program: string; id: string }
export const recallId = (): string => '';
export const rememberId = (_id: string): void => {};
export const recallOpened = (): Opened[] => [];
export const rememberOpened = (_opened: Opened): void => {};
export const forgetOpened = (): void => {};
