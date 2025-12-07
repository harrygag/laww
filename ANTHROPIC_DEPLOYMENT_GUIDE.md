# Anthropic AI Integration Deployment Guide

This guide explains how to deploy the in-app AI workflows using Anthropic Claude.

## 🎯 Architecture Overview

**In-App AI (Anthropic Claude) - 8 Workflows:**
- ✅ Letter Drafter
- ✅ Email Composer
- ✅ Deposition Prep
- ✅ Discovery Drafting
- ✅ Claim Analysis
- ✅ Medical Records AI
- ✅ Mediation Position
- ✅ Case Intake

**Gumloop (Complex Integrations) - 1 Workflow:**
- 🔄 Calendar Scheduling (Outlook API integration)

## 📋 Prerequisites

1. **Anthropic API Key**
   - Sign up at https://console.anthropic.com
   - Generate an API key
   - Cost: ~$3 per million input tokens, ~$15 per million output tokens (Claude 3.5 Sonnet)

2. **Firebase CLI** installed
   ```bash
   npm install -g firebase-tools
   firebase login
   ```

3. **Python 3.11** for Firebase Functions

## 🚀 Deployment Steps

### Step 1: Set Anthropic API Key

```bash
firebase functions:config:set anthropic.api_key="YOUR_ANTHROPIC_API_KEY"
```

### Step 2: Deploy Firebase Functions

```bash
cd functions
pip install -r requirements.txt
cd ..
firebase deploy --only functions
```

This will deploy:
- `run_legal_workflow` - Main workflow execution function
- `list_workflows` - List available workflows
- `get_workflow_result` - Retrieve workflow results

### Step 3: Verify Deployment

1. Check Firebase Console: https://console.firebase.google.com/project/laww-aecab/functions
2. You should see 3 functions deployed
3. Test with a simple workflow:

```bash
curl -X POST https://us-central1-laww-aecab.cloudfunctions.net/run_legal_workflow \
  -H "Content-Type: application/json" \
  -d '{
    "caseId": "test-case-123",
    "workflowType": "letter-drafting",
    "userId": "test-user",
    "inputs": {
      "recipientType": "opposing_counsel",
      "purpose": "Settlement Demand",
      "tone": "professional",
      "keyPoints": "Client injured in car accident. Demand $100k settlement.",
      "caseNumber": "PI-2024-001",
      "clientName": "John Doe"
    }
  }'
```

## 📊 How It Works

### Workflow Routing Logic

The `run_workflow.py` function automatically routes workflows:

```python
IN_APP_AI_WORKFLOWS = {
    'letter-drafting',      # → Anthropic Claude
    'email-composer',       # → Anthropic Claude
    'depo-prep',           # → Anthropic Claude
    'discovery-drafting',  # → Anthropic Claude
    'claim-analysis',      # → Anthropic Claude
    'medical-records',     # → Anthropic Claude
    'mediation-position',  # → Anthropic Claude
    'case-intake'          # → Anthropic Claude
}

GUMLOOP_WORKFLOWS = {
    'calendar-scheduling'  # → Gumloop (Outlook integration)
}
```

### Firestore Result Structure

Results are saved to the `laww` database in `workflowResults` collection:

```json
{
  "userId": "user-abc",
  "caseId": "case-123",
  "workflowType": "letter-drafting",
  "workflowName": "Letter Drafter",
  "executionMethod": "anthropic",  // or "gumloop"
  "executionTime": 2341,  // milliseconds
  "status": "APPROVED",
  "output": {
    "result": "...",  // AI-generated content
    "model": "claude-3-5-sonnet-20241022",
    "usage": {
      "input_tokens": 1234,
      "output_tokens": 567
    }
  },
  "createdAt": "2024-12-01T12:00:00Z"
}
```

## 💰 Cost Estimation

### Anthropic Claude 3.5 Sonnet Pricing

- Input: ~$3 per million tokens
- Output: ~$15 per million tokens

### Example Costs

**Letter Drafting (typical):**
- Input: ~1,500 tokens (system + user prompt + case context)
- Output: ~800 tokens (full letter)
- Cost: (1.5k × $3/M) + (0.8k × $15/M) = $0.0045 + $0.012 = **~$0.016 per letter**

**Medical Records Analysis (large):**
- Input: ~8,000 tokens (system + user prompt + medical records)
- Output: ~2,000 tokens (comprehensive analysis)
- Cost: (8k × $3/M) + (2k × $15/M) = $0.024 + $0.03 = **~$0.054 per analysis**

**Monthly Estimate:**
- 100 letters × $0.016 = $1.60
- 50 discovery drafts × $0.02 = $1.00
- 30 medical analyses × $0.054 = $1.62
- 50 misc workflows × $0.02 = $1.00
- **Total: ~$5-10/month** for moderate usage

Compare to Gumloop:
- Gumloop charges per workflow execution
- In-app AI is typically 5-10x cheaper for text generation
- Gumloop still valuable for complex integrations (Outlook, etc.)

## 🔧 Troubleshooting

### Error: "ANTHROPIC_API_KEY environment variable not set"

**Solution:**
```bash
firebase functions:config:set anthropic.api_key="your-key-here"
firebase deploy --only functions
```

### Error: "Workflow execution failed"

**Check logs:**
```bash
firebase functions:log --only run_legal_workflow
```

### Slow execution times

Claude 3.5 Sonnet typically responds in 2-5 seconds. If slower:
- Check prompt length (trim unnecessary context)
- Consider using Claude 3 Haiku for simpler workflows (faster, cheaper)

## 🎨 Frontend Integration

The frontend automatically routes workflows correctly. No changes needed!

Users will see:
- ✅ Toast notifications on success/error
- ⏱️ Execution time in results
- 🤖 Execution method badge ("anthropic" or "gumloop")
- 💾 Results saved to Firestore automatically

## 📱 Using HIPAA Zone

Access at: https://laww-aecab.web.app/hipaa-zone

**Features:**
- 100% client-side document redaction
- No data sent to servers (HIPAA compliant)
- Auto-detect PHI (names, SSN, phone, email, MRN, DOB, addresses)
- Manual find & replace
- Preview redacted text
- Download redacted documents

**Workflow:**
1. Upload .txt file or paste text
2. Click "Scan for PHI" to auto-detect sensitive info
3. Add manual replacements if needed
4. Preview redacted version
5. Download clean document

## 🔐 Security Notes

**In-App AI:**
- Data is sent to Anthropic API (encrypted in transit)
- Anthropic does NOT train on API data
- Data retention: 30 days for abuse monitoring only
- HIPAA-compliant when using Anthropic's Enterprise plan

**HIPAA Zone:**
- 100% client-side processing
- No data leaves the browser
- Safe for PHI/PII redaction

**Gumloop:**
- Only used for Calendar Scheduling
- Configure Gumloop for HIPAA compliance if needed

## 📞 Support

**Anthropic Issues:**
- Console: https://console.anthropic.com
- Docs: https://docs.anthropic.com
- Status: https://status.anthropic.com

**Firebase Issues:**
- Console: https://console.firebase.google.com
- Logs: `firebase functions:log`

**Application Issues:**
- Check browser console
- Check Firebase Functions logs
- Check Firestore for saved results

## ✅ Deployment Checklist

- [ ] Anthropic API key obtained
- [ ] Firebase Functions config set: `firebase functions:config:set anthropic.api_key="..."`
- [ ] Requirements installed: `pip install -r functions/requirements.txt`
- [ ] Functions deployed: `firebase deploy --only functions`
- [ ] Test workflow execution via frontend or curl
- [ ] Check Firestore for saved results
- [ ] Verify execution method shows "anthropic" for AI workflows
- [ ] Test HIPAA Zone for document redaction

## 🚀 Next Steps

1. Deploy Functions (see Step 2 above)
2. Test each workflow type
3. Monitor costs in Anthropic Console
4. For Calendar Scheduling, set up Gumloop workflow
5. Train users on HIPAA Zone for document redaction

---

**Ready to deploy!** The frontend is already live at https://laww-aecab.web.app with all the UI improvements and HIPAA Zone feature.
