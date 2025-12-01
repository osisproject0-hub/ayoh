'use server';
/**
 * @fileOverview An AI assistant for content creation.
 *
 * - suggestTitle - Suggests a title for a given content.
 * - draftFromKeywords - Drafts content from a list of keywords.
 * - proofread - Proofreads and corrects grammar for a given text.
 */
import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// Input Schemas
const SuggestTitleInputSchema = z.object({
  content: z.string().describe('The main content of the article.'),
});
const DraftFromKeywordsInputSchema = z.object({
  keywords: z.string().describe('A comma-separated list of keywords.'),
});
const ProofreadInputSchema = z.object({
  text: z.string().describe('The text to be proofread.'),
});

// Output Schemas
const TextOutputSchema = z.object({
  text: z.string().describe('The generated text.'),
});

// Wrapper Functions
export async function suggestTitle(
  content: string
): Promise<{ text: string }> {
  const result = await suggestTitleFlow({ content });
  return { text: result.text };
}

export async function draftFromKeywords(
  keywords: string
): Promise<{ text: string }> {
  const result = await draftFromKeywordsFlow({ keywords });
  return { text: result.text };
}

export async function proofread(text: string): Promise<{ text: string }> {
  const result = await proofreadFlow({ text });
  return { text: result.text };
}

// Genkit Flows
const suggestTitleFlow = ai.defineFlow(
  {
    name: 'suggestTitleFlow',
    inputSchema: SuggestTitleInputSchema,
    outputSchema: TextOutputSchema,
  },
  async ({ content }) => {
    const prompt = `Based on the following content, suggest a concise and engaging title for a news article or announcement. The language is Indonesian.

Content:
"""
${content}
"""

Suggested Title:`;

    const { output } = await ai.generate({
      prompt: prompt,
      model: 'googleai/gemini-2.5-flash',
      output: {
        format: 'text',
      },
    });

    return { text: output! };
  }
);

const draftFromKeywordsFlow = ai.defineFlow(
  {
    name: 'draftFromKeywordsFlow',
    inputSchema: DraftFromKeywordsInputSchema,
    outputSchema: TextOutputSchema,
  },
  async ({ keywords }) => {
    const prompt = `You are an admin for a school website. Write a clear and formal announcement in Indonesian based on the following keywords.

Keywords: "${keywords}"

Announcement Draft:`;

    const { output } = await ai.generate({
      prompt: prompt,
      model: 'googleai/gemini-2.5-flash',
      output: {
        format: 'text',
      },
    });

    return { text: output! };
  }
);

const proofreadFlow = ai.defineFlow(
  {
    name: 'proofreadFlow',
    inputSchema: ProofreadInputSchema,
    outputSchema: TextOutputSchema,
  },
  async ({ text }) => {
    const prompt = `Proofread the following Indonesian text. Correct any spelling mistakes, grammar errors, and improve sentence structure for clarity and formality. Only return the corrected text, without any introductory phrases.

Original Text:
"""
${text}
"""

Corrected Text:`;

    const { output } = await ai.generate({
      prompt: prompt,
      model: 'googleai/gemini-2.5-flash',
      output: {
        format: 'text',
      },
    });

    return { text: output! };
  }
);
