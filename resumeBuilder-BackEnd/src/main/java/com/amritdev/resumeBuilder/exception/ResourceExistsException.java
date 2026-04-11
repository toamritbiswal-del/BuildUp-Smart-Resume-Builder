package com.amritdev.resumeBuilder.exception;

/**
 * ResourceExistsException — Custom Domain Exception for Duplicate Resource
 * Conflicts
 *
 * CONCEPTS USED:
 *
 * 1. Custom Exception Pattern
 * - Instead of throwing a generic RuntimeException("User already exists"), we
 * define
 * a named exception class. This has several advantages:
 * → Readable: the exception name itself tells you what went wrong
 * → Catchable: GlobalExceptionHandler can catch THIS specific type and return
 * the correct HTTP status (400), without catching all RuntimeExceptions
 * globally
 * → Extensible: you can add fields like `resourceName`, `fieldValue` later if
 * needed
 *
 * 2. extends RuntimeException (Unchecked Exception)
 * - Java exceptions are either:
 * → Checked (extends Exception): caller MUST handle with try/catch or declare
 * `throws`
 * → Unchecked (extends RuntimeException): caller is NOT forced to handle it
 * - We use RuntimeException here because:
 * → Duplicate email is a validation error, not a recoverable system error
 * → Forcing every caller to write try/catch would add noise with no benefit
 * → Spring's @ExceptionHandler in GlobalExceptionHandler catches it at the web
 * layer
 *
 * 3. super(message)
 * - Calls the RuntimeException(String message) constructor.
 * - The message is stored internally and accessible via ex.getMessage() in the
 * handler.
 * - This is why GlobalExceptionHandler can do: response.put("errors",
 * ex.getMessage())
 *
 * 4. How it fits in the flow:
 * AuthService.register()
 * └── throws ResourceExistsException("User already exists with this Email")
 * └── bubbles up to AuthController.register()
 * └── caught by GlobalExceptionHandler.handleResourceExistsException()
 * └── returns HTTP 400 { "message": "Resource already exists" }
 */
public class ResourceExistsException extends RuntimeException {

    /**
     * @param message Human-readable description of what resource already exists.
     *                Accessible via ex.getMessage() in the exception handler.
     */
    public ResourceExistsException(String message) {
        super(message); // Pass the message up to RuntimeException for storage
    }
}
