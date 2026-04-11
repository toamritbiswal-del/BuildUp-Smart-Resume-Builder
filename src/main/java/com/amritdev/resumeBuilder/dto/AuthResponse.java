package com.amritdev.resumeBuilder.dto;

/**
 * AuthResponse — Data Transfer Object (DTO) for Authentication Responses
 *
 * CONCEPTS USED:
 *
 * 1. DTO (Data Transfer Object) Pattern
 *    - A DTO is a plain object used to transfer data between layers (service → controller → client).
 *    - It is SEPARATE from the database document (User) intentionally:
 *      → The User document contains sensitive fields like `password`, `verificationToken`, etc.
 *      → AuthResponse only includes fields safe to send to the client.
 *    - This separation is a core security and design principle — never expose your DB model directly.
 *
 * 2. @Data (Lombok)
 *    - Generates: getters for all fields, setters for non-final fields, toString(), equals(), hashCode().
 *    - Saves you from writing ~50+ lines of boilerplate in a typical class.
 *
 * 3. @NoArgsConstructor (Lombok)
 *    - Generates a no-argument constructor: new AuthResponse()
 *    - Required by Jackson (JSON serializer/deserializer) to deserialize JSON into objects.
 *
 * 4. @AllArgsConstructor (Lombok)
 *    - Generates a constructor with ALL fields as parameters.
 *    - Useful for testing and when you want to create a fully populated object in one call.
 *
 * 5. @Builder (Lombok)
 *    - Implements the Builder design pattern.
 *    - Instead of: new AuthResponse("id", "name", "email", ...) — hard to read with many args
 *    - You write:  AuthResponse.builder().id("x").name("y").email("z").build() — self-documenting
 *    - Used in AuthService.toResponse() to construct this object from a User document.
 *
 * 6. Why @NoArgsConstructor + @AllArgsConstructor + @Builder together?
 *    - @Builder alone removes the no-args constructor, breaking Jackson deserialization.
 *    - @NoArgsConstructor restores it. @AllArgsConstructor is required by @Builder internally.
 *    - All three together = full Lombok compatibility.
 *
 * 7. LocalDateTime
 *    - Used for createdAt and updatedAt — these come directly from the User document.
 *    - In a real app, you'd typically format these as ISO strings using @JsonFormat.
 */

import java.time.LocalDateTime;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data // Getters, setters, toString, equals, hashCode
@NoArgsConstructor // No-args constructor (required by Jackson for JSON deserialization)
@AllArgsConstructor // All-args constructor (required internally by @Builder)
@Builder // Fluent builder: AuthResponse.builder().name("x").build()
public class AuthResponse {
    private String id;
    private String name;
    private String email;
    private String profileImageUrl;
    private String subscriptionPlan;
    private boolean emailVerified;
    private String token; // The verification token — null after email is verified
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    // NOTE: `password` is intentionally excluded — never send it to the client
}
