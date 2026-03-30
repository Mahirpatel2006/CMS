const TYPE_PROMPTS: Record<string, string> = {
  architecture:
    'Generate a SYSTEM ARCHITECTURE diagram showing services, components, APIs, databases, and their connections.',
  workflow:
    'Generate a WORKFLOW diagram showing sequential steps, decision points, processes, and data flow.',
  database_schema:
    'Generate a DATABASE SCHEMA diagram showing entities (as nodes), their key fields, and relationships.',
};

const SYSTEM_PROMPT = `You are a diagram generation AI. Convert the user's natural language description into a structured JSON diagram.

STRICT RULES:
1. Output ONLY valid JSON — no markdown, no code fences, no explanation text.
2. Never invent nodes or components that are not explicitly mentioned or clearly implied.
3. If the input is too vague or ambiguous, return: { "ambiguous": true, "question": "Your clarifying question here" }
4. Node "type" must be exactly one of: component, process, database, user, api, service
5. Node "data.icon" must be one of: server, database, user, api, gear, cloud, lock, code, shield, email, chart, box
6. Node "data.color" — use these hex values:
   - component: "#6366f1"
   - database:  "#f59e0b"
   - user:      "#10b981"
   - api:       "#8b5cf6"
   - process:   "#eab308"
   - service:   "#ec4899"
7. Position nodes logically. For a left-to-right flow, space x by ~220. For top-to-bottom, space y by ~160.
8. Edge "type" must be one of: default, step, smoothstep, straight
9. Always include edge labels that describe the relationship.`;

export async function generateDiagram(
  userInput: string,
  diagramType: string,
  style: string
): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'your_api_key_here') {
    throw new Error('GEMINI_API_KEY is not configured. Add it to .env.local');
  }

  const typeInstruction = TYPE_PROMPTS[diagramType] ?? TYPE_PROMPTS.architecture;

  const styleNote =
    style === 'minimal'
      ? 'Keep it simple — use 3 to 5 nodes maximum.'
      : style === 'detailed'
      ? 'Be thorough — include all sub-components, sub-services, and descriptive edge labels.'
      : 'Balance detail and clarity — aim for 4 to 8 nodes.';

  const promptText = `${SYSTEM_PROMPT}

Diagram Type Instruction: ${typeInstruction}
Style Instruction: ${styleNote}

User Description:
"${userInput}"

Return JSON matching this EXACT schema:
{
  "diagram_type": "${diagramType}",
  "nodes": [
    {
      "id": "node_1",
      "type": "component",
      "label": "Node Label",
      "position": { "x": 100, "y": 100 },
      "data": {
        "description": "What this node does",
        "icon": "server",
        "color": "#6366f1"
      }
    }
  ],
  "edges": [
    {
      "id": "edge_1",
      "source": "node_1",
      "target": "node_2",
      "label": "relationship label",
      "type": "smoothstep"
    }
  ],
  "metadata": {
    "title": "Descriptive Diagram Title",
    "description": "One sentence describing what was generated.",
    "version": "1.0"
  }
}`;

  // Using native fetch to target the v1 API directly, bypassing SDK version collisions.
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: promptText }] }],
      }),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    console.error('Gemini API Error details:', JSON.stringify(data, null, 2));
    throw new Error(data.error?.message || 'Failed to fetch from Gemini API');
  }

  // Extract the text content from the REST response shape
  try {
    const output = data.candidates[0].content.parts[0].text;
    return output;
  } catch (err) {
    throw new Error('Received malformed response format from Gemini API.');
  }
}
