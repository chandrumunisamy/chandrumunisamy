export const projects = [
  {
    name: "Checkout Replay",
    slug: "checkout-replay",
    object: "Receipt printer",
    category: "Backend systems",
    case: "A 504 receipt records the symptom. It takes a replay to tell whether the connection pool or a slow catalog caused it.",
    action: "Replay the checkout",
    detail:
      "Compare the faulty run with the proposed repair. The workload checks latency and healthy requests before accepting the change.",
  },
  {
    name: "Vote Parallax",
    slug: "vote-parallax",
    legacySlug: "ladder",
    object: "Vote frame",
    category: "Language-model evaluation",
    case: "Each bead is a reader. On ChaosNLI item 12601n, 14 chose entailment, 80 neutral, and 6 contradiction.",
    action: "Explore the votes",
    detail:
      "In the explorer, compare that human distribution with predictions read from the model’s answer, its confidence scores, and its hidden state.",
  },
  {
    name: "Source Margin",
    slug: "source-margin",
    object: "Marked proof",
    category: "Document verification",
    case: "The highlighted 5.5% appears in the Census source. Claim C046 assigns it to Asian households. The passage assigns it to Hispanic households.",
    action: "Inspect the evidence",
    detail:
      "Open the holdout evaluation to see the passage behind this false approval. Finding a number in the source settles only part of the question.",
  },
  {
    name: "CoreLab",
    slug: "corelab",
    object: "Grant ledger",
    category: "Research operations",
    case: "An instrument booking becomes a charge. If the grant rejects it, finance needs a replacement grant and a traceable refund.",
    action: "Trace the refund",
    detail:
      "Run the synthetic booking sandbox. Follow the reservation through reconciliation and cancellation, then compare the grant balances.",
  },
  {
    name: "BioSentinel",
    slug: "biosentinel-exist-2026",
    object: "Annotation panel",
    category: "Bilingual NLP research",
    case: "These six ballots illustrate a 4–1–1 split on a meme’s intent. Four direct, one judgemental, one non-sexist.",
    action: "Change the panel",
    detail:
      "Compare that divided panel with a unanimous one. The winning label can stay the same while the target used for training changes.",
  },
  {
    name: "Verdict",
    slug: "verdict-rag",
    object: "Evidence loupe",
    category: "Retrieval and inference",
    case: "Who led the team responsible for INC-2041? The postmortem names Atlas. The ownership register identifies Team Kestrel and its lead, Priya Raman.",
    action: "Challenge a claim",
    detail:
      "Open a citation, edit the claim, and compare the rule checker with the inference model on the same passage.",
  },
];

export const inspections = [
  [
    "Print the timeout trial",
    "The longer timeout clears every 504 in the recorded slow-catalog trial. All 24 requests still miss the 80 ms budget, so the verifier rejects the change.",
  ],
  [
    "Isolate the minority votes",
    "The 80 neutral votes are dimmed. Fourteen readers chose entailment and six chose contradiction.",
  ],
  [
    "Move the proof aside",
    "Compare the claim underneath with the source on top. C046 gives Asian households the gain the source reports for Hispanic households.",
  ],
  [
    "Post the refund",
    "The cancellation credits the grant ultimately charged for the booking. The project sandbox exposes the account balances and the requests that changed them.",
  ],
  [
    "Try a unanimous panel",
    "All six now choose direct. The winning label stays the same while its share rises from four of six to six of six.",
  ],
  [
    "Inspect the incident slip",
    "INC-2041 identifies an Atlas outage in eu-west. The separate ownership register connects Atlas to Team Kestrel and its lead, Priya Raman.",
  ],
];
