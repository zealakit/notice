import { createRegionController, createToastStore } from "../../dist/index.js";
import type { RegionDeps, ToastRegionOptions } from "../../dist/index.js";

export type Harness = ReturnType<typeof setup>;

/** A mounted region + list over a fresh store, with helpers for toast roots. */
export function setup(
  options: ToastRegionOptions = {},
  deps: RegionDeps = {},
  { mount = true }: { mount?: boolean } = {},
) {
  const store = createToastStore<string>({ duration: 1000 });
  const controller = createRegionController(
    { store: store as never, ...options },
    { announce: () => {}, ...deps },
  );
  const region = document.createElement("section");
  const list = document.createElement("ol");
  region.append(list);
  document.body.append(region);
  controller.getListProps().ref?.(list);
  if (mount) {
    controller.getRegionProps().ref?.(region);
  }

  /** Render a toast root `<li tabindex=0>` and register it. */
  function toastEl(id: string): HTMLElement {
    const element = document.createElement("li");
    element.tabIndex = 0;
    list.append(element);
    controller.registerToast(id, element);
    return element;
  }

  return { store, controller, region, list, toastEl };
}
