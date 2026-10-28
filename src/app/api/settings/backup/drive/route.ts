import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { appsScriptUrl, csvContent, fileName, folderId } = body;

    if (!appsScriptUrl) {
      return NextResponse.json({ error: 'Google Apps Script URL is required' }, { status: 400 });
    }

    // Call Google Apps Script Web App with manual redirect following to preserve POST body
    let currentUrl = appsScriptUrl;
    let response: Response | null = null;
    let redirectsCount = 0;

    while (redirectsCount < 6) {
      response = await fetch(currentUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileName,
          fileContent: csvContent,
          folderId
        }),
        redirect: 'manual'
      });

      // Google Apps Script redirect statuses
      if (response.status === 301 || response.status === 302 || response.status === 307 || response.status === 308) {
        const location = response.headers.get('location');
        if (location) {
          currentUrl = location;
          redirectsCount++;
          continue;
        }
      }
      break;
    }

    if (!response) {
      return NextResponse.json({ error: 'Did not receive any response from script' }, { status: 500 });
    }

    if (!response.ok && response.status !== 302 && response.status !== 200) {
      const errText = await response.text();
      return NextResponse.json({ error: `Apps Script returned status ${response.status}: ${errText}` }, { status: 500 });
    }

    // Parse result
    const textResult = await response.text();
    let result: any = {};
    try {
      result = JSON.parse(textResult);
    } catch (e) {
      return NextResponse.json({ error: `Invalid JSON response from Apps Script: ${textResult}` }, { status: 500 });
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error || 'Failed saving file to Google Drive' }, { status: 500 });
    }

    return NextResponse.json({ success: true, fileUrl: result.fileUrl }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed connecting to Apps Script Web App' }, { status: 500 });
  }
}
