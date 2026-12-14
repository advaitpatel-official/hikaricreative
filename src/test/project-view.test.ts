import { beforeEach, describe, expect, it } from "vitest";

import { projects } from "@/data/projects";
import {
  consumeHomeReturn,
  getVisibleProjects,
  saveHomeReturn,
} from "@/lib/project-view";

describe("project gallery", () => {
  it("starts with the initial 2x2 four projects and reveals all eight for a 2x4 grid", () => {
    expect(
      getVisibleProjects(projects, false).map((project) => project.slug),
    ).toEqual(["cellwise", "lots", "mba", "taler"]);
    expect(getVisibleProjects(projects, true)).toHaveLength(8);
    expect(getVisibleProjects(projects, true)).toEqual(projects);
  });
});

describe("home return position", () => {
  beforeEach(() => sessionStorage.clear());

  it("restores the exact saved scroll offset and expanded gallery once", () => {
    saveHomeReturn({ scrollY: 1284.5, projectsExpanded: true });

    expect(consumeHomeReturn()).toEqual({
      scrollY: 1284.5,
      projectsExpanded: true,
    });
    expect(consumeHomeReturn()).toBeNull();
  });
});
