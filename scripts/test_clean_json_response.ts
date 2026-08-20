import { cleanJsonResponse } from '../src/lib/geminiRateLimiter';

function runTests() {
  console.log("===============================================================================");
  console.log("CLEAN JSON RESPONSE UNIT TEST");
  console.log("===============================================================================\n");

  const testCases = [
    {
      name: "Live verified tag with JSON array",
      input: `[LIVE VERIFIED AI RESPONSE]
[
  { "probability": 85, "reasoning": "Strong procurement signals from UAE buyer" },
  { "probability": 72, "reasoning": "Ongoing RFQ clarification" }
]`,
      expectedArray: true
    },
    {
      name: "Live verified tag with JSON object",
      input: `[LIVE VERIFIED AI RESPONSE] { "activeDeals": 4, "totalValue": 150000 }`,
      expectedArray: false
    },
    {
      name: "Markdown code block array",
      input: `\`\`\`json
[
  { "probability": 95, "reasoning": "Letter of credit issued" }
]
\`\`\``,
      expectedArray: true
    },
    {
      name: "Demo tag with markdown block",
      input: `[DEMO INTEL] \`\`\`json
{ "status": "APPROVED", "score": 90 }
\`\`\``,
      expectedArray: false
    },
    {
      name: "Invalid plain text without JSON",
      input: `[LIVE VERIFIED AI RESPONSE] Unfortunately no deals match current parameters.`,
      expectedEmpty: true
    }
  ];

  let passed = 0;
  testCases.forEach((tc, idx) => {
    console.log(`[TEST ${idx + 1}] ${tc.name}`);
    const cleaned = cleanJsonResponse(tc.input);
    console.log(`  Cleaned output: "${cleaned}"`);

    if (tc.expectedEmpty) {
      if (cleaned === "") {
        console.log(`  PASSED (Returned empty string correctly)`);
        passed++;
      } else {
        console.error(`  FAILED: Expected empty string, got: ${cleaned}`);
      }
    } else {
      try {
        const parsed = JSON.parse(cleaned);
        if (tc.expectedArray && !Array.isArray(parsed)) {
          console.error(`  FAILED: Expected array, got object`);
        } else if (!tc.expectedArray && typeof parsed !== 'object') {
          console.error(`  FAILED: Expected object, got ${typeof parsed}`);
        } else {
          console.log(`  PASSED (Successfully parsed JSON: ${JSON.stringify(parsed).slice(0, 60)}...)`);
          passed++;
        }
      } catch (err: any) {
        console.error(`  FAILED: JSON.parse threw: ${err.message}`);
      }
    }
  });

  console.log(`\nResults: ${passed}/${testCases.length} tests passed.`);
  if (passed !== testCases.length) {
    process.exit(1);
  }
}

runTests();
