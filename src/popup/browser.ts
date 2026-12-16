// The build target selects the promise-based extension API for each browser.
declare const __FIREFOX__: boolean;
declare const browser: Pick<typeof chrome, "storage" | "tabs" | "scripting"> & {
  permissions: {
    request(options: { data_collection: string[] }): Promise<boolean>;
  };
};

export const extension = __FIREFOX__ ? browser : chrome;

export function requestActivationConsent() {
  if (!__FIREFOX__) return true;
  return browser.permissions.request({
    data_collection: ["authenticationInfo"],
  });
}
