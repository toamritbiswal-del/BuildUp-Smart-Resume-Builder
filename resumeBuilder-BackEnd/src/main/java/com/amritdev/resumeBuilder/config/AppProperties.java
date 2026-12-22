package com.amritdev.resumeBuilder.config;

/**
 * AppProperties — Type-Safe Custom Configuration Properties
 *
 * CONCEPTS USED:
 *
 * 1. Why this class exists — The "unknown property" problem
 *    - Spring Boot validates properties in application.properties against its own metadata.
 *    - Built-in properties (spring.mail.*, spring.data.*) are known — they have metadata.
 *    - Custom properties like `app.base-url` are flagged as "unknown" by the IDE
 *      because no metadata file tells Spring they are intentional.
 *    - This class registers `app.*` as a known, valid prefix, remoing the warning.
 *
 * 2. @ConfigurationProperties(prefix = "app")
 *    - Tells Spring: "bind all properties starting with `app.` to the fields of this class."
 *    - Binding rules:
 *      → `app.base-url`  (kebab-case in .properties) maps to `baseUrl` (camelCase in Java)
 *      → Spring automatically converts between naming conventions (relaxed binding).
 *    - Alternative to @Value("${app.base-url}") — both read the same property, but:
 *      → @ConfigurationProperties: groups related properties, gives IDE support, type-safe
 *      → @Value: simpler for a single property in a single class
 *
 * 3. @Component
 *    - Registers this class as a Spring bean so it can be @Autowired or constructor-injected.
 *    - Without @Component (or @Bean in a @Configuration class), Spring won't process
 *      the @ConfigurationProperties binding.
 *
 * 4. spring-boot-configuration-processor (in pom.xml)
 *    - An annotation processor that reads @ConfigurationProperties classes at compile time.
 *    - Generates: META-INF/spring-configuration-metadata.json
 *    - The IDE reads this file to provide:
 *      → Autocompletion for custom properties in application.properties
 *      → Validation (no more "unknown property" warnings)
 *    - Marked optional=true → NOT bundled in the final JAR, compile-time only.
 *
 * 5. How to inject and use AppProperties elsewhere:
 *    - Constructor injection (preferred):
 *        private final AppProperties appProperties;
 *        // then: appProperties.getBaseUrl()
 *    - Or keep using @Value("${app.base-url}") in individual classes — both are valid.
 */

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "app") // Binds all app.* properties in application.properties
public class AppProperties {

    // Bound from: app.base-url = http://localhost:8080
    // Kebab-case (app.base-url) → camelCase (baseUrl) via Spring's relaxed binding
    private String baseUrl;
    private String frontendUrl;

    public String getBaseUrl() {
        return baseUrl;
    }

    public void setBaseUrl(String baseUrl) {
        // Spring calls this setter automatically during application startup
        this.baseUrl = baseUrl;
    }

    public String getFrontendUrl() {
        return frontendUrl;
    }

    public void setFrontendUrl(String frontendUrl) {
        this.frontendUrl = frontendUrl;
    }
}
