package com.amritdev.resumeBuilder.utl;

/**
 * AppConstants — Centralized String Constants for the Application
 *
 * CONCEPTS USED:
 *
 * 1. Constants Class Pattern
 * - A utility class holding `public static final` string literals used across
 * the app.
 * - `public` → accessible from any class
 * - `static` → belongs to the class, not an instance — no need to create an
 * object
 * - `final` → value cannot be changed after assignment (immutable constant)
 *
 * 2. Why avoid "magic strings"?
 * - A magic string is a hardcoded literal like "/api/auth" scattered across
 * multiple files.
 * - Problems with magic strings:
 * → Typos cause silent bugs (e.g. "/api/atuh" won't compile but might not be
 * caught early)
 * → Changing the value requires finding and updating every single usage
 * → No IDE autocomplete or refactor support
 * - By centralizing them here, a single change in this file propagates
 * everywhere automatically.
 *
 * 3. Single Point of Change Principle
 * - If the auth base URL changes from "/api/auth" to "/api/v1/auth",
 * you only change AUTH_CONTROLLER here. All controllers using it update
 * automatically.
 *
 * 4. Why no constructor?
 * - This class is a pure constants holder — it should never be instantiated.
 * - Best practice: add a private constructor to prevent instantiation (not done
 * here yet).
 * - Example: private AppConstants() { throw new
 * UnsupportedOperationException(); }
 */
public class AppConstants {

    // Base path for all authentication endpoints → used in @RequestMapping in
    // AuthController
    public static final String AUTH_CONTROLLER = "/api/auth";

    // Path for the registration endpoint → POST /api/auth/register
    public static final String REGISTER = "/register";

    // Path for the email verification endpoint → GET
    // /api/auth/verify-email?token=...
    public static final String VERIFY_EMAIL_ENDPOINT = "/verify-email";

    // Path for the image upload endpoint → POST /api/auth/upload-image
    public static final String UPLOAD_IMAGE = "/upload-image";

    // Path for the login endpoint → POST /api/auth/login
    public static final String LOGIN = "/login";

    // Path for the resend verification email endpoint → POST
    // /api/auth/resend-verification-email
    public static final String RESEND_VERIFICATION_EMAIL = "/resend-verification-email";

    // Path for the profile endpoint → GET /api/auth/profile
    public static final String PROFILE = "/profile";

    // Base path for all resume endpoints → used in @RequestMapping in
    // ResumeController
    public static final String RESUME_CONTROLLER = "/api/resumes";

    public static final String ID = "/{id}";

    public static final String UPLOAD_RESUME_IMAGE = "/{id}/upload-image";

    public static final String TEMPLATE_CONTROLLER = "/api/templates";

    public static final String PREMIUM = "Premium";

    public static final String CREATED = "Created";

}
