package com.amritdev.resumeBuilder.repository;

/**
 * UserRepository — Data Access Layer for User documents
 *
 * CONCEPTS USED:
 *
 * 1. MongoRepository<User, String>
 *    - A Spring Data interface for MongoDB CRUD operations.
 *    - Generic parameters: <Document type, ID type>
 *      → User: the MongoDB document class annotated with @Document
 *      → String: the type of the @Id field in User (MongoDB ObjectId stored as String)
 *    - Extends MongoRepository which itself extends CrudRepository and PagingAndSortingRepository,
 *      giving you save(), findById(), findAll(), deleteById(), count(), etc. for free.
 *    - You NEVER write an implementation class — Spring Data generates it at runtime using JDK proxies.
 *
 * 2. Derived Query Methods (Spring Data magic)
 *    - Spring Data parses the method name and generates the MongoDB query automatically.
 *    - Naming convention: find[By/All][FieldName][Condition]
 *    - Examples:
 *      → findByEmail(String email)            → db.users.findOne({ email: email })
 *      → existsByEmail(String email)          → db.users.exists({ email: email })
 *      → findByVerificationToken(String token)→ db.users.findOne({ verificationToken: token })
 *    - Field names in the method name MUST match the Java field names in the User document.
 *    - No @Query annotation needed for simple field lookups.
 *
 * 3. Optional<User>
 *    - A container that may or may not hold a value — avoids returning null.
 *    - Forces callers to explicitly handle the "not found" case:
 *      → .orElseThrow(() -> new RuntimeException("..."))  — throw if empty
 *      → .orElse(defaultValue)                            — use fallback if empty
 *      → .isPresent() / .isEmpty()                        — check before using
 *    - Used for findByEmail and findByVerificationToken because the user might not exist.
 *
 * 4. boolean existsByEmail(String email)
 *    - Returns true/false — more efficient than findByEmail + null check because
 *      MongoDB doesn't need to fetch and deserialize the full document.
 *    - Used as a guard clause in AuthService.register() to prevent duplicate emails.
 */

import java.util.Optional;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.amritdev.resumeBuilder.document.User;

public interface UserRepository extends MongoRepository<User, String> {

    // Finds a user by their email address — used for login (not yet implemented)
    // and duplicate check
    Optional<User> findByEmail(String email);

    // Fast existence check — used before registration to reject duplicate emails
    boolean existsByEmail(String email);

    // Finds a user by their email verification token — used during the
    // /verify-email flow
    Optional<User> findByVerificationToken(String token);

}
