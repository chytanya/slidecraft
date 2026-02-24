const Anthropic = require('@anthropic-ai/sdk');

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

/**
 * Generate an HTML presentation from a topic and options
 */
async function generatePresentation({ topic, description, slideCount = 8, theme = {}, audienceLevel = 'general', toneStyle = 'professional' }) {
  const {
    primaryColor = '#6366f1',
    secondaryColor = '#8b5cf6',
    backgroundColor = '#0f0f1a',
    textColor = '#ffffff',
    fontFamily = 'Inter',
    accentColor = '#06b6d4',
  } = theme;

  const prompt = `You are an expert presentation designer. Create a stunning, professional HTML presentation about: "${topic}".
${description ? `Additional context: ${description}` : ''}

Requirements:
- ${slideCount} slides total
- Audience level: ${audienceLevel}
- Tone/style: ${toneStyle}
- Theme colors: primary=${primaryColor}, secondary=${secondaryColor}, background=${backgroundColor}, text=${textColor}, accent=${accentColor}
- Font family: ${fontFamily}, sans-serif

Return ONLY a valid JSON object with this exact structure (no markdown, no explanation):
{
  "title": "Presentation Title",
  "description": "Brief description",
  "slides": [
    {
      "id": "slide-1",
      "type": "title",
      "title": "Slide Title",
      "content": "<complete self-contained HTML for this slide>",
      "speaker_notes": "Notes for the speaker",
      "layout": "title-hero"
    }
  ]
}

For each slide's "content" field, generate complete self-contained HTML that:
1. Uses a full-width, full-height div (width: 100%; height: 100%; position: relative)
2. Has beautiful inline styles using the theme colors
3. Includes modern design: gradients, proper spacing, typography hierarchy
4. Has the font import: @import url('https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g,'+')}:wght@300;400;500;600;700;800&display=swap');
5. Uses CSS variables or inline styles for consistency
6. Each slide should be visually distinct but cohesive with the theme
7. Include subtle visual elements (shapes, gradients, patterns) for visual interest
8. Text should be readable and well-contrasted

Slide types to include:
- Slide 1: Title/hero slide with big bold title and subtitle
- Slide 2: Overview/agenda slide
- Slides 3-${slideCount - 2}: Content slides (mix of: bullet lists, two-column, quote, data visualization description, image placeholder)
- Last slide: Call to action / thank you / summary

Make the HTML genuinely beautiful and modern. Use CSS grid/flexbox, gradient backgrounds, subtle animations (CSS only), and professional typography.`;

  const response = await client.messages.create({
    model: 'claude-opus-4-5-20251101',
    max_tokens: 16000,
    messages: [{ role: 'user', content: prompt }],
  });

  const text = response.content[0].text.trim();

  // Parse JSON from response
  let parsed;
  try {
    // Remove any potential markdown code blocks
    const cleaned = text.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
    parsed = JSON.parse(cleaned);
  } catch (e) {
    // Try to extract JSON from text
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      parsed = JSON.parse(jsonMatch[0]);
    } else {
      throw new Error('Failed to parse presentation from AI response');
    }
  }

  return parsed;
}

/**
 * Modify a specific slide based on user instruction
 */
async function modifySlide({ slideContent, instruction, theme = {} }) {
  const {
    primaryColor = '#6366f1',
    secondaryColor = '#8b5cf6',
    backgroundColor = '#0f0f1a',
    textColor = '#ffffff',
    accentColor = '#06b6d4',
  } = theme;

  const prompt = `You are an expert HTML/CSS designer. Modify the following slide HTML based on the instruction.

Current slide HTML:
${slideContent}

User instruction: "${instruction}"

Theme: primary=${primaryColor}, secondary=${secondaryColor}, background=${backgroundColor}, text=${textColor}, accent=${accentColor}

Return ONLY the modified HTML content (no explanation, no markdown, just the HTML). Keep the same dimensions and self-contained style approach. Maintain the visual quality and theme consistency.`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 8000,
    messages: [{ role: 'user', content: prompt }],
  });

  return response.content[0].text.trim();
}

/**
 * Analyze a theme from description/colors and generate theme config
 */
async function analyzeTheme({ description, imageBase64 = null }) {
  const content = [];

  if (imageBase64) {
    content.push({
      type: 'image',
      source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 }
    });
    content.push({
      type: 'text',
      text: 'Analyze this image/design for its color scheme, typography style, and design aesthetic. Extract a presentation theme from it.'
    });
  } else {
    content.push({
      type: 'text',
      text: `Analyze this theme description and generate a presentation theme: "${description}"`
    });
  }

  content.push({
    type: 'text',
    text: `Return ONLY a JSON object (no markdown):
{
  "primaryColor": "#hexcolor",
  "secondaryColor": "#hexcolor",
  "backgroundColor": "#hexcolor",
  "textColor": "#hexcolor",
  "accentColor": "#hexcolor",
  "fontFamily": "Font Name",
  "style": "modern|minimal|bold|elegant|playful",
  "name": "Theme Name",
  "description": "Brief theme description"
}`
  });

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 1000,
    messages: [{ role: 'user', content }],
  });

  const text = response.content[0].text.trim();
  const cleaned = text.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();
  return JSON.parse(cleaned);
}

/**
 * Generate presentation from a URL (fetch and analyze content)
 */
async function generateFromUrl({ url, slideCount = 8, theme = {} }) {
  const prompt = `Analyze the content from this URL: ${url}

Then create a ${slideCount}-slide presentation summarizing the key information. Follow all the same HTML generation requirements.

Return ONLY a valid JSON object with the same structure as presentation generation.`;

  return generatePresentation({
    topic: `Content from ${url}`,
    description: `URL: ${url}`,
    slideCount,
    theme
  });
}

module.exports = { generatePresentation, modifySlide, analyzeTheme, generateFromUrl };
