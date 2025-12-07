# Gumloop Workflow Automation

This directory contains Playwright automation to create all 9 legal workflows in Gumloop.

## How to Run

1. **Start the automation:**
   ```bash
   node automation/create-gumloop-workflows.js
   ```

2. **When the browser opens:**
   - A Chromium browser window will open automatically
   - Navigate to https://www.gumloop.com
   - Click "Log In" or "Sign Up"
   - Enter your credentials
   - Once logged in and redirected to the dashboard, the automation will continue

3. **The script will:**
   - Create all 18 workflows (9 primary + 9 fact checkers)
   - Capture Flow IDs from each workflow
   - Take screenshots for verification
   - Generate workflow_mapping.py update
   - Save results to `workflow-results.json`

## What Gets Created

### Communication Workflows (6 workflows)
- Letter Drafting - Primary
- Letter Drafting - Fact Checker
- Calendar Scheduling - Primary
- Calendar Scheduling - Fact Checker
- Email Composer - Primary
- Email Composer - Fact Checker

### Litigation Workflows (6 workflows)
- Deposition Prep - Primary
- Deposition Prep - Fact Checker
- Discovery Drafting - Primary
- Discovery Drafting - Fact Checker
- Claim Analysis - Primary
- Claim Analysis - Fact Checker

### Case Management Workflows (6 workflows)
- Medical Records Analysis - Primary
- Medical Records Analysis - Fact Checker
- Mediation Position Statement - Primary
- Mediation Position Statement - Fact Checker
- Case Intake Processing - Primary
- Case Intake Processing - Fact Checker

## Output Files

- `automation/workflow-results.json` - All created workflows with Flow IDs
- `automation/workflow-mapping-update.txt` - Python code to update workflow_mapping.py
- `automation/screenshots/` - Screenshot of each created workflow

## After Automation Completes

1. Open `automation/workflow-mapping-update.txt`
2. Copy the content
3. Paste into `functions/workflow_mapping.py`
4. Deploy Firebase Functions

## Troubleshooting

**Browser closed too fast:**
- The script waits 10 seconds before closing
- Check `workflow-results.json` for captured Flow IDs

**Login timeout:**
- Script waits 5 minutes for login
- If you need more time, edit line 268 in create-gumloop-workflows.js

**Workflows not created:**
- Gumloop UI may have changed
- Manually create workflows using templates in GUMLOOP_WORKFLOW_TEMPLATES.md
- The automation will skip workflows if buttons aren't found

## Manual Fallback

If automation doesn't work:
1. Use [GUMLOOP_WORKFLOW_TEMPLATES.md](../GUMLOOP_WORKFLOW_TEMPLATES.md)
2. Manually create each workflow in Gumloop web UI
3. Copy Flow IDs to workflow_mapping.py
