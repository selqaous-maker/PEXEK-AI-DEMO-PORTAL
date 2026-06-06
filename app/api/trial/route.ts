import { NextResponse } from "next/server";

type TrialPayload = {
  firstName: string;
  business: string;
  email: string;
  whatsapp: string;
  industry: string;
  agentId?: string;
  source?: string;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phoneRegex = /^\+?[0-9]{8,16}$/;

const cleanText = (value: unknown) => (typeof value === "string" ? value.trim() : "");

const parsePayload = (body: unknown): TrialPayload => {
  const object = (body || {}) as Record<string, unknown>;

  return {
    firstName: cleanText(object.firstName),
    business: cleanText(object.business),
    email: cleanText(object.email).toLowerCase(),
    whatsapp: cleanText(object.whatsapp),
    industry: cleanText(object.industry),
    agentId: cleanText(object.agentId),
    source: cleanText(object.source)
  };
};

const validatePayload = (payload: TrialPayload) => {
  const errors: string[] = [];

  if (!payload.firstName || payload.firstName.length < 2) {
    errors.push("Le prénom est requis.");
  }
  if (!payload.business || payload.business.length < 2) {
    errors.push("Le nom du business est requis.");
  }
  if (!emailRegex.test(payload.email)) {
    errors.push("Un email valide est requis.");
  }
  if (!phoneRegex.test(payload.whatsapp.replace(/\s+/g, ""))) {
    errors.push("Un numéro WhatsApp valide est requis.");
  }
  if (!payload.industry) {
    errors.push("Le secteur est requis.");
  }

  return errors;
};

const insertIntoTurso = async (payload: TrialPayload) => {
  const databaseUrl = process.env.TURSO_DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;

  if (!databaseUrl || !authToken) {
    return { stored: false };
  }

  const { createClient } = await import("@libsql/client");
  const db = createClient({
    url: databaseUrl,
    authToken
  });

  await db.execute(`
    CREATE TABLE IF NOT EXISTS trial_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      business TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      industry TEXT NOT NULL,
      agent_id TEXT,
      source TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await db.execute({
    sql: `
      INSERT INTO trial_requests (first_name, business, email, whatsapp, industry, agent_id, source)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      payload.firstName,
      payload.business,
      payload.email,
      payload.whatsapp,
      payload.industry,
      payload.agentId || null,
      payload.source || "website"
    ]
  });

  return { stored: true };
};

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = parsePayload(body);
    const errors = validatePayload(payload);

    if (errors.length > 0) {
      return NextResponse.json(
        {
          ok: false,
          message: errors.join(" ")
        },
        { status: 400 }
      );
    }

    const tursoResult = await insertIntoTurso(payload);

    if (!tursoResult.stored) {
      console.log("[trial:fallback]", payload);
    }

    return NextResponse.json({
      ok: true,
      stored: tursoResult.stored,
      message: "Demande reçue"
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erreur serveur.";

    return NextResponse.json(
      {
        ok: false,
        message
      },
      { status: 500 }
    );
  }
}
