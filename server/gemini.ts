import { GoogleGenAI } from '@google/genai';

let cachedClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });
  }
  return cachedClient;
}

export async function runAgentPrompt(options: {
  systemInstruction: string;
  userPrompt: string;
  thinkingLevel?: 'minimal' | 'low' | 'medium';
}): Promise<string> {
  const ai = getAiClient();
  if (!ai) {
    throw new Error('GEMINI_API_KEY is not configured in the server environment.');
  }

  const interaction = await ai.interactions.create({
    model: 'gemini-helium',
    input: options.userPrompt,
    system_instruction: options.systemInstruction,
    generation_config: {
      thinking_level: options.thinkingLevel ?? 'low',
    },
    store: false,
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error('The AI model returned an empty response.');
  }
  return text;
}

export function classifyAgentsForQuery(query: string): {
  agents: string[];
  domainLabel: string;
} {
  const q = query.toLowerCase();
  const agents = new Set<string>(['Central Banking Orchestrator']);
  let domainLabel = 'Strategic Intelligence';

  if (/recon|exception|ethswitch|rtgs|cbe birr|match|settlement|transaction/.test(q)) {
    agents.add('Reconciliation Agent');
    agents.add('Exception Investigator');
    domainLabel = 'Operations Intelligence';
  }
  if (/branch|profit|revenue|expense|budget|cost|roe|margin|quarter/.test(q)) {
    agents.add('Profitability Agent');
    agents.add('Financial & Credit Lead');
    domainLabel = 'Financial Intelligence';
  }
  if (/fraud|aml|wire|shell|bluestone|suspicious|graph|sar|str/.test(q)) {
    agents.add('Fraud Network Agent');
    agents.add('Risk & Fraud Lead');
    domainLabel = 'Fraud & Financial Crime';
  }
  if (/liquid|treasury|cash|fx|jpy|eur|usd|nostro|sweep|lcr|nsfr/.test(q)) {
    agents.add('Liquidity & FX Agent');
    domainLabel = 'Treasury Intelligence';
  }
  if (/loan|credit|npl|dti|borrower|collateral|default|stage/.test(q)) {
    agents.add('Credit Assessment Agent');
    domainLabel = 'Credit Intelligence';
  }
  if (/policy|directive|nbe|compliance|sop|manual|regulation|audit/.test(q)) {
    agents.add('Policy RAG Agent');
    agents.add('NBE Directive Agent');
    domainLabel = 'Knowledge & Compliance';
  }
  if (/risk|exposure|rating|stress|heat/.test(q)) {
    agents.add('Risk & Fraud Lead');
    domainLabel = 'Risk Intelligence';
  }

  if (agents.size === 1) {
    agents.add('Profitability Agent');
    agents.add('Policy RAG Agent');
  }

  return { agents: Array.from(agents), domainLabel };
}
