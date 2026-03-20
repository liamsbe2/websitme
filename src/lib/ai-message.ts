import OpenAI from 'openai';
import type { GeneratedMessage } from '@/types';

function getClient() {
  return new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY,
    baseURL: 'https://api.deepseek.com/v1',
  });
}

interface MessageParams {
  businessName: string;
  category: string;
  city: string;
  reviewCount?: number;
  rating?: number;
  agencyName?: string;
  agencyWebsite?: string;
}

export async function generateOutreachMessage(params: MessageParams): Promise<GeneratedMessage> {
  const {
    businessName,
    category,
    city,
    reviewCount = 0,
    rating = 0,
    agencyName = process.env.AGENCY_NAME ?? 'Our Agency',
    agencyWebsite = process.env.AGENCY_WEBSITE ?? '',
  } = params;

  const prompt = `You are writing outreach messages for a web/app development agency called "${agencyName}" (${agencyWebsite}).

Write a WhatsApp message AND an email for this local business that currently has NO website:
- Business name: ${businessName}
- Category: ${category}
- City: ${city}
${reviewCount > 0 ? `- Google reviews: ${reviewCount} reviews, ${rating} stars` : ''}

Rules:
1. Write BOTH messages in the PRIMARY language spoken in ${city} (e.g. French for Paris, Arabic/French for Casablanca, Spanish for Madrid, English for London)
2. Mention something SPECIFIC about their business using the category and review count
3. WhatsApp: max 4 sentences, friendly and professional tone, NO excessive emojis, include the agency website link
4. Email: professional, mention free consultation, include a pricing teaser ("affordable packages starting from $299")
5. Detect the language used and name it in the "language" field

Return ONLY valid JSON in this exact format:
{
  "whatsappText": "...",
  "emailSubject": "...",
  "emailBody": "...",
  "language": "French"
}`;

  const response = await getClient().chat.completions.create({
    model: 'deepseek-chat',
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
    temperature: 0.7,
  });

  const content = response.choices[0].message.content ?? '{}';
  const parsed = JSON.parse(content);

  return {
    whatsappText: parsed.whatsappText ?? '',
    emailSubject: parsed.emailSubject ?? `Professional Website for ${businessName}`,
    emailBody: parsed.emailBody ?? '',
    language: parsed.language ?? 'English',
  };
}

export async function generateFollowUpMessage(params: { businessName: string; city: string; agencyName?: string }): Promise<string> {
  const { businessName, city, agencyName = process.env.AGENCY_NAME ?? 'Our Agency' } = params;

  const response = await getClient().chat.completions.create({
    model: 'deepseek-chat',
    messages: [{
      role: 'user',
      content: `Write a short, friendly WhatsApp follow-up message in the primary language of ${city} for ${businessName}. We are ${agencyName}, a web agency. This is a follow-up to our previous message about building them a website. Keep it to 2-3 sentences, polite, not pushy. Return only the message text.`,
    }],
    temperature: 0.7,
  });

  return response.choices[0].message.content?.trim() ?? `Hi! Just following up on our message about building a website for ${businessName}. Would you be interested in a quick chat?`;
}

export async function generateProposalSection(businessName: string, category: string): Promise<string> {
  const response = await getClient().chat.completions.create({
    model: 'deepseek-chat',
    messages: [{
      role: 'user',
      content: `Write 2 short paragraphs in English describing what kind of website would be ideal for a ${category} business called "${businessName}". Mention specific features that would benefit this type of business (e.g. online booking for salons, menu display for restaurants). Keep it professional and concise.`,
    }],
    temperature: 0.7,
  });

  return response.choices[0].message.content?.trim() ?? '';
}
