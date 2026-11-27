// ================================================================
//  src/resumeParser.js — Robust Multi-Engine PDF Skill Extractor
// ================================================================

const pdfParseModule = require("pdf-parse");
const logger = require("./logger");

// Comprehensive list of modern technical skills & frameworks
const SKILL_DEFINITIONS = [
  // Frontend
  { name: "React", patterns: [/\breact(\.js|js)?\b/i] },
  { name: "React Native", patterns: [/\breact[\s-]native\b/i] },
  { name: "Next.js", patterns: [/\bnext(\.js|js)?\b/i] },
  { name: "Vue.js", patterns: [/\bvue(\.js|js)?\b/i] },
  { name: "Angular", patterns: [/\bangular(\.js|js)?\b/i] },
  { name: "Svelte", patterns: [/\bsvelte\b/i] },
  { name: "JavaScript", patterns: [/\b(javascript|es6|ecmascript)\b/i, /\bjs\b/i] },
  { name: "TypeScript", patterns: [/\b(typescript|ts)\b/i] },
  { name: "HTML5", patterns: [/\bhtml5?\b/i] },
  { name: "CSS3", patterns: [/\bcss3?\b/i] },
  { name: "TailwindCSS", patterns: [/\btailwind(css)?\b/i] },
  { name: "Bootstrap", patterns: [/\bbootstrap\b/i] },
  { name: "Redux", patterns: [/\bredux( toolkit)?\b/i] },

  // Backend & Languages
  { name: "Node.js", patterns: [/\bnode(\.js|js)?\b/i] },
  { name: "Express.js", patterns: [/\bexpress(\.js|js)?\b/i] },
  { name: "Python", patterns: [/\bpython3?\b/i] },
  { name: "Django", patterns: [/\bdjango\b/i] },
  { name: "Flask", patterns: [/\bflask\b/i] },
  { name: "FastAPI", patterns: [/\bfastapi\b/i] },
  { name: "Java", patterns: [/\bjava\b/i] },
  { name: "Spring Boot", patterns: [/\bspring(\s*boot)?\b/i] },
  { name: "C++", patterns: [/\bc\+\+\b/i] },
  { name: "C#", patterns: [/\bc#|\bcsharp\b/i] },
  { name: ".NET", patterns: [/\b\.net( core)?\b/i, /\bdotnet\b/i] },
  { name: "Golang", patterns: [/\bgolang\b/i, /\bgo\s+language\b/i] },
  { name: "Rust", patterns: [/\brust\b/i] },
  { name: "PHP", patterns: [/\bphp\b/i] },
  { name: "Laravel", patterns: [/\blaravel\b/i] },
  { name: "Ruby on Rails", patterns: [/\bruby(\s*on\s*rails)?\b/i, /\brails\b/i] },

  // Databases & Caching
  { name: "MongoDB", patterns: [/\bmongodb?\b/i, /\bmongoose\b/i] },
  { name: "PostgreSQL", patterns: [/\bpostgres(ql)?\b/i] },
  { name: "MySQL", patterns: [/\bmysql\b/i] },
  { name: "SQL", patterns: [/\bsql\b/i] },
  { name: "Redis", patterns: [/\bredis\b/i] },
  { name: "Firebase", patterns: [/\bfirebase\b/i, /\ffirestore\b/i] },
  { name: "Supabase", patterns: [/\bsupabase\b/i] },
  { name: "GraphQL", patterns: [/\bgraphql\b/i, /\bapollo\b/i] },
  { name: "REST API", patterns: [/\brest(ful)?\s*(api|apis)?\b/i] },

  // DevOps & Cloud
  { name: "Docker", patterns: [/\bdocker\b/i] },
  { name: "Kubernetes", patterns: [/\b(kubernetes|k8s)\b/i] },
  { name: "AWS", patterns: [/\baws\b/i, /\bamazon web services\b/i, /\bec2\b/i, /\bs3\b/i, /\blambda\b/i] },
  { name: "Azure", patterns: [/\bazure\b/i] },
  { name: "GCP", patterns: [/\b(gcp|google cloud)\b/i] },
  { name: "Linux", patterns: [/\blinux\b/i, /\bubuntu\b/i] },
  { name: "Git", patterns: [/\bgit(hub|lab)?\b/i] },
  { name: "CI/CD", patterns: [/\bci\s*\/\s*cd\b/i, /\bgithub actions\b/i, /\bjenkins\b/i] },
  { name: "Terraform", patterns: [/\bterraform\b/i] },

  // AI / ML / Data Science
  { name: "Machine Learning", patterns: [/\bmachine learning\b/i, /\bml\b/i] },
  { name: "Deep Learning", patterns: [/\bdeep learning\b/i] },
  { name: "Artificial Intelligence", patterns: [/\b(ai|artificial intelligence)\b/i] },
  { name: "TensorFlow", patterns: [/\btensorflow\b/i] },
  { name: "PyTorch", patterns: [/\bpytorch\b/i] },
  { name: "Pandas", patterns: [/\bpandas\b/i] },
  { name: "NumPy", patterns: [/\bnumpy\b/i] },
  { name: "Scikit-Learn", patterns: [/\bscikit[\s-]learn\b/i, /\bsklearn\b/i] },
  { name: "LLM", patterns: [/\bllm(s)?\b/i, /\blarge language model(s)?\b/i, /\blangchain\b/i, /\bopenai\b/i] },

  // Testing & Tools
  { name: "Jest", patterns: [/\bjest\b/i] },
  { name: "Cypress", patterns: [/\bcypress\b/i] },
  { name: "Figma", patterns: [/\bfigma\b/i] },
  { name: "Kafka", patterns: [/\bkafka\b/i] },
  { name: "RabbitMQ", patterns: [/\brabbitmq\b/i] }
];

/**
 * Extract text from PDF buffer using all available parser mechanisms
 */
async function extractRawTextFromPDF(buffer) {
  let extractedText = "";

  // Strategy 1: pdf-parse v2 (Class based)
  if (pdfParseModule && pdfParseModule.PDFParse) {
    try {
      const parser = new pdfParseModule.PDFParse({ data: buffer });
      const res = await parser.getText();
      if (res && res.text && res.text.trim().length > 0) {
        extractedText = res.text;
        logger.info(`[ResumeParser] PDFParse class extracted ${extractedText.length} characters`);
        return extractedText;
      }
    } catch (e) {
      logger.warn(`[ResumeParser] PDFParse class failed: ${e.message}`);
    }
  }

  // Strategy 2: pdf-parse v1 (Function based)
  if (typeof pdfParseModule === "function") {
    try {
      const data = await pdfParseModule(buffer);
      if (data && data.text && data.text.trim().length > 0) {
        extractedText = data.text;
        logger.info(`[ResumeParser] pdf-parse function extracted ${extractedText.length} characters`);
        return extractedText;
      }
    } catch (e) {
      logger.warn(`[ResumeParser] pdf-parse function failed: ${e.message}`);
    }
  }

  // Strategy 3: Direct binary stream text extraction fallback
  try {
    const rawString = buffer.toString("utf8");
    // Extract text in parentheses (Tj / TJ operator in PDF streams)
    const matches = rawString.match(/\(([^()]+)\)\s*Tj/g) || [];
    const textPieces = matches.map(m => m.replace(/^\(/, "").replace(/\)\s*Tj$/, ""));
    if (textPieces.length > 0) {
      extractedText = textPieces.join(" ");
      logger.info(`[ResumeParser] Binary stream extracted ${extractedText.length} characters`);
      return extractedText;
    }
  } catch (e) {
    logger.warn(`[ResumeParser] Binary stream fallback failed: ${e.message}`);
  }

  return extractedText;
}

/**
 * Extract skills from PDF file buffer
 */
async function extractSkillsFromPDF(buffer) {
  try {
    logger.info("[ResumeParser] Starting resume PDF extraction...");
    const rawText = await extractRawTextFromPDF(buffer);

    if (!rawText || rawText.trim().length === 0) {
      logger.warn("[ResumeParser] No extractable text found in PDF buffer");
      return [];
    }

    const matchedSkills = [];

    for (const def of SKILL_DEFINITIONS) {
      const matches = def.patterns.some(pattern => pattern.test(rawText));
      if (matches && !matchedSkills.includes(def.name)) {
        matchedSkills.push(def.name);
      }
    }

    logger.info(`[ResumeParser] ✅ Successfully extracted ${matchedSkills.length} skills: ${matchedSkills.join(", ")}`);
    return matchedSkills;

  } catch (err) {
    logger.error("[ResumeParser] ❌ Resume parse error:", err.message);
    return [];
  }
}

module.exports = { extractSkillsFromPDF, extractRawTextFromPDF };