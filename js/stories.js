/* ============================================================
   stories.js — Modular story drop definitions by industry
   Select via URL param: ?industry=cpg|insurance|healthcare|retail
   ============================================================ */

export const storyDrops = {

  cpg: {
    title: "MEANWHILE \u2014 at a consumer goods company...",
    lines: [
      { text: "A data analyst \u2014 not a developer \u2014 needed a", pause: 600 },
      { text: "supply chain visibility app.", pause: 800 },
      { text: "Three data sources. Three different teams\u2019 spreadsheets.", pause: 800 },
      { text: "An SI quoted 6 months and $400K.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "She opened a terminal on Databricks Apps.", pause: 800 },
      { text: "Unity Catalog already governed the data.", pause: 800 },
      { text: "The agent bridged the silos in hours.", pause: 800 },
      { text: "She reviewed every line. Pushed back twice.", pause: 800 },
      { text: "Shipped it in a day.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "It\u2019s still running in production.", pause: 1500 },
    ],
  },

  insurance: {
    title: "MEANWHILE \u2014 at an insurance company...",
    lines: [
      { text: "A claims team lead needed a triage app.", pause: 600 },
      { text: "Adjuster notes in PDFs. Policy terms in databases.", pause: 800 },
      { text: "Fraud patterns buried across 12 systems.", pause: 800 },
      { text: "IT estimated 9 months. The backlog was 18 months deep.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "She opened a terminal on Databricks Apps.", pause: 800 },
      { text: "The agent parsed unstructured notes and structured policy tables.", pause: 800 },
      { text: "Unity Catalog enforced PHI and PCI boundaries.", pause: 800 },
      { text: "She reviewed the logic. Caught one edge case. Agent fixed it.", pause: 800 },
      { text: "Shipped it in two days.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "Claims processing time dropped 40%.", pause: 1500 },
    ],
  },

  healthcare: {
    title: "MEANWHILE \u2014 at a hospital network...",
    lines: [
      { text: "A clinical data scientist needed a readmission risk app.", pause: 600 },
      { text: "Patient records across three EHR systems.", pause: 800 },
      { text: "HIPAA compliance on every column. No exceptions.", pause: 800 },
      { text: "The last vendor POC took 4 months and failed audit.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "She opened a terminal on Databricks Apps.", pause: 800 },
      { text: "Unity Catalog flagged every PHI column automatically.", pause: 800 },
      { text: "The agent built the model with compliant data views only.", pause: 800 },
      { text: "MLflow traced every prediction. Every access logged.", pause: 800 },
      { text: "She reviewed the model card. Approved it.", pause: 800 },
      { text: "Shipped it in a day. Passed audit on first review.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "30-day readmission rates dropped 12%.", pause: 1500 },
    ],
  },

  retail: {
    title: "MEANWHILE \u2014 at a retail chain...",
    lines: [
      { text: "A planning analyst needed a demand forecasting dashboard.", pause: 600 },
      { text: "POS data, weather feeds, promotional calendars.", pause: 800 },
      { text: "Three data engineering teams owned different slices.", pause: 800 },
      { text: "The annual planning tool refresh was 6 months overdue.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "She opened a terminal on Databricks Apps.", pause: 800 },
      { text: "Unity Catalog unified access across all three schemas.", pause: 800 },
      { text: "The agent joined data she\u2019d never been able to combine before.", pause: 800 },
      { text: "She reviewed the forecasts against last quarter. Adjusted two parameters.", pause: 800 },
      { text: "Shipped it in a day.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "Forecast accuracy improved 18%. Markdown waste dropped by $2M.", pause: 1500 },
    ],
  },

  default: {
    title: "MEANWHILE \u2014 at a Fortune 500 company...",
    lines: [
      { text: "A data analyst \u2014 not a developer \u2014 needed an internal app.", pause: 600 },
      { text: "Data scattered across three teams\u2019 systems.", pause: 800 },
      { text: "An SI quoted 6 months and $400K.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "She opened a terminal on Databricks Apps.", pause: 800 },
      { text: "Unity Catalog already governed the data.", pause: 800 },
      { text: "The agent bridged the silos in hours.", pause: 800 },
      { text: "She reviewed every line. Pushed back twice.", pause: 800 },
      { text: "Shipped it in a day.", pause: 1200 },
      { text: "", pause: 600 },
      { text: "It\u2019s still running in production.", pause: 1500 },
    ],
  },

};
