import type { Locale } from "@/i18n/routing";

/**
 * The three case studies on the home page.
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
 *
 * The outcome and eval numbers were approved by the owner on 2026-12-16 and
 * live in each project's content file.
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
 * without such a source has no excerpt: leave `config` out and nothing renders.
 * The owner pastes each excerpt here by hand; an excerpt from a private
 * repository has no `source`, and its caption shows the file name only.
 */
export interface ConfigExcerptData {
  /** The file the excerpt is from, as shown above it. */
  file: string;
  /** Where the file lives, linked from the caption; private repositories have none. */
  source?: string;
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
  /** What the checks found, for /evals: only numbers the project's content states. */
  results?: List;
  /** A real configuration excerpt of the system, when one can be published. */
  config?: ConfigExcerptData;
  /** The interactive system diagram, built from the project's architecture diagram. */
  diagram?: DiagramStage[];
}

export const HOME_CASE_STUDIES: readonly HomeCaseStudy[] = [
  {
    // content/projects/inscricoes-vs-editais.yaml
    project: "inscricoes-vs-editais",
    // the owner, 2026-12-16, approved: content/projects/inscricoes-vs-editais.yaml (proof)
    result: {
      "en-us": "83.7% agreement with the committee, which decides · 5,228 documents read · 241 tests",
      "pt-br": "83,7% de concordância com a comissão, que decide · 5.228 documentos lidos · 241 testes",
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
      // description, sentence 7; the owner, 2026-12-16, approved: content/projects/inscricoes-vs-editais.yaml (description)
      result: {
        "en-us":
          "The committee gets one spreadsheet per call and decides; on 27 finished calls my suggestion matched its decision 83.7% of the time.",
        "pt-br":
          "A comissão recebe uma planilha por edital e decide; em 27 editais finalizados a sugestão bateu com a decisão dela em 83,7% dos casos.",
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
    // the owner, 2026-12-16, approved: content/projects/inscricoes-vs-editais.yaml (description)
    results: {
      "en-us": [
        "83.7% agreement with the committee's official decision, on 27 finished calls and 242 candidates (nightly comparison in production, 2026-12-15). The team's rules still run in shadow and the committee decides: some candidates are still wrongly marked not qualified.",
        "Document classification: 61.9% accuracy at the baseline, 74.1% now, on 181 documents from five real 2026 calls (158 scorable).",
        "5,228 documents read across 81 calls since October 2026.",
      ],
      "pt-br": [
        "83,7% de concordância com a decisão oficial da comissão, em 27 editais finalizados e 242 candidatos (comparação noturna em produção, 15/12/2026). As regras da equipe seguem em sombra e quem decide é a comissão: ainda há candidatos marcados como não habilitados por engano.",
        "Classificação de documentos: 61,9% de acurácia na linha de base, 74,1% hoje, em 181 documentos de cinco editais reais de 2026 (158 avaliáveis).",
        "5.228 documentos lidos de 81 editais desde outubro de 2026.",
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
    // the owner, 2026-12-16, approved: content/projects/comprovantes-pre-check.yaml (proof)
    result: {
      "en-us": "2,916 real attachments: 87.9% ok, 0 hard rejections · 283 tests · 37 logged decisions",
      "pt-br": "2.916 anexos reais: 87,9% ok, nenhuma reprovação · 283 testes · 37 decisões registradas",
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
      // description, sentence 7; the owner, 2026-12-16, approved: content/projects/comprovantes-pre-check.yaml (description)
      result: {
        "en-us": "It covers five forms; on 2,916 real travel-form attachments, 87.9% came out ok and none was rejected outright.",
        "pt-br": "Cobre cinco formulários; em 2.916 anexos reais de relatórios de viagem, 87,9% saíram ok e nenhum foi reprovado direto.",
      },
    },
    measured: {
      "en-us": [
        "The evals put false rejections first, an import-linter keeps the layers apart, CI checks the OpenAPI contract against the code, and every design choice is logged with its date.",
        "~240 commits · 283 tests · evals · 37 logged decisions",
      ],
      "pt-br": [
        "Os evals priorizam a falsa reprovação, um import-linter separa as camadas, o CI confere o contrato OpenAPI contra o código, e cada decisão de projeto fica registrada com data.",
        "~240 commits · 283 testes · evals · 37 decisões registradas",
      ],
    },
    // the owner, 2026-12-16, approved: content/projects/comprovantes-pre-check.yaml (description)
    results: {
      "en-us": [
        "False rejection: 0 of 306 readable attachments wrongly rejected (0%).",
        "Unreadable attachments that still passed: from 102 to 19 of 154, on a synthetic set of 460 images.",
        "On 2,916 real travel-form attachments from 2026: 87.9% ok, none rejected outright (2026-12-01).",
      ],
      "pt-br": [
        "Falsa reprovação: 0 de 306 anexos legíveis reprovados por engano (0%).",
        "Anexos ilegíveis que ainda passavam: de 102 para 19 de 154, num conjunto sintético de 460 imagens.",
        "Em 2.916 anexos reais de relatórios de viagem de 2026: 87,9% ok, nenhum reprovado direto (01/12/2026).",
      ],
    },
  },
  {
    // content/projects/fai-ai-platform.yaml
    project: "fai-ai-platform",
    // the owner, 2026-12-16, approved: content/projects/fai-ai-platform.yaml (proof, shortened by
    // omission so the row keeps one line on a 1280 px screen; the 18 routes stay in the proof)
    result: {
      "en-us": "306,788 requests in 30 days, 0.08% failed · 28 stacks · ~650 commits, 97% mine",
      "pt-br": "306.788 requisições em 30 dias, 0,08% com falha · 28 stacks · ~650 commits, 97% meus",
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
      // description, sentences 2 and 3; the owner, 2026-12-16, approved: content/projects/fai-ai-platform.yaml (description)
      result: {
        "en-us": "28 Compose stacks run on one RTX 5090 and served 306,788 requests in 30 days with 0.08% failures.",
        "pt-br": "28 stacks Compose rodam numa RTX 5090 e atenderam 306.788 requisições em 30 dias com 0,08% de falhas.",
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
    // the owner, 2026-12-16, approved: content/projects/fai-ai-platform.yaml (description)
    results: {
      "en-us": [
        "306,788 inference requests in the 30 days to 2026-11-18, 0.08% of them failed; most are automated indexing (92% embeddings).",
      ],
      "pt-br": [
        "306.788 requisições de inferência nos 30 dias até 18/11/2026, 0,08% com falha; a maior parte é indexação automática (92% embeddings).",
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
