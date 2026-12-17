import { describe, expect, it } from "vitest";

import { splitPeople } from "../src/lib/people-links";

const JP = { name: "JP", url: "https://www.linkedin.com/in/example/" };

describe("splitPeople", () => {
  it("links a collaborator's name in a sentence", () => {
    expect(splitPeople("JP and I wrote the code.", [JP])).toEqual([{ name: "JP", url: JP.url }, " and I wrote the code."]);
    expect(splitPeople("Eu e o JP escrevemos o código.", [JP])).toEqual(["Eu e o ", { name: "JP", url: JP.url }, " escrevemos o código."]);
  });

  it("matches whole words only", () => {
    expect(splitPeople("A JPEG and JPs.", [JP])).toEqual(["A JPEG and JPs."]);
  });

  it("leaves people without a profile as plain text", () => {
    expect(splitPeople("JP added it.", [{ name: "JP" }])).toEqual(["JP added it."]);
    expect(splitPeople("JP added it.", [])).toEqual(["JP added it."]);
  });
});
