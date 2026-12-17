import { describe, expect, it } from "vitest";

import en from "../messages/en-us.json";
import pt from "../messages/pt-br.json";
import { SUGGESTION_KEYS } from "../src/features/ask/suggestions";

type Messages = typeof en;

/**
 * Every question the site puts in the visitor's mouth: the sample questions,
 * the page and case-study prefills and the inputs' placeholders. A visitor
 * asks about Victor ("O que o Victor fez?", "O que você fez?"), never "what
 * did I do?" (owner, 2026-12-17).
 */
function prefilled(messages: Messages): Record<string, string> {
  return {
    ...Object.fromEntries(SUGGESTION_KEYS.map((key) => [`Ask.suggestions.${key}`, messages.Ask.suggestions[key]])),
    "Ask.placeholder": messages.Ask.placeholder,
    "Ask.pageSuggestion.project": messages.Ask.pageSuggestion.project,
    "Ask.pageSuggestion.career": messages.Ask.pageSuggestion.career,
    "Home.askPlaceholder": messages.Home.askPlaceholder,
    "Home.caseStudies.askQuestion": messages.Home.caseStudies.askQuestion,
  };
}

const LOCALES = [
  // The owner's own voice: "eu", "meu", and the verbs only "eu" takes.
  { locale: "pt-br", messages: pt, ownerVoice: /(?<!\p{L})(?:eu|meu|minha|meus|minhas|mim|fiz|construí|tenho|uso|trabalho)(?!\p{L})/iu },
  { locale: "en-us", messages: en, ownerVoice: /\b(?:I|I'm|I've|my|me|mine)\b/u },
] as const;

describe("prefilled chat questions", () => {
  for (const { locale, messages, ownerVoice } of LOCALES) {
    it(`are asked as a visitor would in ${locale}`, () => {
      for (const [key, question] of Object.entries(prefilled(messages))) {
        expect(question, key).not.toMatch(ownerVoice);
      }
    });

    it(`name Victor or talk to him in ${locale}`, () => {
      const owner = locale === "pt-br" ? /(?<!\p{L})(?:Victor|você)(?!\p{L})/u : /\b(?:Victor|you)\b/u;
      for (const [key, question] of Object.entries(prefilled(messages))) {
        // "What problem does {title} solve?" is about the page, not the person.
        if (key === "Ask.pageSuggestion.project") continue;
        expect(question, key).toMatch(owner);
      }
    });
  }

  it("asks what Victor built in a case study, in both languages", () => {
    expect(pt.Home.caseStudies.askQuestion.replace("{title}", "Inscrições vs Editais")).toBe(
      "O que o Victor fez em Inscrições vs Editais?"
    );
    expect(en.Home.caseStudies.askQuestion.replace("{title}", "Inscrições vs Editais")).toBe(
      "What did Victor build in Inscrições vs Editais?"
    );
  });
});
