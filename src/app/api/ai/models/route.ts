import { NextResponse } from "next/server";

export async function GET() {
  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/models",
      {
        headers: {
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      return NextResponse.json(
        {
          models: [],
          error: `OpenRouter catalogue returned ${response.status}.`,
        },
        { status: 502 }
      );
    }

    const data = await response.json();

    const models = (Array.isArray(data.data) ? data.data : [])
      .filter(
        (model: any) =>
          typeof model.id === "string" &&
          model.id.endsWith(":free") &&
          Number(model.pricing?.prompt) === 0 &&
          Number(model.pricing?.completion) === 0
      )
      .map((model: any) => ({
        id: model.id,
        name:
          typeof model.name === "string"
            ? model.name
            : model.id,
      }))
      .sort(
        (a: { name: string }, b: { name: string }) =>
          a.name.localeCompare(b.name)
      )
      .slice(0, 100);

    return NextResponse.json({
      models,
      error: models.length
        ? ""
        : "No eligible free OpenRouter models were returned.",
    });
  } catch {
    return NextResponse.json(
      {
        models: [],
        error:
          "Could not reach OpenRouter. Check your connection and try again.",
      },
      { status: 502 }
    );
  }
}