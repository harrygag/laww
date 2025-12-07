# GGG-13: Gumloop Integration Setup - Instructions

**Status**: READY FOR MANUAL COMPLETION
**Created**: 2025-11-30
**Owner**: Riley (Integrations)

---

## Overview

This task requires **manual setup** of Gumloop workspace and integrations. Claude cannot directly create accounts or configure cloud services, so you'll need to complete these steps manually.

**Estimated Time**: 45-60 minutes

---

## What's Been Prepared

I've created the following files to help you complete GGG-13:

### 1. Main Documentation
- **`GUMLOOP_SETUP.md`** - Main tracking document (update as you go)
- **`gumloop-setup-guide.md`** - Detailed step-by-step guide
- **`test-integrations.md`** - Test scripts and verification steps

### 2. Reference Materials
- **`.gumloop/credentials-template.json`** - Template for tracking credentials
- **`.gumloop/quick-reference.md`** - Quick reference for common tasks
- **`.gumloop/workflow-templates.md`** - Templates for GGG-14 (next task)

---

## Step-by-Step Completion Guide

### Step 1: Create Gumloop Account (10 min)
1. Go to https://gumloop.com
2. Sign up for free account
3. Create workspace: "laww-legal"
4. **ACTION**: Update `GUMLOOP_SETUP.md` with workspace URL and ID

### Step 2: Get API Keys (15 min)

#### Anthropic API Key
1. Go to https://console.anthropic.com
2. Create API key: "laww-gumloop-integration"
3. Copy the key (save temporarily in secure location)

#### CourtListener API Key
1. Go to https://www.courtlistener.com/api/
2. Sign up and get free API key
3. Copy the key

#### Firebase API Key
1. Go to https://console.firebase.google.com
2. Open project: laww-aecab
3. Settings → General → Web API Key
4. Copy the key

### Step 3: Configure Integrations in Gumloop (15 min)

For each integration:
1. In Gumloop: Settings → Credentials
2. Add credential (follow guide in `gumloop-setup-guide.md`)
3. Test the integration
4. **ACTION**: Update `GUMLOOP_SETUP.md` with test results

### Step 4: Create Webhook Endpoint (10 min)
1. Create new workflow in Gumloop
2. Set trigger: Webhook (POST)
3. Configure authentication: x-api-key header
4. Get full webhook URL
5. **ACTION**: Update `GUMLOOP_SETUP.md` with webhook URL

### Step 5: Test Everything (10 min)
1. Run all test scripts from `test-integrations.md`
2. Verify each integration works
3. **ACTION**: Update `GUMLOOP_SETUP.md` with PASS/FAIL results

### Step 6: Finalize Documentation (5 min)
1. Review `GUMLOOP_SETUP.md`
2. Fill in all [TODO] items
3. Update status to "COMPLETE"
4. Commit changes to git

---

## Quick Checklist

Copy this to track your progress:

```
[ ] Step 1: Gumloop account created
[ ] Step 2a: Anthropic API key obtained
[ ] Step 2b: CourtListener API key obtained
[ ] Step 2c: Firebase API key obtained
[ ] Step 3a: Anthropic integration configured in Gumloop
[ ] Step 3b: CourtListener integration configured in Gumloop
[ ] Step 3c: Firebase integration configured in Gumloop
[ ] Step 4: Webhook endpoint created
[ ] Step 5a: Claude API test PASSED
[ ] Step 5b: CourtListener API test PASSED
[ ] Step 5c: Firebase API test PASSED
[ ] Step 5d: Webhook test PASSED
[ ] Step 6: GUMLOOP_SETUP.md fully updated
[ ] All files committed to git
```

---

## Files to Update During Setup

As you complete each step, update these files:

1. **`GUMLOOP_SETUP.md`**
   - Replace all [TODO] with actual values
   - Update test results (PASS/FAIL)
   - Change status to COMPLETE when done

2. **`.gumloop/credentials-template.json`**
   - Fill in workspace URL and ID
   - Fill in webhook URL
   - Note: Don't add actual API keys (they're in Gumloop)

3. **`.gumloop/quick-reference.md`**
   - Add webhook URL
   - Add workspace URL

---

## Important Security Notes

### DO NOT:
- ❌ Commit API keys to git
- ❌ Share API keys in messages or docs
- ❌ Hardcode keys in workflow definitions
- ❌ Use keys in file names

### DO:
- ✅ Store all keys in Gumloop's credential store
- ✅ Use environment variables or credentials in workflows
- ✅ Enable 2FA on all accounts
- ✅ Rotate keys every 90 days

---

## Testing Commands

### Quick Test - Claude API
```bash
curl -X POST https://api.anthropic.com/v1/messages \
  -H "x-api-key: YOUR_KEY_HERE" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model": "claude-3-5-sonnet-20241022", "max_tokens": 100, "messages": [{"role": "user", "content": "Say hello"}]}'
```

### Quick Test - CourtListener
```bash
curl "https://www.courtlistener.com/api/rest/v3/search/?q=test&type=o" \
  -H "Authorization: Token YOUR_KEY_HERE"
```

### Quick Test - Firebase
```bash
curl "https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents/cases?pageSize=1&key=YOUR_KEY_HERE"
```

### Quick Test - Webhook
```bash
curl -X POST YOUR_WEBHOOK_URL_HERE \
  -H "x-api-key: laww-webhook-secret" \
  -H "Content-Type: application/json" \
  -d '{"type": "test", "message": "Integration test"}'
```

---

## Troubleshooting

### Problem: Can't find "Credentials" in Gumloop
**Solution**: Look for "Integrations" or "Settings". UI may vary. Check Gumloop documentation.

### Problem: Claude API returns 401
**Solution**:
- Verify API key is correct
- Ensure billing is enabled in Anthropic console
- Check you're using `x-api-key` header (not `Authorization`)

### Problem: Firebase returns 403
**Solution**:
- Check Firebase security rules
- Verify API key has Firestore access
- Try OAuth authentication instead of API key

### Problem: Webhook not responding
**Solution**:
- Verify webhook URL is correct
- Check `x-api-key` header is included
- Look at Gumloop workflow execution logs

---

## Success Criteria

GGG-13 is complete when:

✅ Gumloop workspace created and accessible
✅ All 3 integrations (Claude, CourtListener, Firebase) configured
✅ Webhook endpoint created and secured
✅ All integration tests PASSED
✅ GUMLOOP_SETUP.md fully updated with actual values
✅ Documentation committed to git

---

## What to Report Back

When you've completed the setup, report:

1. **Gumloop workspace URL**: [Your workspace URL]
2. **Webhook endpoint URL**: [Full webhook URL]
3. **Integration test results**:
   - Claude API: PASS/FAIL
   - CourtListener API: PASS/FAIL
   - Firebase: PASS/FAIL
   - Webhook: PASS/FAIL
4. **Any issues encountered**: [Description]
5. **Time taken**: [Approximate minutes]

---

## Next Steps After GGG-13

Once this is complete, proceed to:

- **GGG-14**: Build 9 workflows in Gumloop
  - Use templates in `.gumloop/workflow-templates.md`
  - Each workflow uses the integrations set up here

- **GGG-15**: Build intelligent agents
  - Combine workflows into agents
  - Add decision logic and routing

---

## Support Resources

- **Gumloop Docs**: https://docs.gumloop.com
- **Anthropic Docs**: https://docs.anthropic.com
- **CourtListener API**: https://www.courtlistener.com/api/rest-info/
- **Firebase REST API**: https://firebase.google.com/docs/firestore/use-rest-api

---

## Files Created for This Task

All files are in: `c:\Users\mickk\laww-1\`

```
laww-1/
├── GUMLOOP_SETUP.md              ← Main tracking doc (update as you go)
├── gumloop-setup-guide.md        ← Step-by-step guide
├── test-integrations.md          ← Test scripts
├── GGG-13-INSTRUCTIONS.md        ← This file
└── .gumloop/
    ├── credentials-template.json ← Credential tracking template
    ├── quick-reference.md        ← Quick reference
    └── workflow-templates.md     ← Templates for GGG-14
```

---

**Good luck with the setup! Follow the guide and update GUMLOOP_SETUP.md as you go.**
