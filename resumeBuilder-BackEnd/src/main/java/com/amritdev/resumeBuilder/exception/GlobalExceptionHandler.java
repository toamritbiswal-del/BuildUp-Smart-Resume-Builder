package com.amritdev.resumeBuilder.exception;

/**
 * GlobalExceptionHandler — Centralized Exception Handling
 *
 * CONCEPTS USED:
 *
 * 1. @RestControllerAdvice
 *    - A combination of @ControllerAdvice + @ResponseBody.
 *    - @ControllerAdvice: intercepts exceptions thrown from ANY @RestController in the app.
 *    - @ResponseBody: ensures return values are automatically serialized to JSON.
 *    - Without this class, Spring would return its own default error response (less readable).
 *    - With this class, ALL unhandled exceptions in controllers are funneled here first.
 *
 * 2. @ExceptionHandler(SomeException.class)
 *    - Marks a method as the handler for a specific exception type.
 *    - Spring matches thrown exceptions to handlers from most-specific to least-specific.
 *    - Order of specificity here: MethodArgumentNotValidException → ResourceExistsException → Exception
 *    - The most specific match wins. Exception.class is the catch-all (fallback).
 *
 * 3. Exception Hierarchy (Why order matters):
 *    - Exception (top-level)
 *      └── RuntimeException
 *          └── ResourceExistsException  (our custom)
 *      └── MethodArgumentNotValidException (Spring's validation failure)
 *    - Spring always picks the most specific handler, so having a generic Exception handler
 *      won't accidentally catch validation errors — Spring routes those to their own handler.
 *
 * 4. MethodArgumentNotValidException
 *    - Thrown automatically by Spring when @Valid fails on a @RequestBody.
 *    - ex.getBindingResult().getFieldErrors() gives you a list of all field-level violations.
 *    - FieldError tells you: which field failed (getField()) and why (getDefaultMessage()).
 *    - We collect them into a Map<String, String> so the client gets a field-by-field breakdown.
 *
 * 5. ResourceExistsException (Custom Exception)
 *    - A domain-specific exception we defined for "resource already exists" scenarios.
 *    - Throwing a named exception from the service layer, and catching it here, keeps
 *      HTTP concerns (status codes, response body) out of the service layer.
 *    - Returns 400 BAD_REQUEST — the client sent a request we can't fulfill due to a conflict.
 *
 * 6. Generic Exception handler (Fallback / Safety Net)
 *    - Catches anything we didn't anticipate — NullPointerException, DB errors, etc.
 *    - Returns 500 INTERNAL_SERVER_ERROR so the client knows it's a server-side issue.
 *    - log.error(..., ex) — passing the exception object as the last SLF4J argument
 *      prints the full stack trace. NEVER omit this for unexpected errors.
 *    - The response intentionally hides internal details ("Contact Administrator")
 *      to avoid leaking sensitive system information to clients.
 *
 * 7. Logging Level Convention in Exception Handlers:
 *    - log.warn()  → expected/business errors (validation, duplicates) — not a bug
 *    - log.error() → unexpected exceptions — needs developer attention
 */

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import lombok.extern.slf4j.Slf4j;

@RestControllerAdvice // Intercepts exceptions from all @RestController classes app-wide
@Slf4j
public class GlobalExceptionHandler {

    /**
     * Handles @Valid failures on @RequestBody objects.
     * Collects all field-level violations into a Map<fieldName, errorMessage>.
     * Returns 400 BAD_REQUEST with a structured error response.
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        log.warn("Validation failed: {}", ex.getMessage());

        // Iterate over all field errors and build a map of field → error message
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error -> {
            String fieldName = ((FieldError) error).getField(); // e.g. "email"
            String errorMessage = error.getDefaultMessage(); // e.g. "must not be blank"
            errors.put(fieldName, errorMessage);
        });

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Validation failed");
        response.put("errors", errors); // Nested map: { "email": "must not be blank" }
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /**
     * Handles our custom ResourceExistsException (e.g. duplicate email on
     * registration).
     * Returns 400 BAD_REQUEST — the client sent a conflicting request.
     */
    @ExceptionHandler(ResourceExistsException.class)
    public ResponseEntity<Map<String, Object>> handleResourceExistsException(ResourceExistsException ex) {
        log.warn("Resource conflict: {}", ex.getMessage());
        Map<String, Object> response = new HashMap<>();
        response.put("message", ex.getMessage());
        response.put("errors", ex.getMessage());
        return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
    }

    @ExceptionHandler(org.springframework.web.HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<Map<String, Object>> handleMediaTypeNotSupported(org.springframework.web.HttpMediaTypeNotSupportedException ex) {
        log.warn("Media type not supported: {}", ex.getMessage());
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Unsupported Media Type");
        response.put("errors", ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNSUPPORTED_MEDIA_TYPE).body(response);
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<Map<String, Object>> handleResourceNotFound(ResourceNotFoundException ex) {
        log.warn("Resource not found: {}", ex.getMessage());
        Map<String, Object> response = new HashMap<>();
        response.put("message", ex.getMessage());
        response.put("errors", ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
    }

    @ExceptionHandler(org.springframework.security.access.AccessDeniedException.class)
    public ResponseEntity<Map<String, Object>> handleAccessDenied(
            org.springframework.security.access.AccessDeniedException ex) {
        log.warn("Access denied: {}", ex.getMessage());
        Map<String, Object> response = new HashMap<>();
        response.put("message", ex.getMessage());
        response.put("errors", ex.getMessage());
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalArgument(IllegalArgumentException ex) {
        log.warn("Invalid argument: {}", ex.getMessage());
        Map<String, Object> response = new HashMap<>();
        response.put("message", ex.getMessage());
        response.put("errors", ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    @ExceptionHandler(org.springframework.security.authentication.BadCredentialsException.class)
    public ResponseEntity<Map<String, Object>> handleBadCredentials(org.springframework.security.authentication.BadCredentialsException ex) {
        log.warn("Invalid credentials: {}", ex.getMessage());
        Map<String, Object> response = new HashMap<>();
        response.put("message", ex.getMessage());
        response.put("errors", ex.getMessage());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
    }

    @ExceptionHandler(IllegalStateException.class)
    public ResponseEntity<Map<String, Object>> handleIllegalState(IllegalStateException ex) {
        log.warn("Illegal state: {}", ex.getMessage());
        Map<String, Object> response = new HashMap<>();
        response.put("message", ex.getMessage());
        response.put("errors", ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
    }

    /**
     * Catch-all fallback for any unhandled exception.
     * Returns 500 INTERNAL_SERVER_ERROR.
     * The `ex` passed as 3rd argument to log.error() prints the full stack trace.
     * The response body hides internal details from the client (security best
     * practice).
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleGenericException(Exception ex) {
        log.error("Unhandled exception: {}", ex.getMessage(), ex); // Full stack trace logged
        Map<String, Object> response = new HashMap<>();
        response.put("message", "Something went wrong. Contact Administrator");
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
    }
}
