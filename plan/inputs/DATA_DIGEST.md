# DATA_DIGEST (script-generated, factual; no verdicts inferred)

Counts: 20 findings, 10 scanner rules, 12 historical cases.

## Findings (CASE-xxx). Lines are 1-based inclusive. 'Unprovided imports' = imports outside java/jakarta/spring/slf4j and not matching a file in the case folder.

| ID | CWE | Sev | ScanConf | Repo | Flagged file:lines | Files(LOC) | Unprovided imports |
|---|---|---|---|---|---|---|---|
| CASE-001 | 862 | HIGH | medium | reporting-module | ReportRepository.java:35-40 | CurrentUser(15), CurrentUserResolver(34), Report(8), ReportAccessPolicy(35), ReportController(39), ReportHeader(5), ReportRepository(48), ReportService(41) | - |
| CASE-002 | 89 | CRITICAL | high | customer-search-service | CustomerRepository.java:22-25 | CustomerRepository(34), CustomerSearchController(31), CustomerSearchService(33), CustomerSummary(5), SearchCriteria(5), SearchCriteriaValidator(27) | - |
| CASE-003 | 22 | HIGH | medium | document-vault | FileStorageGateway.java:14-23 | DocumentDownloadController(35), DocumentService(25), FileStorageGateway(33), StoragePathResolver(45) | - |
| CASE-004 | 89 | CRITICAL | low | inventory-ledger | LedgerQueryService.java:29-34 | LedgerController(29), LedgerEntry(9), LedgerFilter(45), LedgerQueryService(37), LedgerStore(17) | - |
| CASE-005 | 79 | HIGH | high | community-forum | ThreadPageRenderer.java:14-19 | HtmlEscaper(28), Post(7), PostService(40), PostView(5), PostViewMapper(29), ThreadController(45), ThreadPageRenderer(25) | - |
| CASE-006 | 862 | HIGH | medium | payroll-admin | PayrollRepository.java:17-24 | PayrollAccessPolicy(20), PayrollExportController(40), PayrollExportService(49), PayrollRepository(33), PayrollSummary(7), PayslipRow(8), SecurityConfig(24) | - |
| CASE-007 | 89 | CRITICAL | high | order-history | OrderHistoryRepository.java:27-44 | OrderHistoryController(35), OrderHistoryRepository(51), OrderRow(9), OrderStatus(6) | - |
| CASE-008 | 601 | MEDIUM | medium | identity-portal | LoginController.java:33-34 | AuthenticationService(30), LoginController(37), PortalSettings(16), ReturnUrlPolicy(53) | - |
| CASE-009 | 22 | HIGH | high | media-archive | MediaFileReader.java:13-21 | FileNameChecker(24), MediaController(32), MediaFileReader(23), ThumbnailService(45) | - |
| CASE-010 | 862 | HIGH | medium | subscription-hub | SubscriptionRepository.java:15-20 | EntitlementClientConfig(22), SubscriptionController(27), SubscriptionRepository(27), SubscriptionService(32) | io.hackathon.sample.entitlements.EntitlementClientBuilder, io.hackathon.sample.entitlements.EntitlementService, io.hackathon.sample.entitlements.EntitlementService.Action |
| CASE-011 | 285 | HIGH | medium | billing-workspace | InvoiceRepository.java:28-35 | Caller(7), CallerFactory(21), Invoice(5), InvoiceController(36), InvoiceOwnershipVerifier(21), InvoiceRepository(37), InvoiceService(33), InvoiceUpdateRequest(11) | com.example.training.billing.model.InvoiceUpdateRequest.LineItem |
| CASE-012 | 79 | HIGH | low | knowledge-base | ArticlePageBuilder.java:14-19 | Article(5), ArticleController(37), ArticlePageBuilder(35), ArticleRepository(33), ArticleService(42), TextEscaper(19) | - |
| CASE-013 | 434 | HIGH | medium | claims-intake | AttachmentStorage.java:22-30 | AttachmentController(31), AttachmentService(35), AttachmentStorage(32), DetectedType(24), UploadPolicy(59), WebResourceConfig(17) | - |
| CASE-014 | 306 | HIGH | high | telemetry-gateway | TelemetryIngestController.java:22-26 | DeviceTokenFilter(35), DeviceTokenVerifier(69), IngestSecurityConfig(32), MetricBatch(11), MetricIngestService(30), TelemetryIngestController(29) | - |
| CASE-015 | 601 | MEDIUM | low | partner-login-bridge | SsoCallbackController.java:32-33 | BridgeSettings(11), DestinationChecker(25), SsoCallbackController(36), SsoTokenExchange(37) | org.demo.security.bridge.sso.SsoTokenExchange.SsoIdentity |
| CASE-016 | 306 | CRITICAL | medium | device-provisioning | ProvisioningController.java:23-27 | ActivationRequest(5), ActivationResult(5), DeviceRegistry(28), FactoryFloorSecurityConfig(25), MtlsProvisioningSecurityConfig(23), ProvisioningController(30), ProvisioningService(32) | - |
| CASE-017 | 532 | MEDIUM | medium | payment-notifications | PaymentEventHandler.java:21-21 | NotificationSender(35), PaymentEvent(37), PaymentEventHandler(29), SensitiveDataMasker(30), WebhookController(25) | - |
| CASE-018 | 798 | CRITICAL | high | warehouse-sync | WarehouseDataSourceConfig.java:13-14 | InventorySnapshotRepository(32), InventorySyncJob(34), UpstreamFeedClient(37), WarehouseCredentialsProperties(8), WarehouseDataSourceConfig(32) | com.zaxxer.hikari.HikariDataSource |
| CASE-019 | 89 | CRITICAL | medium | analytics-query | SessionAnalyticsRepository.java:24-27 | SessionAnalyticsController(31), SessionAnalyticsRepository(30), SessionQueryService(30), SessionRow(7), SortSpec(9), SortSpecParser(31) | io.hackathon.sample.analytics.model.SortSpec.Direction |
| CASE-020 | 79 | HIGH | medium | newsletter-composer | NewsletterRenderer.java:22-24 | MarkupConfig(24), NewsletterIssue(5), NewsletterPreviewController(37), NewsletterRenderer(29), NewsletterService(31) | org.demo.security.markup.MarkupPolicy, org.demo.security.markup.MarkupPolicyLoader, org.demo.security.markup.MarkupSanitizer |

Totals: 111 Java files, 3030 lines. Only .java files exist in the package (no pom.xml, no yml/properties, no tests dir, no inventory file).

## Scanner messages

- CASE-001: Data access method returns a report record by identifier without an authorization check in the same method.
- CASE-002: String concatenation used to build an SQL statement that is passed to JdbcTemplate.query.
- CASE-003: Request-derived path reaches Files.newInputStream.
- CASE-004: Request-controlled filter values passed to a data-access method that issues database queries.
- CASE-005: User-supplied post content appended to an HTML response via StringBuilder.
- CASE-006: Data access method returns payroll records for a period without an authorization check in the same method.
- CASE-007: SQL statement assembled with StringBuilder and executed with JdbcTemplate.query.
- CASE-008: Request parameter influences the target of HttpServletResponse.sendRedirect.
- CASE-009: Request-derived path reaches Files.readAllBytes.
- CASE-010: State-changing data access method updates a subscription by identifier without an authorization check in the same method.
- CASE-011: Record updated by client-supplied identifier without an ownership predicate in the update statement.
- CASE-012: Persisted article content appended to an HTML response via StringBuilder.
- CASE-013: Bytes from a multipart upload are written to the filesystem.
- CASE-014: Externally reachable state-changing endpoint declares no authentication requirement.
- CASE-015: Request parameter influences the target of HttpServletResponse.sendRedirect.
- CASE-016: Externally reachable state-changing endpoint declares no authentication requirement.
- CASE-017: Object containing fields named cardNumber and cardholderEmail is passed to a logger.
- CASE-018: String literal assigned to a credential-like identifier and passed to a DataSource.
- CASE-019: Non-constant value concatenated into ORDER BY clause of an SQL statement.
- CASE-020: Persisted rich-text content appended to an HTML response.

## Scanner rules (id: detects | known_limitations)

- CWE-22-SYNTH [Improper Limitation of a Pathname to a Restricted Directory (Path Traversal), default HIGH]: Reports java.nio/java.io file APIs that receive a Path or String derived from request data. | LIMITS: Recognises only built-in FilenameUtils.getName as a sanitiser. ; Does not evaluate normalize() + startsWith() containment logic. ; Treats any custom validator as opaque.
- CWE-285-SYNTH [Improper Authorization, default HIGH]: Reports UPDATE/DELETE statements keyed only by a client-supplied identifier with no owner/tenant predicate in the statement. | LIMITS: Looks only at the SQL statement, not at service-layer ownership checks. ; Does not model row locks or transactions.
- CWE-306-SYNTH [Missing Authentication for Critical Function, default HIGH]: Reports state-changing HTTP handlers lacking authentication annotations and not matched by a SecurityFilterChain rule the scanner can resolve statically. | LIMITS: Does not resolve servlet FilterRegistrationBean URL patterns. ; Does not evaluate @ConditionalOnProperty or profile activation. ; Has no access to runtime configuration sources.
- CWE-434-SYNTH [Unrestricted Upload of File with Dangerous Type, default HIGH]: Reports MultipartFile content or bytes written to the file system. | LIMITS: Does not recognise magic-byte validation. ; Does not evaluate whether storage is web-accessible.
- CWE-532-SYNTH [Insertion of Sensitive Information into Log File, default MEDIUM]: Reports logger calls whose arguments include identifiers or object types containing members with sensitive names (password, token, card, email, ssn, account). | LIMITS: Does not evaluate toString() overrides. ; Does not inspect logging encoder configuration.
- CWE-601-SYNTH [URL Redirection to Untrusted Site (Open Redirect), default MEDIUM]: Reports sendRedirect/"redirect:" view names whose argument derives from request data. | LIMITS: Treats any helper method as opaque; cannot judge allowlist quality. ; Does not evaluate URI parsing or host comparison logic.
- CWE-79-SYNTH [Improper Neutralization of Input During Web Page Generation (Cross-site Scripting), default HIGH]: Reports values appended to HTML markup (StringBuilder/String concatenation) returned with text/html, when the value originates from request data or persistent storage. | LIMITS: Recognises only Spring HtmlUtils.htmlEscape as an encoder. ; Does not follow encoding performed in mapper or view-model classes. ; Cannot evaluate third-party sanitizer policies.
- CWE-798-SYNTH [Use of Hard-coded Credentials, default CRITICAL]: Reports non-empty string literals assigned to identifiers matching credential names (password, secret, apiKey, token) or passed to known credential setters. | LIMITS: Cannot tell test fixtures from production code by itself. ; Does not check whether externalised properties are actually used.
- CWE-862-SYNTH [Missing Authorization, default HIGH]: Reports public data-access methods that read or modify records by identifier when the same method neither receives a principal nor invokes a recognised authorization API. | LIMITS: Evaluates authorization per method, not per call path. ; Does not recognise custom policy classes. ; Ignores HTTP-layer security configuration.
- CWE-89-SYNTH [Improper Neutralization of Special Elements used in an SQL Command (SQL Injection), default CRITICAL]: Reports SQL strings passed to JDBC/JdbcTemplate execution methods when the string is built with concatenation, StringBuilder, or String.format, or when request-derived values reach a data-access method. | LIMITS: Does not distinguish constant fragments from user data inside StringBuilder chains. ; Does not model allowlist lookups or enum conversion as sanitisers. ; Cannot analyse implementations shipped in external artifacts. ; Does not recognise bind-argument arrays built dynamically.

## Historical cases (context only; never copy disposition)

- HIST-001 CWE-862 -> LIKELY_FALSE_POSITIVE: Repository lacks authorization, but every caller passes through a service-layer policy check first.
- HIST-002 CWE-89 -> LIKELY_FALSE_POSITIVE: Dynamic SQL identifiers are safe when they come from a server-side allowlist mapping, not from the request.
- HIST-003 CWE-22 -> LIKELY_FALSE_POSITIVE: Canonicalize first, then enforce base-directory containment, before any file API call.
- HIST-004 CWE-79 -> LIKELY_FALSE_POSITIVE: Output encoding applied upstream of the HTML sink for EVERY user-controlled field.
- HIST-005 CWE-532 -> LIKELY_FALSE_POSITIVE: Sensitive fields masked in toString() of the logged object, and toString() is how the logger renders it.
- HIST-006 CWE-89 -> LIKELY_VALID_DEFECT: Partial parameterisation: one value bound, another concatenated; length checks are not neutralisation.
- HIST-007 CWE-601 -> LIKELY_VALID_DEFECT: Substring or prefix checks on redirect targets instead of parsed, exact host comparison.
- HIST-008 CWE-798 -> LIKELY_VALID_DEFECT: Literal credential used at runtime; an unused externalised-config class gives false reassurance.
- HIST-009 CWE-434 -> LIKELY_VALID_DEFECT: Extension check on client name only, original name preserved, storage under a served web root.
- HIST-010 CWE-306 -> NEEDS_MORE_EVIDENCE: Endpoint protection decided by a runtime setting whose value is not available.
- HIST-011 CWE-862 -> NEEDS_MORE_EVIDENCE: Authorization delegated to an implementation that is not available for review.
- HIST-012 CWE-79 -> NEEDS_MORE_EVIDENCE: Sanitizer effectiveness depends on an unavailable library and policy definition.
