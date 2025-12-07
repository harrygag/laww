# Gumloop Setup for LAWW Legal Assistant

## Status: IN PROGRESS

## Workspace Information
- **Workspace URL**: [TODO: Add after creating workspace]
- **Workspace ID**: [TODO: Add after creating workspace]
- **Workspace Name**: laww-legal
- **Created Date**: 2025-11-30

---

## Webhook Endpoints

### Main Legal Assistant Webhook
- **Endpoint Path**: /webhook/legal-assistant
- **Full URL**: [TODO: Add full Gumloop-generated URL]
- **Method**: POST
- **Authentication**: Header-based
- **Header Name**: x-api-key
- **API Key**: laww-webhook-secret

### Webhook Security
```json
{
  "required_headers": {
    "x-api-key": "laww-webhook-secret",
    "Content-Type": "application/json"
  }
}
```

---

## Integrations Configured

### 1. Claude API (Anthropic)
- **Status**: [TODO: ✓ VERIFIED / ✗ PENDING]
- **Credential Name**: Anthropic API
- **Model**: claude-3-5-sonnet-20241022
- **API Console**: https://console.anthropic.com
- **Configuration**:
  ```json
  {
    "api_key": "[Stored securely in Gumloop]",
    "model": "claude-3-5-sonnet-20241022",
    "max_tokens": 4096
  }
  ```

### 2. CourtListener API
- **Status**: [TODO: ✓ VERIFIED / ✗ PENDING]
- **Credential Name**: CourtListener API
- **Base URL**: https://www.courtlistener.com/api/rest/v3/
- **API Signup**: https://www.courtlistener.com/api/
- **Configuration**:
  ```json
  {
    "api_key": "[Stored securely in Gumloop]",
    "base_url": "https://www.courtlistener.com/api/rest/v3/"
  }
  ```

### 3. Firebase REST API
- **Status**: [TODO: ✓ VERIFIED / ✗ PENDING]
- **Credential Name**: Firebase REST API
- **Project ID**: laww-aecab
- **Firestore URL**: https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents
- **Firebase Console**: https://console.firebase.google.com/project/laww-aecab
- **Configuration**:
  ```json
  {
    "project_id": "laww-aecab",
    "api_key": "[Stored securely in Gumloop]",
    "firestore_url": "https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents"
  }
  ```

### 4. Slack (Optional)
- **Status**: [TODO: ✓ CONFIGURED / ✗ NOT CONFIGURED]
- **Credential Name**: Slack Webhook
- **Webhook URL**: [TODO: If configured]

---

## Test Results

### Claude API Test
- **Date**: [TODO]
- **Result**: [PASS/FAIL]
- **Test Query**: "Summarize the concept of legal precedent in 2 sentences."
- **Response**: [TODO: Add response snippet]
- **Notes**: [TODO: Any issues or observations]

### CourtListener API Test
- **Date**: [TODO]
- **Result**: [PASS/FAIL]
- **Test Query**: Search for "Brown v. Board of Education"
- **Response Status**: [TODO: HTTP status code]
- **Results Returned**: [TODO: Number of results]
- **Notes**: [TODO: Any issues or observations]

### Firebase Test
- **Date**: [TODO]
- **Result**: [PASS/FAIL]
- **Test Operation**: List documents in 'cases' collection
- **Collection Path**: /cases
- **Documents Found**: [TODO: Count]
- **Notes**: [TODO: Any issues or observations]

### Webhook Test
- **Date**: [TODO]
- **Result**: [PASS/FAIL]
- **Test Payload**:
  ```json
  {
    "type": "test",
    "message": "Integration test for LAWW legal assistant"
  }
  ```
- **Response Status**: [TODO: HTTP status code]
- **Response Time**: [TODO: ms]
- **Notes**: [TODO: Any issues or observations]

---

## Setup Checklist

### Account & Workspace
- [ ] Gumloop account created
- [ ] Email verified
- [ ] Workspace "laww-legal" created
- [ ] Team members added (if applicable)

### Credentials Added
- [ ] Anthropic API key added to Gumloop
- [ ] CourtListener API key added to Gumloop
- [ ] Firebase API key added to Gumloop
- [ ] Slack webhook configured (optional)

### Webhook Configuration
- [ ] Webhook endpoint created
- [ ] API key authentication configured
- [ ] Webhook URL documented
- [ ] Test request sent successfully

### Integration Testing
- [ ] Claude API test passed
- [ ] CourtListener API test passed
- [ ] Firebase REST API test passed
- [ ] Webhook endpoint test passed

### Documentation
- [ ] All URLs documented
- [ ] All test results recorded
- [ ] Security considerations noted
- [ ] Next steps identified

---

## Security Notes

### API Key Management
- All API keys stored in Gumloop's secure credential store
- Keys never exposed in workflow definitions
- Keys rotated according to best practices:
  - Anthropic: Every 90 days
  - CourtListener: Every 90 days
  - Firebase: Every 90 days

### Webhook Security
- API key required in x-api-key header
- Requests without valid key rejected
- Rate limiting configured (if available in Gumloop)
- Request logging enabled for audit trail

### Access Control
- Gumloop workspace access limited to authorized team members
- 2FA enabled on Gumloop account
- Firebase security rules enforced
- Principle of least privilege applied

---

## Next Steps (Post-Setup)

### Immediate
1. **GGG-14**: Build 9 core workflows in Gumloop
   - Case search and retrieval
   - Legal research assistant
   - Document analysis
   - Citation verification
   - Timeline generation
   - Similar case finder
   - Legal concept explanation
   - Argument strength analyzer
   - Brief summarizer

2. **GGG-15**: Build intelligent agents
   - Legal research agent
   - Case analysis agent
   - Document processing agent

### Future Enhancements
- Set up monitoring and alerting
- Configure workflow error handling
- Implement usage analytics
- Add additional integrations as needed

---

## Troubleshooting

### Common Issues

**Claude API "Unauthorized" Error**
- Verify API key is correct in Gumloop credentials
- Check API key hasn't expired
- Ensure billing is set up in Anthropic console

**CourtListener Rate Limiting**
- Free tier has rate limits
- Implement exponential backoff
- Consider upgrading if needed

**Firebase Permission Denied**
- Verify API key has Firestore access
- Check Firebase security rules
- Ensure project ID is correct

**Webhook Not Receiving Requests**
- Verify webhook URL is correct
- Check x-api-key header is included
- Confirm Content-Type is application/json

---

## Contact & Support

### Gumloop Support
- Documentation: https://docs.gumloop.com
- Support: support@gumloop.com

### API Documentation
- Anthropic: https://docs.anthropic.com
- CourtListener: https://www.courtlistener.com/api/rest/v3/
- Firebase: https://firebase.google.com/docs/firestore/use-rest-api

---

**Last Updated**: 2025-11-30
**Updated By**: Riley (Integrations)
**Status**: Awaiting manual setup completion
