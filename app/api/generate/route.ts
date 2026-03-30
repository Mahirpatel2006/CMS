import { NextRequest, NextResponse } from 'next/server';
import { generateDiagram } from '@/lib/geminiService';
import { parseDiagramResponse } from '@/lib/diagramParser';

export async function POST(req: NextRequest) {
  let body: { user_input?: string; diagram_type?: string; options?: { style?: string } };

  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const { user_input, diagram_type = 'architecture', options } = body;
  const style = options?.style ?? 'default';

  if (!user_input || typeof user_input !== 'string' || user_input.trim().length < 5) {
    return NextResponse.json(
      { error: 'Please provide a more detailed description (at least 5 characters).' },
      { status: 400 }
    );
  }

  try {
    const rawJson = await generateDiagram(user_input.trim(), diagram_type, style);
    const result = parseDiagramResponse(rawJson);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    console.error('[/api/generate] Error:', message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
