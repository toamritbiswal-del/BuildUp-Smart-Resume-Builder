package com.amritdev.resumeBuilder.controller;

import java.io.IOException;

/**
 * AuthController — REST Controller for Authentication Endpoints
 *
 * CONCEPTS USED:
 *
 * 1. @RestController
 *    - A convenience annotation combining @Controller + @ResponseBody.
 *    - Every method's return value is automatically serialized to JSON
 *      and written into the HTTP response body. No @ResponseBody needed on each method.
 *
 * 2. @RequestMapping(AppConstants.AUTH_CONTROLLER)  →  "/api/auth"
 *    - Maps all endpoints in this class under the base URL "/api/auth".
 *    - Using a constant from AppConstants avoids magic strings and typos.
 *      If the base path ever changes, you only change it in one place.
 *
 * 3. @RequiredArgsConstructor (Lombok)
 *    - Generates a constructor for all `final` fields automatically.
 *    - Spring uses this constructor to inject `AuthService` (Constructor Injection).
 *    - Constructor injection is preferred over @Autowired on fields because it
 *      makes dependencies explicit and allows easy unit testing.
 *
 * 4. @Slf4j (Lombok)
 *    - Generates a static `log` field backed by SLF4J (Simple Logging Facade for Java).
 *    - Use log.info() for normal flow, log.warn() for expected issues,
 *      log.error() for unexpected failures.
 *    - {} is a placeholder — avoids string concatenation until the log level is active,
 *      which is a performance best practice.
 *
 * 5. ResponseEntity<?>
 *    - Gives full control over the HTTP response: status code, headers, and body.
 *    - <?> (wildcard) is used here because the response body type differs between
 *      success (AuthResponse) and error (Map<String,String>).
 *
 * 6. @Valid
 *    - Triggers Bean Validation on the @RequestBody object (e.g., @NotNull, @Email).
 *    - If validation fails, Spring throws MethodArgumentNotValidException,
 *      caught by our GlobalExceptionHandler.
 *
 * 7. @PostMapping / @GetMapping
 *    - Shorthand for @RequestMapping(method = RequestMethod.POST/GET).
 *    - POST for /register: creates a new resource — standard REST convention.
 *    - GET for /verify-email: read-only operation triggered by clicking a link in email.
 *
 * 8. @RequestParam("token")
 *    - Binds the query string parameter `?token=...` from the URL to the method argument.
 *    - Used here because the verification link looks like: /api/auth/verify-email?token=abc123
 */

import java.util.Map;
import java.util.Objects;

import org.springframework.security.core.Authentication;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.amritdev.resumeBuilder.dto.AuthResponse;
import com.amritdev.resumeBuilder.dto.LoginRequest;
import com.amritdev.resumeBuilder.dto.RegisterRequest;
import com.amritdev.resumeBuilder.service.AuthService;
import com.amritdev.resumeBuilder.service.FileUploadService;
import com.amritdev.resumeBuilder.utl.AppConstants;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequiredArgsConstructor
@Slf4j
@RequestMapping(AppConstants.AUTH_CONTROLLER) // Base path: /api/auth
public class AuthController {

    // Constructor injection via @RequiredArgsConstructor — no @Autowired needed
    private final AuthService authService;
    private final FileUploadService fileUploadService;

    /**
     * POST /api/auth/register
     * Registers a new user. Returns 201 CREATED with user details on success.
     * If the email already exists → 400 via GlobalExceptionHandler
     * (ResourceExistsException).
     * If validation fails (@Valid) → 400 via GlobalExceptionHandler
     * (MethodArgumentNotValidException).
     */
    @PostMapping(AppConstants.REGISTER)
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
        log.info("Inside AuthController: register() for email: {}", request.getEmail());
        AuthResponse response = authService.register(request);
        // Map.of() creates an immutable single-entry map — wraps the response in a JSON
        // object
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("response", response));
    }

    /**
     * GET /api/auth/verify-email?token=<uuid>
     * Called when the user clicks the verification link sent to their email.
     * Returns 200 OK on success, or an error if the token is invalid/expired.
     * Token is intentionally NOT logged for security — it acts like a password.
     */
    @GetMapping(AppConstants.VERIFY_EMAIL_ENDPOINT)
    public ResponseEntity<?> verifyEmail(@RequestParam("token") String token) {
        log.info("Inside AuthController: verifyEmail() - token received");
        authService.verifyEmail(token);
        log.info("Inside AuthController: verifyEmail() - email verification successful");
        return ResponseEntity.status(HttpStatus.OK).body(Map.of("message", "Email verified successfully"));
    }

    @PostMapping(AppConstants.UPLOAD_IMAGE)
    public ResponseEntity<?> uploadImage(@RequestPart("image") MultipartFile file) throws IOException {
        log.info("Inside AuthController: uploadImage() - file received");
        Map<String, String> response = fileUploadService.uploadSingleImage(file);
        log.info("Inside AuthController: uploadImage() - image uploaded successfully");
        return ResponseEntity.status(HttpStatus.OK).body(Map.of("response", response));
    }

    @PostMapping(AppConstants.LOGIN)
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest request) {
        log.info("Inside AuthController: login() for email: {}", request.getEmail());
        AuthResponse response = authService.login(request);
        log.info("Inside AuthController: login() - login successful");
        return ResponseEntity.status(HttpStatus.OK).body(Map.of("response", response));
    }

    @PostMapping(AppConstants.RESEND_VERIFICATION_EMAIL)
    public ResponseEntity<?> resendVerificationEmail(@RequestBody Map<String, String> body) {
        log.info("Inside AuthController: resendVerificationEmail() - email received");
        String email = body.get("email");
        if (Objects.isNull(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email is required"));
        }
        authService.resendVerificationEmail(email);
        log.info("Inside AuthController: resendVerificationEmail() - email verification sent successfully");
        return ResponseEntity.ok(Map.of("message", "Email verification sent successfully"));
    }

    @GetMapping(AppConstants.PROFILE)
    public ResponseEntity<?> getProfile(Authentication authentication) {
        log.info("Inside AuthController: getProfile() - profile requested");
        Object principalObject = authentication.getPrincipal();
        AuthResponse response = authService.getProfile(principalObject);
        log.info("Inside AuthController: getProfile() - profile retrieved successfully");
        return ResponseEntity.ok(Map.of("response", response));
    }
}
