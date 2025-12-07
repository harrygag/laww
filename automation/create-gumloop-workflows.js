/**
 * Playwright script to automate Gumloop workflow creation
 * Run after logging into Gumloop manually
 */

import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Workflow definitions from templates
const workflows = [
  {
    name: 'Letter Drafting - Primary',
    type: 'primary',
    category: 'communication',
    description: 'Generate professional legal correspondence',
    inputs: [
      { name: 'caseId', type: 'string', required: true },
      { name: 'recipient', type: 'string', required: true },
      { name: 'purpose', type: 'string', required: true },
      { name: 'keyPoints', type: 'array', required: true },
      { name: 'tone', type: 'string', required: true }
    ],
    nodes: [
      {
        type: 'webhook_trigger',
        config: { waitForResponse: true }
      },
      {
        type: 'llm',
        name: 'Draft Letter',
        config: {
          model: 'gpt-4',
          systemPrompt: `You are an experienced legal letter drafter. Create professional legal correspondence that is:
- Properly formatted with legal letterhead structure
- Appropriately toned for the context
- Precise and unambiguous
- Compliant with professional conduct rules

Use the provided case details and key points to draft a complete letter.`,
          userPrompt: `Draft a legal letter for:
Case ID: {{caseId}}
Recipient: {{recipient}}
Purpose: {{purpose}}
Key Points: {{keyPoints}}
Tone: {{tone}}`
        }
      },
      {
        type: 'code',
        name: 'Format Letter',
        language: 'python',
        code: `from datetime import datetime

def format_letter(draft, law_firm_name="Law Firm Name"):
    header = f"{law_firm_name}\\n"
    header += f"{datetime.now().strftime('%B %d, %Y')}\\n\\n"
    footer = "\\n\\nSincerely,\\n\\n[Attorney Name]\\n[Title]"
    return header + draft + footer`
      },
      {
        type: 'return',
        outputs: ['formatted_letter', 'citation_verification_status']
      }
    ]
  },
  {
    name: 'Letter Drafting - Fact Checker',
    type: 'fact_checker',
    category: 'communication',
    description: 'Verify legal accuracy and citations in drafted letters',
    inputs: [
      { name: 'letter_text', type: 'string', required: true }
    ],
    nodes: [
      {
        type: 'webhook_trigger',
        config: { waitForResponse: true }
      },
      {
        type: 'llm',
        name: 'Extract Claims',
        config: {
          model: 'gpt-4',
          systemPrompt: 'Extract all factual claims, legal citations, dates, and amounts from the letter.',
          userPrompt: 'Letter: {{letter_text}}'
        }
      },
      {
        type: 'code',
        name: 'Generate Fact Check Report',
        language: 'python',
        code: `def generate_report(claims, verifications):
    report = {
        "verified_claims": [],
        "unverified_claims": [],
        "citation_errors": [],
        "confidence_score": 0.0
    }
    return report`
      },
      {
        type: 'return',
        outputs: ['fact_check_report', 'requires_revision']
      }
    ]
  },
  {
    name: 'Calendar Scheduling - Primary',
    type: 'primary',
    category: 'communication',
    description: 'Schedule depositions, hearings, and deadlines',
    inputs: [
      { name: 'caseId', type: 'string', required: true },
      { name: 'eventType', type: 'string', required: true },
      { name: 'participants', type: 'array', required: true },
      { name: 'duration', type: 'number', required: true },
      { name: 'preferredDates', type: 'array', required: true },
      { name: 'location', type: 'string', required: true }
    ]
  },
  {
    name: 'Calendar Scheduling - Fact Checker',
    type: 'fact_checker',
    category: 'communication',
    description: 'Verify scheduling compliance with court rules'
  },
  {
    name: 'Email Composer - Primary',
    type: 'primary',
    category: 'communication',
    description: 'Draft professional legal emails',
    inputs: [
      { name: 'caseId', type: 'string', required: true },
      { name: 'recipients', type: 'array', required: true },
      { name: 'subject', type: 'string', required: true },
      { name: 'purpose', type: 'string', required: true },
      { name: 'urgency', type: 'string', required: true }
    ]
  },
  {
    name: 'Email Composer - Fact Checker',
    type: 'fact_checker',
    category: 'communication',
    description: 'Check for privileged info and compliance'
  },
  {
    name: 'Deposition Prep - Primary',
    type: 'primary',
    category: 'litigation',
    description: 'Generate deposition preparation materials',
    inputs: [
      { name: 'caseId', type: 'string', required: true },
      { name: 'deponent', type: 'string', required: true },
      { name: 'deponentRole', type: 'string', required: true },
      { name: 'topicAreas', type: 'array', required: true }
    ]
  },
  {
    name: 'Deposition Prep - Fact Checker',
    type: 'fact_checker',
    category: 'litigation',
    description: 'Verify legal sufficiency and compliance'
  },
  {
    name: 'Discovery Drafting - Primary',
    type: 'primary',
    category: 'litigation',
    description: 'Draft interrogatories, RFPs, and admissions',
    inputs: [
      { name: 'caseId', type: 'string', required: true },
      { name: 'discoveryType', type: 'string', required: true },
      { name: 'recipientParty', type: 'string', required: true },
      { name: 'topicAreas', type: 'array', required: true },
      { name: 'jurisdiction', type: 'string', required: true }
    ]
  },
  {
    name: 'Discovery Drafting - Fact Checker',
    type: 'fact_checker',
    category: 'litigation',
    description: 'Verify compliance with discovery rules'
  },
  {
    name: 'Claim Analysis - Primary',
    type: 'primary',
    category: 'litigation',
    description: 'Analyze legal claims and defenses',
    inputs: [
      { name: 'caseId', type: 'string', required: true },
      { name: 'claimType', type: 'string', required: true },
      { name: 'facts', type: 'string', required: true },
      { name: 'jurisdiction', type: 'string', required: true }
    ]
  },
  {
    name: 'Claim Analysis - Fact Checker',
    type: 'fact_checker',
    category: 'litigation',
    description: 'Verify case citations and legal standards'
  },
  {
    name: 'Medical Records Analysis - Primary',
    type: 'primary',
    category: 'case_management',
    description: 'Analyze and summarize medical records',
    inputs: [
      { name: 'caseId', type: 'string', required: true },
      { name: 'recordFiles', type: 'array', required: true },
      { name: 'injuryType', type: 'string', required: true },
      { name: 'dateOfIncident', type: 'string', required: true }
    ]
  },
  {
    name: 'Medical Records Analysis - Fact Checker',
    type: 'fact_checker',
    category: 'case_management',
    description: 'Verify medical accuracy and completeness'
  },
  {
    name: 'Mediation Position Statement - Primary',
    type: 'primary',
    category: 'case_management',
    description: 'Draft persuasive mediation position statements',
    inputs: [
      { name: 'caseId', type: 'string', required: true },
      { name: 'clientPosition', type: 'string', required: true },
      { name: 'mediationDate', type: 'string', required: true },
      { name: 'keyFacts', type: 'array', required: true }
    ]
  },
  {
    name: 'Mediation Position Statement - Fact Checker',
    type: 'fact_checker',
    category: 'case_management',
    description: 'Verify factual accuracy and strategic soundness'
  },
  {
    name: 'Case Intake Processing - Primary',
    type: 'primary',
    category: 'case_management',
    description: 'Process new client intake and assess viability',
    inputs: [
      { name: 'intakeFormData', type: 'object', required: true },
      { name: 'potentialClaims', type: 'array', required: true },
      { name: 'jurisdiction', type: 'string', required: true }
    ]
  },
  {
    name: 'Case Intake Processing - Fact Checker',
    type: 'fact_checker',
    category: 'case_management',
    description: 'Verify information and flag issues'
  }
];

async function waitForUserLogin(page) {
  console.log('\n⏳ Waiting for you to log in to Gumloop...');
  console.log('Please log in manually in the browser window.');
  console.log('Once logged in, the script will continue automatically.\n');

  // Wait for navigation to dashboard/pipeline after login
  try {
    await page.waitForURL('**/pipeline**', { timeout: 300000 }); // 5 minute timeout
    console.log('✅ Login detected! Continuing...\n');
    await page.waitForTimeout(2000); // Wait for page to stabilize
    return true;
  } catch (error) {
    console.error('❌ Login timeout. Please restart the script and log in faster.');
    return false;
  }
}

async function createWorkflow(page, workflow) {
  console.log(`\n📝 Creating workflow: ${workflow.name}`);

  try {
    // Click "New Flow" or similar button
    // Note: These selectors are hypothetical - we'll need to inspect Gumloop's actual UI
    const newFlowButton = page.locator('button:has-text("New Flow"), button:has-text("Create Flow"), a:has-text("New Flow")').first();

    if (await newFlowButton.isVisible({ timeout: 5000 })) {
      await newFlowButton.click();
      await page.waitForTimeout(1000);
    } else {
      console.log('⚠️  Could not find "New Flow" button. Please create manually.');
      return null;
    }

    // Set workflow name
    const nameInput = page.locator('input[placeholder*="name" i], input[name="name"], input[type="text"]').first();
    if (await nameInput.isVisible({ timeout: 5000 })) {
      await nameInput.fill(workflow.name);
      await page.waitForTimeout(500);
    }

    // Set description if field exists
    if (workflow.description) {
      const descInput = page.locator('textarea[placeholder*="description" i], textarea[name="description"]').first();
      if (await descInput.isVisible({ timeout: 2000 })) {
        await descInput.fill(workflow.description);
      }
    }

    console.log(`  ✅ Set workflow name and description`);

    // Save/Create the workflow
    const createButton = page.locator('button:has-text("Create"), button:has-text("Save")').first();
    if (await createButton.isVisible({ timeout: 5000 })) {
      await createButton.click();
      await page.waitForTimeout(2000);
    }

    // Try to capture the Flow ID from URL or UI
    const url = page.url();
    const flowIdMatch = url.match(/flow[\/=]([a-f0-9-]+)/i);
    const flowId = flowIdMatch ? flowIdMatch[1] : 'unknown';

    console.log(`  ✅ Workflow created! Flow ID: ${flowId}`);

    // Take a screenshot for verification
    await page.screenshot({
      path: `automation/screenshots/workflow-${workflow.name.replace(/[^a-z0-9]/gi, '-')}.png`,
      fullPage: true
    });

    return {
      name: workflow.name,
      type: workflow.type,
      category: workflow.category,
      flowId: flowId,
      url: url
    };

  } catch (error) {
    console.error(`  ❌ Error creating workflow: ${error.message}`);
    return null;
  }
}

async function main() {
  console.log('🚀 Gumloop Workflow Automation Script');
  console.log('=====================================\n');

  // Create screenshots directory
  const screenshotDir = path.join(__dirname, 'screenshots');
  if (!fs.existsSync(screenshotDir)) {
    fs.mkdirSync(screenshotDir, { recursive: true });
  }

  // Launch browser in headed mode so user can see and interact
  const browser = await chromium.launch({
    headless: false,
    slowMo: 500 // Slow down actions for visibility
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });

  const page = await context.newPage();

  try {
    // Navigate to Gumloop
    console.log('🌐 Opening Gumloop...');
    await page.goto('https://www.gumloop.com');

    // Wait for user to log in
    const loggedIn = await waitForUserLogin(page);
    if (!loggedIn) {
      await browser.close();
      return;
    }

    // Store created workflows
    const createdWorkflows = [];

    // Create each workflow
    for (const workflow of workflows) {
      const result = await createWorkflow(page, workflow);
      if (result) {
        createdWorkflows.push(result);
      }

      // Wait between workflows
      await page.waitForTimeout(2000);

      // Navigate back to workflows list
      await page.goto('https://www.gumloop.com/pipeline');
      await page.waitForTimeout(1000);
    }

    // Save results to file
    const resultsPath = path.join(__dirname, 'workflow-results.json');
    fs.writeFileSync(resultsPath, JSON.stringify(createdWorkflows, null, 2));

    console.log('\n✅ Automation complete!');
    console.log(`📄 Results saved to: ${resultsPath}`);
    console.log(`\n📊 Created ${createdWorkflows.length} of ${workflows.length} workflows`);

    // Generate workflow mapping for Python
    console.log('\n📝 Generating workflow_mapping.py update...');
    generateWorkflowMapping(createdWorkflows);

  } catch (error) {
    console.error('❌ Script error:', error);
  }

  // Keep browser open for 10 seconds to review
  console.log('\n⏳ Keeping browser open for 10 seconds...');
  await page.waitForTimeout(10000);

  await browser.close();
  console.log('✅ Browser closed. Script complete!');
}

function generateWorkflowMapping(workflows) {
  const mapping = {};

  // Group workflows by category
  const grouped = workflows.reduce((acc, wf) => {
    const key = wf.name.split(' - ')[0].toLowerCase().replace(/\s+/g, '_');
    if (!acc[key]) acc[key] = {};

    if (wf.type === 'primary') {
      acc[key].primary_flow_id = wf.flowId;
    } else if (wf.type === 'fact_checker') {
      acc[key].fact_checker_flow_id = wf.flowId;
    }

    return acc;
  }, {});

  console.log('\n📋 Add this to functions/workflow_mapping.py:\n');
  console.log('WORKFLOW_MAPPING = {');
  for (const [key, value] of Object.entries(grouped)) {
    console.log(`    '${key}': {`);
    if (value.primary_flow_id) {
      console.log(`        'primary_flow_id': '${value.primary_flow_id}',`);
    }
    if (value.fact_checker_flow_id) {
      console.log(`        'fact_checker_flow_id': '${value.fact_checker_flow_id}',`);
    }
    console.log(`    },`);
  }
  console.log('}');

  // Save to file
  const mappingPath = path.join(__dirname, 'workflow-mapping-update.txt');
  let content = 'WORKFLOW_MAPPING = {\n';
  for (const [key, value] of Object.entries(grouped)) {
    content += `    '${key}': {\n`;
    if (value.primary_flow_id) {
      content += `        'primary_flow_id': '${value.primary_flow_id}',\n`;
    }
    if (value.fact_checker_flow_id) {
      content += `        'fact_checker_flow_id': '${value.fact_checker_flow_id}',\n`;
    }
    content += `    },\n`;
  }
  content += '}';

  fs.writeFileSync(mappingPath, content);
  console.log(`\n✅ Saved to: ${mappingPath}`);
}

// Run the script
main().catch(console.error);
