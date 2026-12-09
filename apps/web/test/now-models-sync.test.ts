import { ModelsInUse } from "@workspace/content";
import { describe, expect, it } from "vitest";
import { parse } from "yaml";

import { mergeModels, modelNames, rankActivity, rankedModels } from "../src/lib/now-models-sync";

const row = (model: string, prompt: number, completion: number) => ({
  date: "2026-12-01",
  model,
  model_permaslug: `${model}-2026-01-01`,
  endpoint_id: "e",
  provider_name: "P",
  usage: 1.23,
  requests: 3,
  prompt_tokens: prompt,
  completion_tokens: completion,
  reasoning_tokens: 0,
});

const activity = {
  data: [
    row("anthropic/claude-sonnet-4.6", 900, 100),
    row("qwen/qwen4-35b-a3b", 5000, 0),
    row("openai/gpt-5", 10, 10),
    row("anthropic/claude-sonnet-4.6", 2000, 0),
    row("deepseek/deepseek-v4:free", 400, 400),
    row("google/gemini-3-pro", 50, 50),
    row("meta/llama-5", 30, 30),
    { model: "", prompt_tokens: 99999 },
    { nonsense: true },
  ],
};

const catalog = {
  data: [
    { id: "anthropic/claude-sonnet-4.6", name: "Anthropic: Claude Sonnet 4.6" },
    { id: "qwen/qwen4-35b-a3b", name: "Qwen: Qwen4 35B A3B" },
    { id: "deepseek/deepseek-v4", name: "DeepSeek: DeepSeek V4" },
  ],
};

const FILE = `# Header comment, kept as written.
updatedAt: 2026-12-09
items:
  # The owner's own pick.
  - name: Qwen4-35B-A3B
    url: https://huggingface.co/Qwen/Qwen4-35B-A3B
    runs: [vllm]
    source: manual
  - name: Old Model
    url: https://openrouter.ai/old/model
    runs: [openrouter]
    source: openrouter
`;

describe("OpenRouter activity", () => {
  it("ranks models by prompt plus completion tokens, folding variants and skipping bad rows", () => {
    expect(rankActivity(activity)).toEqual([
      "qwen/qwen4-35b-a3b",
      "anthropic/claude-sonnet-4.6",
      "deepseek/deepseek-v4",
      "google/gemini-3-pro",
      "meta/llama-5",
    ]);
    expect(rankActivity(activity, 2)).toHaveLength(2);
    expect(rankActivity({})).toEqual([]);
    expect(rankActivity(null)).toEqual([]);
  });

  it("names models from the catalog without the vendor prefix, or by their slug", () => {
    const names = modelNames(catalog);
    expect(names.get("anthropic/claude-sonnet-4.6")).toBe("Claude Sonnet 4.6");
    expect(rankedModels(["anthropic/claude-sonnet-4.6", "meta/llama-5"], names)).toEqual([
      { id: "anthropic/claude-sonnet-4.6", name: "Claude Sonnet 4.6", url: "https://openrouter.ai/anthropic/claude-sonnet-4.6" },
      { id: "meta/llama-5", name: "llama-5", url: "https://openrouter.ai/meta/llama-5" },
    ]);
  });
});

describe("mergeModels", () => {
  const ranked = rankedModels(rankActivity(activity, 3), modelNames(catalog));

  it("keeps manual items, replaces the bot's and skips models already listed by hand", () => {
    const { text, changed } = mergeModels(FILE, ranked, "2026-12-14");
    expect(changed).toBe(true);
    expect(text.startsWith("# Header comment, kept as written.\n")).toBe(true);
    expect(text).toContain("# The owner's own pick.");
    const data = ModelsInUse.parse(parse(text));
    expect(data.updatedAt).toBe("2026-12-14");
    expect(data.items.map((item) => [item.name, item.source, item.runs])).toEqual([
      ["Qwen4-35B-A3B", "manual", ["vllm"]],
      ["Claude Sonnet 4.6", "openrouter", ["openrouter"]],
      ["DeepSeek V4", "openrouter", ["openrouter"]],
    ]);
    expect(text).not.toMatch(/token|usage|\$/i);
  });

  it("leaves the file and its date alone when nothing changed", () => {
    const once = mergeModels(FILE, ranked, "2026-12-14").text;
    const again = mergeModels(once, ranked, "2026-12-21");
    expect(again.changed).toBe(false);
    expect(parse(again.text)).toMatchObject({ updatedAt: "2026-12-14" });
  });
});
