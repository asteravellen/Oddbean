# Privacy Policy — Oddbean (Template)

> DRAFT ONLY. This template is not legal advice and is not a claim of PDP compliance. Before public release, each self-host operator must replace every placeholder, verify actual data flows and hosting behavior, document a lawful basis, and obtain qualified review.

**Last updated:** [DATE]  
**Operator / Personal Data Controller:** [LEGAL NAME OR RESPONSIBLE PERSON]  
**Privacy contact:** [CONTACT EMAIL / ADDRESS]  
**Instance URL:** [YOUR INSTANCE URL]

## 1. Operator
This is a personal self-hosted instance operated by [OPERATOR] for [DESCRIBE WHO MAY USE IT]. The operator determines the purposes and means of processing for this deployment and must assess its obligations under Indonesian Law No. 27 of 2022 on Personal Data Protection (UU PDP). The upstream Oddbean repository maintainer does not automatically operate or control independently deployed instances. If the operator allows other people to use the instance, the operator must assess the additional controller/processor, notice, consent, security, and contractual obligations that apply.

## 2. Data that may be processed
- Prompts, conversation messages, responses, and system instructions.
- API keys and provider configuration supplied for a request.
- Images, documents, and other attachments included in a request.
- Browser-local chat history, projects, files, preferences, and usage estimates.
- Hosting/security metadata such as IP address, timestamps, and request metadata, depending on hosting configuration.
- Browser requests to external services used by the interface, including Google Fonts (fonts.googleapis.com and fonts.gstatic.com), unless the operator removes or self-hosts those font resources.

## 3. API key and message flow
The current browser UI holds an API key in page memory and does not intentionally save it to browser storage or saved provider profiles. When the owner sends a request, the browser sends the key, prompt, conversation context, and selected attachments to this instance's /api/chat backend. That backend uses the key to forward the request to the AI provider. Therefore the key and request content pass through the operator's backend and are also sent to the selected provider. Do not claim that keys stay exclusively on the device or are visible only to the provider. The operator must verify actual hosting logs, monitoring, backups, and provider retention before publishing this policy.

## 4. Purposes and legal basis
Purposes: [DESCRIBE EACH SPECIFIC PURPOSE]. Lawful basis: [IDENTIFY AND DOCUMENT THE APPLICABLE BASIS UNDER UU PDP ARTICLE 20 FOR EACH PURPOSE]. If relying on consent, provide the information required by Article 21 before processing, including legality, purpose, data types, retention, processing period, and data subject rights. Record consent appropriately.

## 5. Storage and retention
- Browser workspace data: chats and assistant replies are stored in browser localStorage on the current device. Text-file contents included as chat context are also included in the saved user message. Projects, project files, preferences, and usage estimates are stored in browser storage. This storage is not encrypted by Oddbean.
- Image/PDF attachment payloads are included in the active provider request but are not intentionally written into the saved chat message by the current chat UI. Verify this behavior again after application updates.
- API keys: not intentionally persisted by the app in browser storage; transmitted to the backend for request handling.
- Backend logs and monitoring: [STATE WHETHER REQUEST BODIES, HEADERS, OR KEYS ARE LOGGED, WHERE, AND FOR HOW LONG. Configure redaction.]
- Hosting/security logs and backups: [PROVIDER, REGION, TYPES, RETENTION PERIOD].
- AI providers: processing and retention are governed by the selected provider's current terms, privacy notice, and settings. Link to each provider enabled by this instance.

## 6. Processors and cross-border transfers
Hosting: [PROVIDER, REGION, DPA/PRIVACY LINK]. AI providers: [LIST AND PRIVACY LINKS]. External font service: Google Fonts may receive browser requests and connection metadata; remove or self-host the fonts if you do not want this external request. Other processors: [LIST OR STATE NONE AFTER VERIFICATION]. If personal data is transferred outside Indonesia, assess and comply with applicable UU PDP cross-border transfer requirements, including Article 56. Self-hosting does not automatically mean all processing remains in Indonesia.

## 7. Security
The operator should use HTTPS, restrict deployment access, keep secrets out of source code and logs, redact authorization headers and request bodies, update dependencies, validate provider destinations, protect the backend against SSRF, and maintain an incident response process. Describe only controls actually implemented and verified. No application can promise absolute security.

## 8. Data subject rights
Users may have rights under applicable law to access, correct, obtain, delete, withdraw consent, object to, or otherwise exercise rights over their personal data. Requests: [PRIVACY CONTACT]. Explain identity verification, process, and applicable response timeline. Browser-local data can be managed using app controls and browser storage settings; deleting a chat does not automatically delete backups or copies already processed by hosting systems or AI providers. Text file contents already included in saved chat messages must also be deleted with those chats.

## 9. Children
[SET AN AGE POLICY AND EXPLAIN ANY PARENT/GUARDIAN CONSENT OR OTHER SAFEGUARDS REQUIRED BY LAW AND PROVIDER TERMS.]

## 10. Changes and contact
Policy changes will be published with an updated date and notice where required. Operator: [LEGAL NAME]. Contact: [CONTACT].

## Operator publication checklist
- [ ] Replace all placeholders and identify the operator/controller.
- [ ] Map purposes, lawful bases, data types, recipients, locations, and retention.
- [ ] Verify logs, telemetry, hosting region, backups, and provider settings.
- [ ] Assess processors, cross-border transfers, and relevant agreements.
- [ ] Implement rights-request and incident-response processes.
- [ ] Review age-related requirements and provider terms.
- [ ] Obtain qualified Indonesian privacy/legal review before public release.