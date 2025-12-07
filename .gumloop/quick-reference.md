# Gumloop Quick Reference

## Essential URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Gumloop Workspace | [TODO] | Main workspace |
| Anthropic Console | https://console.anthropic.com | API keys |
| CourtListener API | https://www.courtlistener.com/api/ | Legal database |
| Firebase Console | https://console.firebase.google.com/project/laww-aecab | Backend |
| Gumloop Docs | https://docs.gumloop.com | Documentation |

---

## Webhook Endpoint

**Main Webhook URL**: [TODO: Add after setup]

### Usage Example
```bash
curl -X POST [WEBHOOK_URL] \
  -H "x-api-key: laww-webhook-secret" \
  -H "Content-Type: application/json" \
  -d '{"action": "research", "query": "legal question here"}'
```

---

## API Endpoints Quick Reference

### Claude API
```
POST https://api.anthropic.com/v1/messages
Headers:
  x-api-key: [YOUR_KEY]
  anthropic-version: 2023-06-01
  content-type: application/json
```

### CourtListener
```
GET https://www.courtlistener.com/api/rest/v3/search/
Headers:
  Authorization: Token [YOUR_KEY]
Query Params:
  q: search query
  type: o (opinions)
```

### Firebase Firestore
```
GET https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents/{collection}
Query Params:
  key: [YOUR_API_KEY]
  pageSize: number of results
```

---

## Gumloop Credential Names

Use these exact names when referencing credentials in workflows:

- **Anthropic API** - Claude integration
- **CourtListener API** - Legal case search
- **Firebase REST API** - Database access
- **Slack Webhook** - Notifications (optional)

---

## Common Workflow Patterns

### Pattern 1: Legal Research
1. Webhook trigger
2. Extract query from request
3. Call Claude to analyze query
4. Search CourtListener for cases
5. Store results in Firebase
6. Return response

### Pattern 2: Case Analysis
1. Webhook trigger with case ID
2. Fetch case from Firebase
3. Call Claude to analyze
4. Update Firebase with analysis
5. Return summary

### Pattern 3: Document Processing
1. Webhook trigger with document
2. Extract text
3. Call Claude for analysis
4. Store in Firebase
5. Return insights

---

## Error Handling Checklist

- [ ] Check HTTP status codes
- [ ] Validate API responses
- [ ] Implement retry logic for rate limits
- [ ] Log errors to Firebase
- [ ] Return user-friendly error messages
- [ ] Monitor workflow execution logs

---

## Testing Commands

### Test Claude
```bash
curl -X POST https://api.anthropic.com/v1/messages \
  -H "x-api-key: YOUR_KEY" \
  -H "anthropic-version: 2023-06-01" \
  -H "content-type: application/json" \
  -d '{"model": "claude-3-5-sonnet-20241022", "max_tokens": 100, "messages": [{"role": "user", "content": "Test"}]}'
```

### Test CourtListener
```bash
curl "https://www.courtlistener.com/api/rest/v3/search/?q=test&type=o" \
  -H "Authorization: Token YOUR_KEY"
```

### Test Firebase
```bash
curl "https://firestore.googleapis.com/v1/projects/laww-aecab/databases/(default)/documents/cases?pageSize=1&key=YOUR_KEY"
```

### Test Webhook
```bash
curl -X POST YOUR_WEBHOOK_URL \
  -H "x-api-key: laww-webhook-secret" \
  -H "Content-Type: application/json" \
  -d '{"type": "test"}'
```

---

## Rate Limits & Quotas

| Service | Free Tier Limit | Notes |
|---------|----------------|-------|
| Claude API | Pay-per-use | Check Anthropic console |
| CourtListener | Limited requests/day | Upgrade if needed |
| Firebase | Generous free tier | 50K reads/day |
| Gumloop | Varies by plan | Check workspace settings |

---

## Security Best Practices

1. **Never commit API keys** to version control
2. **Use Gumloop credentials** - don't hardcode keys
3. **Enable 2FA** on all accounts
4. **Rotate keys** every 90 days
5. **Use webhook authentication** - always require x-api-key
6. **Monitor usage** - watch for unusual patterns
7. **Limit access** - only authorized team members

---

## Troubleshooting Quick Fixes

### "Unauthorized" Error
- Check API key is correct in Gumloop credentials
- Verify header format (x-api-key vs Authorization)
- Ensure billing is enabled (Anthropic)

### "Rate Limit" Error
- Wait before retrying
- Implement exponential backoff
- Check tier limits

### "Permission Denied" (Firebase)
- Check Firebase security rules
- Verify API key has correct permissions
- Use correct authentication method

### Webhook Not Working
- Verify URL is correct
- Check x-api-key header is included
- Ensure Content-Type is application/json
- Review Gumloop execution logs

---

## Next Steps After Setup

1. ✓ Complete GGG-13 setup (this document)
2. → Build 9 workflows (GGG-14)
3. → Build intelligent agents (GGG-15)
4. → Set up monitoring and alerts
5. → Deploy to production

---

**Last Updated**: 2025-11-30
