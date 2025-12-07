# Gumloop Setup Guide - Step by Step

## Overview
This guide walks you through setting up the Gumloop workspace for the LAWW Legal Assistant project (GGG-13).

**Estimated Time**: 45-60 minutes

---

## Prerequisites

Before starting, gather these items:
- [ ] Anthropic API key (from console.anthropic.com)
- [ ] CourtListener API key (from courtlistener.com/api)
- [ ] Firebase API key (from Firebase Console)
- [ ] Email account for Gumloop signup

---

## Step 1: Create Gumloop Account (10 minutes)

### 1.1 Sign Up
1. Go to https://gumloop.com
2. Click "Sign Up" or "Get Started"
3. Choose the **Free** tier (sufficient for initial setup)
4. Enter your email and create password
5. Verify email address

### 1.2 Create Workspace
1. After login, click "Create Workspace"
2. **Workspace Name**: `laww-legal`
3. **Description**: `Legal assistant automation for LAWW project`
4. Click "Create"
5. **IMPORTANT**: Copy the workspace URL and ID
   - Update GUMLOOP_SETUP.md with these values

---

## Step 2: Configure Claude API Integration (10 minutes)

### 2.1 Get Anthropic API Key
1. Go to https://console.anthropic.com
2. Navigate to "API Keys"
3. Click "Create Key"
4. **Name**: `laww-gumloop-integration`
5. Copy the API key (you won't see it again!)

### 2.2 Add to Gumloop
1. In Gumloop workspace, go to **Settings** → **Credentials** (or **Integrations**)
2. Click "Add Credential" or "Add Integration"
3. Search for "Anthropic" or "Claude" (if available)
   - If not available, use "HTTP/REST API" credential type
4. Fill in:
   - **Name**: `Anthropic API`
   - **API Key**: [paste your Anthropic API key]
   - **Base URL**: `https://api.anthropic.com/v1`
5. Click "Save" or "Add"

### 2.3 Test Integration
1. Create a new workflow (temporary test)
2. Add an HTTP POST action:
   - **URL**: `https://api.anthropic.com/v1/messages`
   - **Headers**:
     ```json
     {
       "x-api-key": "[Use credential: Anthropic API]",
       "anthropic-version": "2023-06-01",
       "content-type": "application/json"
     }
     ```
   - **Body**:
     ```json
     {
       "model": "claude-3-5-sonnet-20241022",
       "max_tokens": 100,
       "messages": [
         {
           "role": "user",
           "content": "Say hello in one sentence."
         }
       ]
     }
     ```
3. Run the workflow
4. Verify you get a response from Claude
5. Delete test workflow or save for reference
6. **Update GUMLOOP_SETUP.md** with test result

---

## Step 3: Configure CourtListener API Integration (10 minutes)

### 3.1 Get CourtListener API Key
1. Go to https://www.courtlistener.com
2. Create account if you don't have one
3. Navigate to https://www.courtlistener.com/api/
4. Click "Get API Key" or "Request API Access"
5. Copy your API key

### 3.2 Add to Gumloop
1. In Gumloop: **Settings** → **Credentials**
2. Click "Add Credential"
3. Use "HTTP/REST API" type
4. Fill in:
   - **Name**: `CourtListener API`
   - **API Key**: [paste your CourtListener API key]
   - **Base URL**: `https://www.courtlistener.com/api/rest/v3`
5. Click "Save"

### 3.3 Test Integration
1. Create a test workflow
2. Add HTTP GET action:
   - **URL**: `https://www.courtlistener.com/api/rest/v3/search/?q=Brown+v+Board+of+Education&type=o`
   - **Headers**:
     ```json
     {
       "Authorization": "Token [Use credential: CourtListener API]"
     }
     ```
3. Run the workflow
4. Verify you get search results
5. **Update GUMLOOP_SETUP.md** with test result

---

## Step 4: Configure Firebase Integration (15 minutes)

### 4.1 Get Firebase API Key
1. Go to https://console.firebase.google.com
2. Open project: **laww-aecab**
3. Click gear icon → "Project settings"
4. Under "General" tab, scroll to "Web API Key"
5. Copy the API key

### 4.2 Add to Gumloop
1. In Gumloop: **Settings** → **Credentials**
2. Click "Add Credential"
3. Use "HTTP/REST API" type
4. Fill in:
   - **Name**: `Firebase REST API`
   - **API Key**: [paste your Firebase API key]
   - **Base URL**: `https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents`
5. Click "Save"

### 4.3 Test Integration
1. Create a test workflow
2. Add HTTP GET action:
   - **URL**: `https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents/cases?pageSize=1`
   - **Headers**:
     ```json
     {
       "Authorization": "Bearer [Use credential: Firebase REST API]"
     }
     ```
   - Note: You may need to use the API key as a query parameter instead:
     - **URL**: `https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents/cases?pageSize=1&key=[API_KEY]`
3. Run the workflow
4. Verify you can read Firestore data
5. **Update GUMLOOP_SETUP.md** with test result

---

## Step 5: Create Webhook Endpoint (10 minutes)

### 5.1 Create Webhook Workflow
1. In Gumloop, click "Create Workflow"
2. **Workflow Name**: `Legal Assistant Webhook`
3. **Trigger Type**: Select "Webhook" or "HTTP Trigger"
4. **HTTP Method**: POST
5. **Path/Endpoint**: `/webhook/legal-assistant` (if customizable)

### 5.2 Configure Authentication
1. In webhook settings, find "Authentication" or "Security"
2. Select "API Key" or "Header-based auth"
3. **Header Name**: `x-api-key`
4. **API Key Value**: `laww-webhook-secret`
5. Save settings

### 5.3 Get Webhook URL
1. After saving, Gumloop will generate the full webhook URL
2. It will look like: `https://api.gumloop.com/workflows/[WORKFLOW_ID]/webhook/legal-assistant`
3. **IMPORTANT**: Copy this full URL
4. **Update GUMLOOP_SETUP.md** with the webhook URL

### 5.4 Test Webhook
1. Use curl, Postman, or create a test script:
   ```bash
   curl -X POST \
     [YOUR_WEBHOOK_URL] \
     -H "x-api-key: laww-webhook-secret" \
     -H "Content-Type: application/json" \
     -d '{"type": "test", "message": "Integration test"}'
   ```
2. Verify the workflow runs successfully
3. Check Gumloop workflow execution logs
4. **Update GUMLOOP_SETUP.md** with test result

---

## Step 6: Optional - Slack Integration (5 minutes)

### 6.1 Create Slack Webhook
1. Go to https://api.slack.com/apps
2. Create new app or select existing
3. Enable "Incoming Webhooks"
4. Create new webhook URL for your channel
5. Copy webhook URL

### 6.2 Add to Gumloop
1. In Gumloop: **Settings** → **Credentials**
2. Click "Add Credential"
3. Search for "Slack" or use "Webhook" type
4. Fill in:
   - **Name**: `Slack Webhook`
   - **Webhook URL**: [paste Slack webhook URL]
5. Click "Save"

### 6.3 Test (Optional)
1. Create test workflow with Slack notification action
2. Send test message
3. Verify message appears in Slack channel

---

## Step 7: Final Verification (5 minutes)

### 7.1 Review Checklist
Go through the checklist in GUMLOOP_SETUP.md:
- [ ] All credentials added
- [ ] All integrations tested
- [ ] Webhook endpoint created and tested
- [ ] All URLs documented

### 7.2 Update Documentation
1. Open `GUMLOOP_SETUP.md`
2. Fill in all [TODO] items with actual values
3. Update test results with PASS/FAIL
4. Add any notes or observations
5. Update "Status" to "COMPLETE"

### 7.3 Security Review
- [ ] No API keys visible in workflow definitions
- [ ] All keys stored in Gumloop credentials
- [ ] Webhook has authentication enabled
- [ ] 2FA enabled on Gumloop account (recommended)

---

## Troubleshooting Common Issues

### Issue: Claude API returns 401 Unauthorized
**Solution**:
- Verify API key is correct
- Check you're using `x-api-key` header (not `Authorization`)
- Ensure API key has billing enabled in Anthropic console

### Issue: CourtListener returns rate limit error
**Solution**:
- Free tier has limited requests
- Wait before retrying
- Consider implementing exponential backoff
- Upgrade to paid tier if needed

### Issue: Firebase returns 403 Permission Denied
**Solution**:
- Check Firebase Security Rules allow the operation
- Verify API key is correct
- Ensure you're using correct authentication method (Bearer token vs API key)

### Issue: Webhook not receiving requests
**Solution**:
- Double-check webhook URL is correct
- Verify `x-api-key` header is included in request
- Check `Content-Type` is `application/json`
- Review Gumloop workflow execution logs

### Issue: Can't find "Credentials" in Gumloop
**Solution**:
- Look for "Integrations" or "Settings"
- Check Gumloop documentation (UI may vary)
- Use HTTP/REST API credential type for custom APIs

---

## Next Steps After Setup

Once all integrations are working:

1. **GGG-14**: Build 9 core workflows
   - Start with simple workflows (case search)
   - Progressively add complexity
   - Test each workflow thoroughly

2. **GGG-15**: Build intelligent agents
   - Combine multiple workflows
   - Add decision logic
   - Implement error handling

3. **Monitoring**:
   - Set up workflow execution alerts
   - Monitor API usage and costs
   - Track error rates

4. **Documentation**:
   - Document each workflow's purpose
   - Create usage guides
   - Maintain changelog

---

## Support Resources

- **Gumloop Docs**: https://docs.gumloop.com
- **Anthropic Docs**: https://docs.anthropic.com
- **CourtListener API**: https://www.courtlistener.com/api/rest-info/
- **Firebase REST API**: https://firebase.google.com/docs/firestore/use-rest-api

---

**Good luck with your setup! Update GUMLOOP_SETUP.md as you complete each step.**
