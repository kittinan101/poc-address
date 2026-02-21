import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { fullAddress } = await request.json();

    // Validate input
    if (!fullAddress || typeof fullAddress !== 'string' || fullAddress.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Address text is required' },
        { status: 400 }
      );
    }

    // Get API key from environment (server-side only)
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          success: false,
          error: 'API key not configured on server. Please set ANTHROPIC_API_KEY in .env.local',
        },
        { status: 500 }
      );
    }

    // Call Anthropic API from server-side
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-5-20250929',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `You are a Thai address parsing expert. Parse the following Thai address into structured JSON format.

Extract these fields (use empty string "" if not found):
- houseNumber: House/building number (e.g., "123", "45/6", "อาคารสยามทาวเวอร์")
- moo: Village number (หมู่, ม.) - just the number
- soi: Soi/lane name or number
- road: Road name (ถนน, ถ.)
- subdistrict: Sub-district/Tambon (ตำบล, ต., แขวง)
- district: District/Amphoe (อำเภอ, อ., เขต)
- province: Province (จังหวัด, จ.)
- postalCode: Postal code (5 digits)

Address to parse:
${fullAddress}

IMPORTANT: Return ONLY valid JSON in this exact format, no additional text:
{
  "houseNumber": "",
  "moo": "",
  "soi": "",
  "road": "",
  "subdistrict": "",
  "district": "",
  "province": "",
  "postalCode": ""
}`,
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Anthropic API error:', errorData);
      return NextResponse.json(
        {
          success: false,
          error: `API error: ${response.status} - ${errorData.error?.message || response.statusText}`,
        },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Extract the text content from Claude's response
    const textContent = data.content?.[0]?.text;

    if (!textContent) {
      return NextResponse.json(
        { success: false, error: 'No response from AI' },
        { status: 500 }
      );
    }

    // Parse the JSON from the response
    let parsedAddress;
    try {
      // Remove any markdown code blocks if present
      const cleanedText = textContent
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      parsedAddress = JSON.parse(cleanedText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      return NextResponse.json(
        { success: false, error: 'Failed to parse AI response as JSON' },
        { status: 500 }
      );
    }

    // Validate the parsed address has the expected structure
    const requiredFields = [
      'houseNumber',
      'moo',
      'soi',
      'road',
      'subdistrict',
      'district',
      'province',
      'postalCode',
    ];

    const hasAllFields = requiredFields.every((field) => field in parsedAddress);

    if (!hasAllFields) {
      return NextResponse.json(
        { success: false, error: 'AI response missing required fields' },
        { status: 500 }
      );
    }

    // Return success response
    return NextResponse.json({
      success: true,
      data: parsedAddress,
    });
  } catch (error) {
    console.error('AI address parsing error:', error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
      },
      { status: 500 }
    );
  }
}
