# Quick Start: Create Gumloop Workflows

## Option 1: Automated (Recommended)

Run this command and follow the prompts:

```bash
node automation/create-gumloop-workflows.js
```

When the browser opens:
1. Log in to Gumloop
2. Wait for automation to complete
3. Check `automation/workflow-results.json` for Flow IDs

## Option 2: Manual Creation

Use the detailed templates in [GUMLOOP_WORKFLOW_TEMPLATES.md](../GUMLOOP_WORKFLOW_TEMPLATES.md) to manually create all workflows in Gumloop's web interface.

### Steps:
1. Go to https://www.gumloop.com
2. Log in
3. For each of the 18 workflows:
   - Click "New Flow"
   - Name it (e.g., "Letter Drafting - Primary")
   - Add nodes as specified in template
   - Configure prompts and settings
   - Save and note the Flow ID
4. Update [workflow_mapping.py](../functions/workflow_mapping.py) with Flow IDs

## Next Steps After Workflows Are Created

1. **Get Gumloop API Credentials:**
   - Go to https://www.gumloop.com/settings/api
   - Copy API Key
   - Copy User ID

2. **Configure Firebase Functions:**
   ```bash
   firebase functions:config:set \
     gumloop.api_key="YOUR_API_KEY" \
     gumloop.user_id="YOUR_USER_ID" \
     gumloop.project_id="fdb6f9e9e1d541deb80dc7192fc4e0dc"
   ```

3. **Deploy Functions:**
   ```bash
   firebase deploy --only functions
   ```

4. **Test Integration:**
   - Open https://laww-aecab.web.app
   - Create a test case
   - Run a workflow
   - Verify results in Firestore
