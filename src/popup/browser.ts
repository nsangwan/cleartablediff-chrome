declare const __FIREFOX__: boolean;
declare const browser: Pick<typeof chrome, "storage" | "tabs" | "scripting">;
export const extension = __FIREFOX__ ? browser : chrome;
