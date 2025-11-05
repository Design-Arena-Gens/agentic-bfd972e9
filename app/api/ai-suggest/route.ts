import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo-key',
});

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { type, currentValue, businessInfo } = await request.json();

    let prompt = '';
    let maxTokens = 500;

    switch (type) {
      case 'description':
        prompt = `Generate a professional, SEO-optimized business description for a ${businessInfo.title || 'business'} in ${businessInfo.location || 'local area'}.
Current description: "${currentValue || 'None'}"
Categories: ${businessInfo.categories?.join(', ') || 'General'}

Create a compelling 150-250 word description that:
- Highlights unique selling points
- Includes relevant keywords for local SEO
- Mentions services/products
- Is customer-friendly and engaging
- Follows Google My Business guidelines`;
        maxTokens = 300;
        break;

      case 'review_reply':
        prompt = `Generate a professional and empathetic reply to this customer review:

Review: "${currentValue.comment}"
Rating: ${currentValue.starRating}/5 stars

Business: ${businessInfo.title || 'Our business'}

Create a response that:
- Thanks the customer
- ${currentValue.starRating >= 4 ? 'Expresses appreciation for their positive feedback' : 'Addresses their concerns professionally'}
- ${currentValue.starRating < 4 ? 'Offers to resolve the issue' : 'Encourages them to visit again'}
- Is warm, professional, and concise (50-100 words)`;
        maxTokens = 200;
        break;

      case 'post':
        prompt = `Generate an engaging Google My Business post for ${businessInfo.title || 'a local business'}.
Business type: ${businessInfo.categories?.[0] || 'General business'}

Create a post that:
- Is attention-grabbing and relevant
- Includes a call-to-action
- Is 100-150 words
- Mentions a current offer, update, or interesting fact
- Uses friendly, conversational tone`;
        maxTokens = 250;
        break;

      case 'attributes':
        prompt = `Suggest 5-7 relevant business attributes for a ${businessInfo.title || 'business'}.
Business type: ${businessInfo.categories?.[0] || 'General business'}
Current attributes: ${currentValue?.join(', ') || 'None'}

Suggest attributes like:
- Wheelchair accessible
- Free WiFi
- Outdoor seating
- Accepts credit cards
- Family-friendly
etc.

Format as a simple list.`;
        maxTokens = 150;
        break;

      default:
        return NextResponse.json({ error: 'Invalid suggestion type' }, { status: 400 });
    }

    // For demo purposes, return mock data if no API key
    if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'demo-key') {
      return NextResponse.json({
        suggestion: getMockSuggestion(type, businessInfo, currentValue)
      });
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4',
      messages: [
        {
          role: 'system',
          content: 'You are a local SEO expert helping businesses optimize their Google My Business profiles.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: maxTokens,
      temperature: 0.7,
    });

    const suggestion = completion.choices[0]?.message?.content || '';

    return NextResponse.json({ suggestion });
  } catch (error) {
    console.error('AI Suggestion Error:', error);
    return NextResponse.json(
      { error: 'Failed to generate suggestion' },
      { status: 500 }
    );
  }
}

function getMockSuggestion(type: string, businessInfo: any, currentValue: any): string {
  switch (type) {
    case 'description':
      return `Welcome to ${businessInfo.title || 'our business'}, your premier destination for exceptional ${businessInfo.categories?.[0] || 'service'} in ${businessInfo.location || 'the local area'}. With years of experience and a commitment to customer satisfaction, we pride ourselves on delivering quality service that exceeds expectations. Whether you're looking for ${businessInfo.categories?.[0]?.toLowerCase() || 'our services'}, our dedicated team is here to help. We use only the best ingredients/materials and ensure every customer leaves happy. Visit us today and discover why we're the top-rated choice in the community. Open 7 days a week with convenient hours to serve you better.`;

    case 'review_reply':
      if (currentValue.starRating >= 4) {
        return `Thank you so much for your wonderful ${currentValue.starRating}-star review! We're thrilled to hear you enjoyed your experience with us. Your kind words mean the world to our team. We look forward to serving you again soon!`;
      } else {
        return `Thank you for taking the time to share your feedback. We sincerely apologize that your experience didn't meet expectations. We take all feedback seriously and would love the opportunity to make things right. Please reach out to us directly so we can address your concerns. We hope to serve you better in the future.`;
      }

    case 'post':
      return `🎉 Exciting news! This week only, enjoy special offers at ${businessInfo.title || 'our business'}. Our team is ready to provide you with the best ${businessInfo.categories?.[0]?.toLowerCase() || 'service'} experience. Don't miss out - visit us today and see why our customers keep coming back! 📍 Conveniently located and ready to serve you. Call us or stop by to learn more!`;

    case 'attributes':
      return `• Wheelchair accessible entrance\n• Free WiFi available\n• Accepts credit cards\n• Family-friendly environment\n• Free parking available\n• Outdoor seating\n• Takeout available`;

    default:
      return 'AI suggestion not available for this task type.';
  }
}
