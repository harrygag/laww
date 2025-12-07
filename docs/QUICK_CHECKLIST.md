# Gumloop Implementation - Quick Checklist

## ✅ Complete This Step-by-Step

### Phase 1: Setup (15 minutes)

- [ ] **1.1** Go to https://www.gumloop.com
- [ ] **1.2** Create account / Log in
- [ ] **1.3** Create workspace: `laww-legal`
- [ ] **1.4** Navigate to Settings → API
- [ ] **1.5** Generate API Key → Save it: `_________________`
- [ ] **1.6** Copy User ID → Save it: `_________________`
- [ ] **1.7** Confirm Project ID: `fdb6f9e9e1d541deb80dc7192fc4e0dc` ✓

### Phase 2: Create Workflows (2-3 hours)

#### Group 1: Communication Workflows

- [ ] **2.1** Letter Drafting - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → LLM (Draft) → Code (Format) → Return

- [ ] **2.2** Letter Drafting - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → LLM (Extract) → Code (Report) → Return

- [ ] **2.3** Calendar Scheduling - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Fetch) → Code (Conflicts) → LLM (Options) → Return

- [ ] **2.4** Calendar Scheduling - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Rules) → Code (Validate) → Return

- [ ] **2.5** Email Composer - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Context) → LLM (Draft) → Code (Format) → Return

- [ ] **2.6** Email Composer - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → LLM (Scan) → Code (Check) → Return

#### Group 2: Litigation Workflows

- [ ] **2.7** Deposition Prep - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Fetch) → LLM (Analyze) → LLM (Questions) → Code (Format) → Return

- [ ] **2.8** Deposition Prep - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Rules) → LLM (Review) → Return

- [ ] **2.9** Discovery Drafting - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Rules) → LLM (Draft) → Code (Format) → Return

- [ ] **2.10** Discovery Drafting - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Rules) → LLM (Analyze) → Return

- [ ] **2.11** Claim Analysis - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Standards) → LLM (Elements) → API (CourtListener) → LLM (Defenses) → Code (Report) → Return

- [ ] **2.12** Claim Analysis - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → API (CourtListener) → Code (Shepardize) → Return

#### Group 3: Case Management Workflows

- [ ] **2.13** Medical Records Analysis - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → File (OCR) → LLM (Timeline) → Code (Calculate) → LLM (Causation) → Return

- [ ] **2.14** Medical Records Analysis - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → Code (Verify) → LLM (Accuracy) → Return

- [ ] **2.15** Mediation Position Statement - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → API (Fetch) → LLM (Analyze) → LLM (Draft) → Code (Structure) → LLM (Calculate) → Return

- [ ] **2.16** Mediation Position Statement - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → Code (FactCheck) → LLM (Strategic) → Return

- [ ] **2.17** Case Intake Processing - Primary
  - Flow ID: `_________________`
  - Nodes: Webhook → Code (Extract) → LLM (Identify) → Code (SOL) → LLM (Assess) → Branch → Return

- [ ] **2.18** Case Intake Processing - Fact Checker
  - Flow ID: `_________________`
  - Nodes: Webhook → Code (Validate) → API (Conflict) → Code (Verify) → Return

### Phase 3: Configure Firebase (10 minutes)

- [ ] **3.1** Open [workflow_mapping.py](../functions/workflow_mapping.py)
- [ ] **3.2** Replace all `[YOUR_ID]` placeholders with actual Flow IDs from Phase 2
- [ ] **3.3** Save file
- [ ] **3.4** Run command:
  ```bash
  firebase functions:config:set \
    gumloop.api_key="YOUR_API_KEY_FROM_1.5" \
    gumloop.user_id="YOUR_USER_ID_FROM_1.6" \
    gumloop.project_id="fdb6f9e9e1d541deb80dc7192fc4e0dc"
  ```

### Phase 4: Get CourtListener API Key (5 minutes)

- [ ] **4.1** Go to https://www.courtlistener.com
- [ ] **4.2** Create free account / Log in
- [ ] **4.3** Navigate to: Account → API
- [ ] **4.4** Generate API Token
- [ ] **4.5** Save token: `_________________`
- [ ] **4.6** Add to each workflow that uses CourtListener API

### Phase 5: Deploy (5 minutes)

- [ ] **5.1** Download Firebase service account key:
  - Go to: https://console.firebase.google.com/project/laww-aecab/settings/serviceaccounts/adminsdk
  - Click "Generate New Private Key"
  - Save as: `functions/serviceAccountKey.json`

- [ ] **5.2** Deploy functions:
  ```bash
  cd c:\Users\mickk\laww-1
  firebase deploy --only functions
  ```

- [ ] **5.3** Wait for deployment to complete
- [ ] **5.4** Note function URLs from deployment output

### Phase 6: Test (15 minutes)

- [ ] **6.1** Test in Gumloop:
  - Open each workflow
  - Click "Test"
  - Provide sample inputs
  - Verify outputs

- [ ] **6.2** Test in app:
  - Open https://laww-aecab.web.app
  - Log in
  - Create test case
  - Run workflow
  - Verify results in Firestore

- [ ] **6.3** Check logs:
  ```bash
  firebase functions:log
  ```

### Phase 7: Verification

- [ ] **7.1** All 18 workflows created ✓
- [ ] **7.2** All Flow IDs in workflow_mapping.py ✓
- [ ] **7.3** Firebase Functions deployed ✓
- [ ] **7.4** End-to-end test passed ✓
- [ ] **7.5** Frontend working with live workflows ✓

---

## 🎉 You're Done!

Your Law Firm AI Assistant is now fully operational with:
- ✅ 9 Legal Workflows (18 total with fact checkers)
- ✅ Gumloop Integration
- ✅ Firebase Backend
- ✅ Live Frontend
- ✅ CourtListener Verification

**Live App:** https://laww-aecab.web.app

---

## 📋 Quick Reference

**Workflow Naming Pattern:**
```
[Workflow Name] - Primary
[Workflow Name] - Fact Checker
```

**Flow ID Location:**
```
URL: https://www.gumloop.com/pipeline?flow_id=abc123def456
                                                ^^^^^^^^^^^^
                                                Your Flow ID
```

**Test Each Workflow:**
```
Gumloop Dashboard → Click Workflow → Test Button → Enter Inputs → Run
```

**Update Mapping:**
```python
WORKFLOW_MAPPING = {
    'letter_drafting': {
        'primary_flow_id': 'YOUR_FLOW_ID_HERE',  # ← Paste here
        'fact_checker_flow_id': 'YOUR_FLOW_ID_HERE',
        ...
    },
    ...
}
```

---

## ⏱️ Time Estimate

| Phase | Time |
|-------|------|
| Setup | 15 min |
| Create 18 Workflows | 2-3 hours |
| Configure Firebase | 10 min |
| Get CourtListener Key | 5 min |
| Deploy | 5 min |
| Test | 15 min |
| **TOTAL** | **~3-4 hours** |

---

**Need Help?**
- See [GUMLOOP_VISUAL_GUIDE.md](GUMLOOP_VISUAL_GUIDE.md) for detailed node configurations
- See [GUMLOOP_WORKFLOW_TEMPLATES.md](../GUMLOOP_WORKFLOW_TEMPLATES.md) for complete specifications
