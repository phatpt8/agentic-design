# Secure server-backed form

Use this contract to design a form that works with native browser submission and a server. It complements the [Form component](../components/inputs/form.md) and [accessible form guidance](../accessibility/practical-patterns.md#forms-label-explain-recover). The component is a presentation wrapper; it does not secure an endpoint or make an application conformant.

## Agree on the flow

Confirm the task, fields, data sensitivity, receiving endpoint, authenticated or anonymous context, authorization rules, side effects, retention, supported browsers, and whether JavaScript is optional. Ask about consequential unknowns; do not infer a backend framework or authentication strategy. Use GET only for safe retrieval and avoid sensitive information in URLs. Use an appropriate state-changing method and an HTTPS endpoint for changes. Preserve native submission and validation unless the user explicitly selects an enhancement.

## Responsibilities

| Boundary | Contract |
| --- | --- |
| Browser and UI | Use labeled controls, visible instructions, native constraints and a submit button. Client checks support recovery; users can bypass them. Do not rely on disabled controls, hidden fields or JavaScript for authorization. |
| Server input | Authenticate and authorize each operation as applicable. Independently validate field types, lengths, allowed choices and business rules; impose request and file limits. Reject ambiguous duplicate fields. Encode untrusted output for its actual context and use safe database APIs where relevant. |
| Cross-site requests | Assess CSRF when browsers automatically attach credentials. Use the framework's established protection or a server-issued token bound to the session and checked on state-changing requests. A hidden token enables native POST; never place it in a URL or log. SameSite cookies and origin checks can add defense but do not replace the chosen server-side protection. |
| Success and failure | Give a meaningful server response. Preserve safe-to-repopulate values on validation errors, associate each error with its control, and provide a discoverable error summary and useful page title. Do not repopulate passwords, one-time codes, payment data, or other sensitive values. Use an appropriate redirect after a successful POST and enforce idempotency on the server when duplicate actions matter. |
| Transport and privacy | Use HTTPS and the platform's secure session-cookie settings in deployed applications; minimize collection and avoid secrets and full form bodies in logs. Apply security headers and a content security policy appropriate to the application. |

An accessible `aria-invalid` or error message is not a security check, and client-side validation does not prevent direct requests. Avoid adding blanket validators that reject legitimate names or languages. Test the actual server and its framework, not just component markup. See [OWASP input validation](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html) and [CSRF prevention](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html).

## Run the local reference

From the Agentic Design repository with Node.js 22.18 or newer and below 26:

```sh
node examples/secure-form/server.js
```

Open the printed `http://127.0.0.1:4174/secure-form` URL. Use synthetic values. The unstyled form has no client script: submit a name, or submit two spaces to demonstrate server rejection and correction. The browser may prevent some invalid submissions before they reach the server; server validation is still required. Stop the server with Ctrl+C. Set `SECURE_FORM_PORT` to another port if needed.

The local demonstration issues an anonymous, in-memory session and server-generated hidden CSRF token, checks the token on POST, limits request size, validates the name, escapes retained values, and redirects after success. It does not store or send submitted names. It is intentionally bound to loopback and uses an HTTP-only development cookie without `Secure` because the example runs over local HTTP. The token is rotated on success; reusing an old page after another successful submission is rejected and requires opening the form again.

**Do not deploy or copy this server as production security infrastructure.** It does not implement authentication, authorization, persistent or distributed sessions, rate limiting, production session lifecycle, TLS, durable idempotency, or real data storage. Its in-memory state disappears on restart. A production integration needs framework-supported session and CSRF controls, `Secure` cookies over HTTPS, appropriate abuse protection, and review against the actual threat model. The successful page is illustrative and does not prove a record was saved.

## Verify the complete flow

1. With JavaScript disabled, submit valid values and follow the actual server response. Check native validation, keyboard order, focus visibility and form-data behavior.
2. Send direct invalid and oversized requests, including missing, duplicate, stale and cross-session tokens, without relying on browser validation. Confirm no state change; inspect response status and escaped output without exposing tokens or personal data in logs.
3. Check rejected values, a descriptive error page, summary links and field associations. Test actual keyboard and assistive-technology behavior in the supported environments.
4. Check authentication and authorization where applicable, CSRF integration, TLS and cookie settings, application-specific idempotency, failures, retries, and privacy handling. Record results and untested cases; the local fixture cannot establish these for a consumer application.
