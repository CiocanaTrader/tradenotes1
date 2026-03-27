import { generateText } from "ai";

export async function POST(req: Request) {
  try {
    const { title, content, tickers } = await req.json();

    if (!content) {
      return Response.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    const tickersList = tickers?.length > 0 
      ? `Tickers mentioned: ${tickers.join(", ")}`
      : "";

    const result = await generateText({
      model: "openai/gpt-4o-mini",
      system: `You are an expert trading analyst assistant. Your job is to create concise, actionable summaries of trading notes. Focus on:
- Key trade setups and entries
- Risk management points
- Market thesis and rationale
- Lessons learned or action items

Keep summaries to 2-3 sentences maximum. Be specific and use trading terminology appropriately.`,
      prompt: `Create a brief summary of this trading note:

Title: ${title}
${tickersList}

Content:
${content}`,
    });

    return Response.json({ summary: result.text });
  } catch (error) {
    console.error("Error generating summary:", error);
    return Response.json(
      { error: "Failed to generate summary" },
      { status: 500 }
    );
  }
}
