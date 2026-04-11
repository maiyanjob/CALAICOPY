import { NutritionalInfo } from '../types';

type AnalysisResult = { name: string } & NutritionalInfo;

const DEFAULT_ENDPOINT = 'http://127.0.0.1:11434/v1/chat/completions';
const DEFAULT_MODEL = 'gemma-4';

export async function analyzeFoodImage(
  base64Image: string,
  mimeType: string,
  clarification?: string,
): Promise<AnalysisResult> {
  const endpoint = import.meta.env.VITE_AIRCAL_AI_ENDPOINT || DEFAULT_ENDPOINT;
  const model = import.meta.env.VITE_AIRCAL_AI_MODEL || DEFAULT_MODEL;
  const apiKey = import.meta.env.VITE_AIRCAL_AI_API_KEY;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'meal_analysis',
          schema: {
            type: 'object',
            additionalProperties: false,
            properties: {
              name: { type: 'string' },
              calories: { type: 'number' },
              protein: { type: 'number' },
              carbs: { type: 'number' },
              fat: { type: 'number' },
            },
            required: ['name', 'calories', 'protein', 'carbs', 'fat'],
          },
        },
      },
      messages: [
        {
          role: 'system',
          content:
            'You analyze food photos for a calorie tracking app. Return JSON only. If the image shows packaged food, read any visible package text and nutrition label first and use that information ahead of visual estimation. If the image shows a plated meal, estimate one plate or serving visible in the image. Use grams for macros.',
        },
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: clarification
                ? `Identify the meal or packaged food in this image and estimate calories, protein, carbs, and fat. Read visible package text or nutrition labels when present. Use this clarification from the user: ${clarification}`
                : 'Identify the meal or packaged food in this image and estimate calories, protein, carbs, and fat. If a nutrition label or package text is visible, read it and use it. If the portion is unclear, provide a reasonable single-serving estimate.',
            },
            {
              type: 'image_url',
              image_url: {
                url: base64Image.startsWith('data:') ? base64Image : `data:${mimeType};base64,${base64Image}`,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Local model request failed with ${response.status}`);
  }

  const data = await response.json();
  const raw = data?.choices?.[0]?.message?.content;
  const normalized =
    typeof raw === 'string'
      ? raw
      : Array.isArray(raw)
        ? raw
            .map((item) => (typeof item?.text === 'string' ? item.text : ''))
            .join('')
            .trim()
        : raw;
  const parsed = typeof normalized === 'string' ? JSON.parse(normalized) : normalized;

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Local model returned an invalid payload.');
  }

  return {
    name: String(parsed.name || 'Unknown meal'),
    calories: Number(parsed.calories || 0),
    protein: Number(parsed.protein || 0),
    carbs: Number(parsed.carbs || 0),
    fat: Number(parsed.fat || 0),
  };
}
