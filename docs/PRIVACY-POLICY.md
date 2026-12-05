# Privacy policy template

> **DRAFT — NOT READY TO PUBLISH.** This template is not legal advice and does not establish compliance with Indonesia's Personal Data Protection Law (UU PDP) or any other law. The operator must replace every placeholder, verify the actual deployment and data flows, document applicable lawful bases, and obtain qualified legal/privacy review before publication.

[← Back to README](../README.md) · [Documentation index](README.md) · [Self-hosting](SELF-HOSTING.md) · [Security](SECURITY.md)

**Last updated:** [DATE]  
**Operator / controller:** [LEGAL NAME OR RESPONSIBLE PERSON]  
**Privacy contact:** [CONTACT EMAIL OR ADDRESS]  
**Instance URL:** [YOUR INSTANCE URL]

## 1. Who operates this instance

This instance is operated by **[OPERATOR]** for **[DESCRIBE WHO MAY USE IT]**. The operator determines the purposes and means of processing for this deployment and must assess obligations under applicable law, including Indonesian Law No. 27 of 2022 on Personal Data Protection (UU PDP).

The upstream Oddbean repository maintainer does not automatically operate or control independently deployed instances. If other people can use this instance, the operator must assess applicable controller/processor roles, notice, consent, security, and contractual obligations.

## 2. Information that may be processed

Depending on how this instance is configured and used, information may include:

- Prompts, conversation messages, AI responses, and instructions.
- API keys and provider configuration submitted for a request.
- Images, documents, and other supported attachments.
- Browser-local chat history, projects, project files, and preferences.
- If a user explicitly enables Cloud Sync, a snapshot of chats, Projects, project files, and active-project selection is stored in the operator’s Supabase project and associated with that authenticated account.
- Hosting and security metadata such as IP address, timestamps, and request metadata, depending on provider configuration.
- Requests to external interface resources, including Google Fonts if the operator continues to load fonts from Google's servers.

Replace this list if the deployed version or configuration differs.

## 3. How requests and API keys are handled

The current UI holds an API key in page memory and does not intentionally save it in browser storage or saved provider profiles. When a request is sent, the browser sends the key, prompt, conversation context, and supported attachments to this instance's `/api/chat` backend. The backend forwards the request to the selected AI provider.

Therefore, the key and request content pass through the operator's backend and hosting environment and are also sent to the selected provider. Do not claim that keys stay exclusively on the device or are visible only to the provider.

The operator must verify actual hosting logs, monitoring, backups, and provider retention before publishing this policy.

## 4. Purposes and lawful basis

**Purposes:** [DESCRIBE EACH SPECIFIC PURPOSE AND WHY THE DATA IS NEEDED.]

**Applicable lawful basis:** [IDENTIFY AND DOCUMENT THE APPLICABLE BASIS FOR EACH PURPOSE UNDER UU PDP AND OTHER RELEVANT LAW.]

If relying on consent, explain how consent is requested, recorded, and withdrawn, and provide the information required by applicable law before processing. Obtain qualified Indonesian privacy/legal advice rather than relying on this template as a compliance checklist.

## 5. Storage and retention

Describe the actual behavior of your deployed version:

- **Browser workspace data:** chats, Projects, and project files are stored in browser storage by default. This storage is not encrypted by Oddbean.
- **Optional Cloud Sync:** only after a signed-in user enables the feature and chooses Upload or Restore, a workspace snapshot is stored in the operator’s Supabase database. The snapshot is account-scoped with RLS and revision checks. It is not end-to-end encrypted; database/project operators may be able to access it. Users can pause sync or delete the cloud copy from Settings.
- **Text file context:** text file contents included in a chat may be part of the saved user message.
- **Attachments:** image/PDF binary payloads are sent with the active provider request and are not restored from browser chat history after reload or regeneration in the current app. The hosting environment and selected AI provider still process the request and may retain data under their own logs, terms, and settings. Text extracted from text-file attachments is included in the saved chat message.
- **API keys:** the app does not intentionally persist keys in browser storage; keys are transmitted to the backend for request handling.
- **Backend logs and monitoring:** [STATE WHETHER REQUEST BODIES, HEADERS, OR KEYS ARE LOGGED, WHERE, AND FOR HOW LONG. Configure redaction.]
- **Hosting logs and backups:** [IDENTIFY PROVIDER, REGION, DATA TYPES, AND RETENTION.]
- **AI providers:** processing and retention depend on the selected provider's current terms, privacy notice, and account settings. List each provider enabled by this instance.

Deleting a chat in the browser does not automatically delete copies already processed by hosting systems or AI providers, nor does it necessarily remove backups.

## 6. Service providers and international transfers

**Hosting provider and region:** [PROVIDER, REGION, PRIVACY/DPA LINK]  
**AI providers:** [LIST PROVIDERS AND PRIVACY LINKS]  
**External font resources:** [STATE WHETHER GOOGLE FONTS IS USED OR FONTS ARE SELF-HOSTED]  
**Other processors:** [LIST ALL VERIFIED PROCESSORS OR EXPLAIN.]

Assess applicable cross-border transfer requirements, including UU PDP Article 56 where relevant. Self-hosting does not automatically mean all processing remains in Indonesia.

## 7. Security

Describe only controls that are actually enabled and verified in this deployment. Possible measures include HTTPS, restricted deployment access, secret management, log redaction, dependency updates, provider destination validation, outbound network restrictions, rate limiting, and an incident-response process.

No application or hosting configuration can promise absolute security. See the [Security guide](SECURITY.md).

## 8. Data subject requests and rights

Explain the rights available under applicable law and how a person can exercise them.

**Privacy request contact:** [CONTACT]  
**Identity verification process:** [DESCRIBE]  
**Request handling process and applicable timeline:** [DESCRIBE]

Browser-local data may be managed through the app and browser settings. Deleting a chat does not automatically remove copies held by hosting systems, backups, or AI providers.

## 9. Children and age-related safeguards

[SET AN AGE POLICY. EXPLAIN ANY PARENT/GUARDIAN CONSENT, AGE-APPROPRIATE DESIGN, OR OTHER SAFEGUARDS REQUIRED BY APPLICABLE LAW AND PROVIDER TERMS.]

## 10. Changes and contact

Explain how policy changes will be published and how users will be notified where required.

**Operator:** [LEGAL NAME OR RESPONSIBLE PERSON]  
**Contact:** [CONTACT DETAILS]

## Operator publication checklist

- [ ] Replace every placeholder and identify the operator/controller.
- [ ] Map purposes, lawful bases, data types, recipients, locations, and retention.
- [ ] Verify logs, telemetry, hosting region, backups, and provider settings.
- [ ] Assess processors, cross-border transfers, and applicable agreements.
- [ ] Implement rights-request and incident-response processes.
- [ ] Review age-related requirements and provider terms.
- [ ] Obtain qualified Indonesian privacy/legal review before publication.
