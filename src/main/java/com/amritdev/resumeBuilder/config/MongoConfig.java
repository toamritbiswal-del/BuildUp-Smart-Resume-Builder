package com.amritdev.resumeBuilder.config;

/**
 * MongoConfig — MongoDB Configuration Class
 *
 * CONCEPTS USED:
 *
 * 1. @Configuration
 *    - Marks this class as a source of Spring bean definitions.
 *    - Spring processes it during startup to apply any configuration it contains.
 *    - Equivalent to an XML <beans> block in older Spring apps.
 *    - Even if the class body is empty, the annotations on it still take effect.
 *
 * 2. @EnableMongoAuditing
 *    - Activates Spring Data MongoDB's auditing feature.
 *    - "Auditing" means automatically tracking who created/modified a document and when.
 *    - Once enabled, MongoDB will automatically populate these annotated fields in your
 *      document (User.java) whenever a save() or update() is triggered:
 *      → @CreatedDate       → set once when the document is first saved
 *      → @LastModifiedDate  → updated every time the document is saved
 *      → @CreatedBy         → set to the current user (requires AuditorAware bean)
 *      → @LastModifiedBy    → updated to the current user on each save
 *    - WITHOUT this annotation, @CreatedDate and @LastModifiedDate in User.java
 *      would never be populated — they'd always remain null.
 *
 * 3. Why a separate config class?
 *    - @EnableMongoAuditing could technically go on the main application class,
 *      but separating it into a dedicated MongoConfig class follows the
 *      Single Responsibility Principle — each config class handles one concern.
 *    - This also makes it easy to add more MongoDB-specific config here later
 *      (e.g., custom converters, index creation, connection settings).
 */

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;

@Configuration // Tells Spring: this class contains configuration
@EnableMongoAuditing // Activates @CreatedDate and @LastModifiedDate in @Document classes
public class MongoConfig {
    // No bean definitions needed right now — @EnableMongoAuditing does the work via
    // the annotation alone
}
