import type { Locale } from "@/i18n/routing";

/**
 * The three case studies on the home page (design gen-005, an experiment).
 *
 * Every sentence here is taken from the project's own entry in
 * `content/projects/<id>.yaml` (its summary, hook, proof or description), or
 * from the source comments beside it, and is cited field by field. Nothing is
 * paraphrased into a new claim. A field with no source is left out (`undefined`)
 * and the page does not render it; the pull request lists those gaps for the
 * owner. If the direction is adopted, these move into the project schema's
 * `caseStudy` (ADR 0014) for the owner to review.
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

export interface HomeCaseStudy {
  /** The project id: links to /projects/<id>. */
  project: string;
  /** Problem, approach, key decisions, how it is measured, result and limits. */
  problem: Text;
  approach: Text;
  decisions: List;
  measured?: List;
  result?: List;
  limits?: List;
  /** The interactive system diagram, built from the project's architecture diagram. */
  diagram?: DiagramStage[];
}

export const HOME_CASE_STUDIES: readonly HomeCaseStudy[] = [
  {
    // content/projects/inscricoes-vs-editais.yaml
    project: "inscricoes-vs-editais",
    // summary
    problem: {
      "en-us":
        "For FAI·UFSCar's People Management team: every application checked against its own call for applications, in one spreadsheet per call that the committee reviews and decides on.",
      "pt-br":
        "Para a Gestão de Pessoas da FAI·UFSCar: cada inscrição conferida com o próprio edital, numa planilha por edital que a comissão revisa e decide.",
    },
    // description, sentences 1 and 5
    approach: {
      "en-us":
        "It has two halves: a document classification pipeline built on WebSensors, from ICMC-USP, and the code around it that João Pedro da Silva and I wrote. A model reads the call's requirements and scoring criteria and evaluates each candidate against them, always with a justification and literal excerpts that the code checks against the documents.",
      "pt-br":
        "Tem duas metades: um pipeline de classificação de documentos feito sobre o WebSensors, do ICMC-USP, e o código em volta dele, que eu e o João Pedro da Silva escrevemos. Um modelo lê os requisitos e os critérios de pontuação do edital e avalia cada candidato, sempre com justificativa e trechos literais que o código confere nos documentos.",
    },
    // description, sentences 4, 6 and 7
    decisions: {
      "en-us": [
        "During office hours it only queues the work, so the GPU stays free for people; it processes at lunch and in the evening, through the AI platform's model gateway and GPU queue.",
        "The People Management team writes its own business rules, which run in a rules engine in shadow mode until they approve the agreement, and an error never approves a document.",
        "The interview is never scored.",
      ],
      "pt-br": [
        "No expediente ele só monta a fila, para a GPU ficar livre para as pessoas; processa no almoço e à noite, pelo gateway de modelos e pela fila de GPU da plataforma de IA.",
        "A Gestão de Pessoas escreve as próprias regras de negócio, que rodam num motor de regras em modo sombra até ela aprovar a concordância, e um erro nunca aprova um documento.",
        "A entrevista nunca é pontuada.",
      ],
    },
    // description, sentence 8; proof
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
    // description, sentences 7 and 9
    result: {
      "en-us": [
        "The result is one spreadsheet per call, by the call's stages, that keeps everything the committee fills in between versions.",
        "Dev, homologation and production run from one Docker image.",
      ],
      "pt-br": [
        "O resultado é uma planilha por edital, pelas etapas do edital, que mantém tudo o que a comissão preenche entre uma versão e outra.",
        "Dev, homologação e produção rodam da mesma imagem Docker.",
      ],
    },
    // No limits are stated in the content: left out (listed for the owner).
    // The architecture diagram's alt text (media[0]), split into its steps.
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
    // summary
    problem: {
      "en-us":
        "Checks the receipts attached to project expense forms before the staff review them, so unreadable or wrong documents come back early.",
      "pt-br":
        "Confere os comprovantes anexados aos formulários de despesa dos projetos antes da análise da equipe, para documentos ilegíveis ou errados voltarem cedo.",
    },
    // description, sentences 2 and 3
    approach: {
      "en-us":
        "Built on WebSensors, a flow-orchestration base from ICMC-USP kept unchanged, a FastAPI gateway runs each step as a flow. Docling reads every file; seven quality checks give a confidence band from rules, and a local vision model rereads image pages and can lower the band, never approve it.",
      "pt-br":
        "Construído sobre o WebSensors, base de orquestração de flows do ICMC-USP mantida sem alterações, um gateway FastAPI roda cada etapa como um flow. O Docling lê cada arquivo; sete checagens de qualidade dão uma faixa de confiança por regras, e um modelo de visão local relê as páginas de imagem e pode rebaixar a faixa, nunca aprovar.",
    },
    // description, sentences 1, 4 and 5
    decisions: {
      "en-us": [
        "It never blocks a submission: people decide, and the system only sends unreadable or wrong attachments back early.",
        "Later steps split each page into receipts, classify them and extract their fields through LiteLLM, and find duplicates by fiscal key, tax ID, date and amount and a perceptual hash, with an LLM judging only the doubtful cases.",
        "Files stay at the source and everything else is rebuildable from S3 in parquet; Elasticsearch holds the duplicate index; RabbitMQ only queues GPU work.",
      ],
      "pt-br": [
        "Nunca barra um envio: quem decide são as pessoas, e o sistema só devolve cedo o anexo ilegível ou errado.",
        "As etapas seguintes separam cada página em comprovantes, classificam e extraem os campos pelo LiteLLM, e acham duplicidades por chave fiscal, CNPJ, data e valor e um hash perceptual, com um LLM julgando só os casos de dúvida.",
        "Os arquivos ficam na fonte e o resto se reconstrói a partir do S3 em parquet; o Elasticsearch guarda o índice de duplicidade; o RabbitMQ só enfileira o trabalho da GPU.",
      ],
    },
    // description, sentence 6; proof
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
    // description, sentence 7
    result: {
      "en-us": [
        "It covers five forms, from travel reports to purchase requests, each with its own list of document types generated from a single declaration.",
      ],
      "pt-br": [
        "Cobre cinco formulários, do relatório de viagem à solicitação de compra, cada um com a própria lista de tipos de documento gerada a partir de uma declaração única.",
      ],
    },
    // Source comment of the entry (2026-12-12): "The quality step is in homologation;
    // documents, history and duplicate detection are in development; rules are to do."
    limits: {
      "en-us": ["Experimental: the quality step is in homologation; documents, history and duplicate detection are in development."],
      "pt-br": [
        "Experimental: a etapa de qualidade está em homologação; documentos, histórico e detecção de duplicidade estão em desenvolvimento.",
      ],
    },
  },
  {
    // content/projects/fai-ai-platform.yaml
    project: "fai-ai-platform",
    // description, sentence 1
    problem: {
      "en-us":
        "Services ran from five places, apps called the models directly with no attribution or tracing, and the docs were written by hand and fell behind.",
      "pt-br":
        "Os serviços rodavam de cinco lugares, os apps chamavam os modelos direto, sem atribuição nem rastreamento, e a documentação era escrita à mão e ficava para trás.",
    },
    // description, sentence 2
    approach: {
      "en-us":
        "Now 28 Docker Compose stacks run on one RTX 5090 behind a single reverse proxy and the foundation's Microsoft sign-in, under one rule: one need, one tool.",
      "pt-br":
        "Hoje 28 stacks Docker Compose rodam numa RTX 5090 atrás de um único proxy reverso e do login Microsoft da fundação, com uma regra: uma necessidade, uma ferramenta.",
    },
    // description, sentence 3
    decisions: {
      "en-us": [
        "A LiteLLM gateway gives every app the same 18 task routes over about fifteen local models (Ollama, Whisper, a vLLM reranker), so a model can change without touching the app.",
        "Every call asks for its turn on the GPU through a RabbitMQ queue, falls back to a cloud model when the GPU is busy, and is traced in MLflow.",
      ],
      "pt-br": [
        "Um gateway LiteLLM dá a todos os apps as mesmas 18 rotas de tarefa sobre uns quinze modelos locais (Ollama, Whisper, um reranker no vLLM), então o modelo muda sem mexer no app.",
        "Cada chamada pede a vez na GPU por uma fila RabbitMQ, cai para um modelo na nuvem quando a GPU está ocupada e fica registrada no MLflow.",
      ],
    },
    // description, sentences 4 and 6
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
    // proof
    result: {
      "en-us": ["~600 commits, 97% mine · 28 stacks · 18 model routes"],
      "pt-br": ["~600 commits, 97% meus · 28 stacks · 18 rotas de modelo"],
    },
    // No limits are stated in the content: left out (listed for the owner).
  },
];

export function pick(text: Text, locale: Locale): { value: string; locale: "en-us" | "pt-br" } {
  return locale === "pt-br" ? { value: text["pt-br"], locale: "pt-br" } : { value: text["en-us"], locale: "en-us" };
}

export function pickList(list: List, locale: Locale): { value: string[]; locale: "en-us" | "pt-br" } {
  return locale === "pt-br" ? { value: list["pt-br"], locale: "pt-br" } : { value: list["en-us"], locale: "en-us" };
}
