export const INITIAL_PROJECT_COUNT = 4;

const HOME_RETURN_KEY = "portfolio:home-return";

export type HomeReturnPosition = {
  scrollY: number;
  projectsExpanded: boolean;
};

export function getVisibleProjects<T>(items: T[], expanded: boolean): T[] {
  return expanded ? items : items.slice(0, INITIAL_PROJECT_COUNT);
}

export function saveHomeReturn(position: HomeReturnPosition) {
  try {
    sessionStorage.setItem(HOME_RETURN_KEY, JSON.stringify(position));
  } catch {
    // Navigation still works when storage is unavailable; only position memory is skipped.
  }
}

export function consumeHomeReturn(): HomeReturnPosition | null {
  try {
    const value = sessionStorage.getItem(HOME_RETURN_KEY);
    sessionStorage.removeItem(HOME_RETURN_KEY);
    if (!value) return null;
    const parsed = JSON.parse(value) as Partial<HomeReturnPosition>;
    if (
      typeof parsed.scrollY !== "number" ||
      !Number.isFinite(parsed.scrollY) ||
      parsed.scrollY < 0
    )
      return null;
    return {
      scrollY: parsed.scrollY,
      projectsExpanded: parsed.projectsExpanded === true,
    };
  } catch {
    return null;
  }
}
