import type { Locale } from "@/i18n/routing";

/**
 * The three case studies on the home page (design gen-005, an experiment).
 *
 * The owner chose "result first + short STAR" on 2026-12-16: the card shows one
 * result line with a number, and a disclosure tells the story as Situation,
 * Task, Action and Result, one short sentence each, in the first person.
 *
 * Every line is drawn from the project's own entry in
 * `content/projects/<id>.yaml` (summary, hook, proof, description, or the
 * owner's words quoted in its source comments), cited field by field, and
 * shortened by omission only. A line with no source is left out and listed
 * for the owner in the pull request. The long story stays on the project page.
 * If the direction is adopted, these move into the project schema for the
 * owner to review.
 */

type Text = Record<"en-us" | "pt-br", string>;
type List = Record<"en-us" | "pt-br", string[]>;

export interface DiagramNode {
  id: string;
  label: Text;
  detail: Text;
}

export interface DiagramStage {
  id: "data" | "model" | "evaluation";
  nodes: DiagramNode[];
}

export interface Star {
  situation: Text;
  task: Text;
  action: Text;
  result: Text;
}

/**
 * The "touch of declarative": a short, verbatim excerpt of the configuration
 * that describes the system, copied from a source I can publish (a public
 * repository or this site's content), never written for the page. A case study
 * without such a source has no excerpt.
 */
export interface ConfigExcerptData {
  /** The file the excerpt is from, as shown above it. */
  file: string;
  /** Where the file lives, linked from the caption. */
  source: string;
  /** The lines, verbatim. */
  code: string;
}

export interface HomeCaseStudy {
  /** The project id: links to /projects/<id>. */
  project: string;
  /** The card's one line: the result, with a number the content states. */
  result: Text;
  /** Situation, Task, Action, Result: one short sentence each. */
  star: Star;
  /** What is checked, for /evals (the project's own sentences). */
  measured?: List;
  /** A real configuration excerpt of the system, when one can be published. */
  config?: ConfigExcerptData;
  /** The interactive system diagram, built from the project's architecture diagram. */
  diagram?: DiagramStage[];
}

export const HOME_CASE_STUDIES: readonly HomeCaseStudy[] = [
  {
    // content/projects/inscricoes-vs-editais.yaml
    project: "inscricoes-vs-editais",
    // proof ("241 tests on FAI's side · nightly check against the committee's decision"); summary
    result: {
      "en-us": "One spreadsheet per call · 241 tests · checked every night against the committee's decision",
      "pt-br": "Uma planilha por edital · 241 testes · conferida toda noite com a decisão da comissão",
    },
    star: {
      // summary
      situation: {
        "en-us": "FAI·UFSCar's People Management team checks every application against its own call.",
        "pt-br": "A Gestão de Pessoas da FAI·UFSCar confere cada inscrição com o próprio edital.",
      },
      // the owner, 2026-11-25 (source comment): "to make the analysis easier, always with human review"
      task: {
        "en-us": "Make that analysis easier, always with human review.",
        "pt-br": "Facilitar essa análise, sempre com revisão humana.",
      },
      // description, sentences 1 and 5
      action: {
        "en-us":
          "João Pedro da Silva and I wrote the code around a WebSensors pipeline: a model scores each candidate against the call, and the code checks its literal excerpts.",
        "pt-br":
          "Eu e o João Pedro da Silva escrevemos o código em volta de um pipeline do WebSensors: um modelo avalia cada candidato pelo edital, e o código confere os trechos literais.",
      },
      // description, sentences 7 and 8
      result: {
        "en-us": "The committee gets one spreadsheet per call and decides; finished calls are compared with its decision every night.",
        "pt-br": "A comissão recebe uma planilha por edital e decide; toda noite os editais finalizados são comparados com a decisão dela.",
      },
    },
    measured: {
      "en-us": [
        "Every night finished calls are compared with the committee's official decision, and a daily email and Grafana dashboards follow each call's schedule.",
        "241 tests on FAI's side.",
      ],
      "pt-br": [
        "Toda noite os editais finalizados são comparados com a decisão oficial da comissão, e um e-mail diário e os painéis do Grafana acompanham o cronograma de cada edital.",
        "241 testes da FAI.",
      ],
    },
    diagram: [
      {
        id: "data",
        nodes: [
          {
            id: "applications",
            label: { "en-us": "Applications", "pt-br": "Inscrições" },
            detail: {
              "en-us":
                "Applications sent through Google Forms land in one Google Drive folder per call; a trigger every 10 minutes waits for each candidate's attachments and tells copies apart.",
              "pt-br":
                "As inscrições do Google Forms caem numa pasta do Google Drive por edital; um gatilho a cada 10 minutos espera os anexos de cada candidato e separa as cópias.",
            },
          },
          {
            id: "pipeline",
            label: { "en-us": "Documents read", "pt-br": "Documentos lidos" },
            detail: {
              "en-us": "The WebSensors (ICMC-USP) pipeline reads and classifies the documents, on the GPU outside office hours.",
              "pt-br": "O pipeline do WebSensors (ICMC-USP) lê e classifica os documentos, na GPU fora do expediente.",
            },
          },
        ],
      },
      {
        id: "model",
        nodes: [
          {
            id: "score",
            label: { "en-us": "Score against the call", "pt-br": "Score contra o edital" },
            detail: {
              "en-us": "A score reads the requirements and criteria from the call and checks literal excerpts.",
              "pt-br": "Um score lê os requisitos e critérios do edital e confere trechos literais.",
            },
          },
          {
            id: "rules",
            label: { "en-us": "Rules in shadow", "pt-br": "Regras em sombra" },
            detail: {
              "en-us": "The team's own rules run in shadow.",
              "pt-br": "As regras da própria equipe rodam em sombra.",
            },
          },
        ],
      },
      {
        id: "evaluation",
        nodes: [
          {
            id: "committee",
            label: { "en-us": "The committee decides", "pt-br": "A comissão decide" },
            detail: {
              "en-us": "One spreadsheet per call, by the call's stages, goes to the committee, which decides.",
              "pt-br": "Uma planilha por edital, pelas etapas do edital, vai para a comissão, que decide.",
            },
          },
          {
            id: "nightly",
            label: { "en-us": "Nightly comparison", "pt-br": "Comparação noturna" },
            detail: {
              "en-us": "A nightly comparison with the official decision, a daily email and Grafana dashboards.",
              "pt-br": "A comparação noturna com a decisão oficial, um e-mail diário e os painéis do Grafana.",
            },
          },
        ],
      },
    ],
  },
  {
    // content/projects/comprovantes-pre-check.yaml
    project: "comprovantes-pre-check",
    // description, last sentences; proof ("~240 commits · ~280 tests · evals · 32 logged decisions")
    result: {
      "en-us": "5 forms covered · ~280 tests · 32 logged decisions",
      "pt-br": "5 formulários cobertos · ~280 testes · 32 decisões registradas",
    },
    star: {
      // summary
      situation: {
        "en-us": "Project expense forms reach the staff review with receipts that can be unreadable or wrong.",
        "pt-br": "Os formulários de despesa dos projetos chegam à análise da equipe com comprovantes que podem estar ilegíveis ou errados.",
      },
      // summary; description, sentence 1
      task: {
        "en-us": "Send those documents back early, and never block a submission: people decide.",
        "pt-br": "Devolver esses documentos cedo, sem nunca barrar um envio: quem decide são as pessoas.",
      },
      // hook; description, sentence 3
      action: {
        "en-us": "Rules set a confidence band, and a local vision model rereads image pages and can only lower it.",
        "pt-br": "Regras dão uma faixa de confiança, e um modelo de visão local relê as páginas de imagem e só pode rebaixá-la.",
      },
      // description, sentences 6 and 7
      result: {
        "en-us": "It covers five forms, from travel reports to purchase requests, with evals that put false rejections first.",
        "pt-br": "Cobre cinco formulários, do relatório de viagem à solicitação de compra, com evals que priorizam a falsa reprovação.",
      },
    },
    measured: {
      "en-us": [
        "The evals put false rejections first, an import-linter keeps the layers apart, CI checks the OpenAPI contract against the code, and every design choice is logged with its date.",
        "~240 commits · ~280 tests · evals · 32 logged decisions",
      ],
      "pt-br": [
        "Os evals priorizam a falsa reprovação, um import-linter separa as camadas, o CI confere o contrato OpenAPI contra o código, e cada decisão de projeto fica registrada com data.",
        "~240 commits · ~280 testes · evals · 32 decisões registradas",
      ],
    },
  },
  {
    // content/projects/fai-ai-platform.yaml
    project: "fai-ai-platform",
    // proof ("~600 commits, 97% mine · 28 stacks · 18 model routes")
    result: {
      "en-us": "28 stacks on one GPU · 18 model routes · ~600 commits, 97% mine",
      "pt-br": "28 stacks numa GPU · 18 rotas de modelo · ~600 commits, 97% meus",
    },
    star: {
      // description, sentence 1
      situation: {
        "en-us": "Services ran from five places, and apps called the models directly, with no attribution or tracing.",
        "pt-br": "Os serviços rodavam de cinco lugares, e os apps chamavam os modelos direto, sem atribuição nem rastreamento.",
      },
      // hook
      task: {
        "en-us": "One GPU server, one model gateway and every service declared as code, for the foundation's AI apps.",
        "pt-br": "Um servidor com GPU, um gateway de modelos e cada serviço declarado como código, para os apps de IA da fundação.",
      },
      // summary ("I built and run"); description, sentence 3
      action: {
        "en-us":
          "I built and run it: a LiteLLM gateway over local models, a GPU queue with a cloud fallback, and a trace per call in MLflow.",
        "pt-br":
          "Eu construí e opero: um gateway LiteLLM sobre modelos locais, uma fila de GPU com fallback para a nuvem e um trace por chamada no MLflow.",
      },
      // description, sentences 2 and 3
      result: {
        "en-us": "28 Compose stacks run on one RTX 5090, and a model can change without touching the app.",
        "pt-br": "28 stacks Compose rodam numa RTX 5090, e o modelo muda sem mexer no app.",
      },
    },
    measured: {
      "en-us": [
        "Ansible with a daily drift check, GitLab CI and Coolify deploy it; Prometheus, Grafana, Loki, Tempo and Alertmanager watch it, in one daily report instead of an email per alert.",
        "One service catalog writes the docs and checks every morning what is actually running.",
      ],
      "pt-br": [
        "Ansible com checagem diária de desvio, GitLab CI e Coolify fazem o deploy; Prometheus, Grafana, Loki, Tempo e Alertmanager observam tudo, num relatório diário em vez de um e-mail por alerta.",
        "Um catálogo de serviços escreve a documentação e confere toda manhã o que está de fato rodando.",
      ],
    },
  },
];

export function pick(text: Text, locale: Locale): { value: string; locale: "en-us" | "pt-br" } {
  return locale === "pt-br" ? { value: text["pt-br"], locale: "pt-br" } : { value: text["en-us"], locale: "en-us" };
}

export function pickList(list: List, locale: Locale): { value: string[]; locale: "en-us" | "pt-br" } {
  return locale === "pt-br" ? { value: list["pt-br"], locale: "pt-br" } : { value: list["en-us"], locale: "en-us" };
}
