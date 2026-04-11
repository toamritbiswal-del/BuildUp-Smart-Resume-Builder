package com.amritdev.resumeBuilder.service;

/**
 * EmailService — HTML Email Sending via Spring Mail + Brevo SMTP
 *
 * CONCEPTS USED:
 *
 * 1. JavaMailSender (Spring's email abstraction)
 *    - A Spring interface that wraps the Java Mail API (jakarta.mail).
 *    - Auto-configured by Spring Boot when `spring-boot-starter-mail` is in pom.xml
 *      and `spring.mail.*` properties are set in application.properties.
 *    - You don't create it yourself — Spring creates and injects it automatically.
 *    - It handles SMTP connection, authentication, TLS, and message delivery.
 *
 * 2. MimeMessage vs SimpleMailMessage
 *    - SimpleMailMessage: plain text only, very basic. Good for simple notifications.
 *    - MimeMessage: supports HTML, attachments, inline images, multipart bodies.
 *    - We use MimeMessage here because the verification email is styled HTML.
 *
 * 3. MimeMessageHelper
 *    - A Spring helper class that wraps the raw MimeMessage API with a cleaner interface.
 *    - Constructor: new MimeMessageHelper(message, true, "UTF-8")
 *      → `true`    = multipart mode (required for HTML emails)
 *      → "UTF-8"   = character encoding (supports international characters)
 *    - helper.setText(htmlContent, true)
 *      → The second `true` argument tells Spring this is HTML, not plain text.
 *
 * 4. @Value("${spring.mail.properties.mail.smtp.from}")
 *    - Reads the sender email address from application.properties at startup.
 *    - This is the "From:" field in the email header.
 *    - By reading it from properties (not hardcoding), you can change it per environment.
 *
 * 5. throws MessagingException (Checked Exception)
 *    - MessagingException is a CHECKED exception from the Jakarta Mail API.
 *    - It must be either caught (try/catch) or declared in the method signature (throws).
 *    - We declare `throws MessagingException` here and let the CALLER (AuthService)
 *      decide how to handle it — AuthService wraps it in a try/catch and logs the error.
 *    - This is the correct approach: low-level services throw, high-level callers handle.
 *
 * 6. SMTP Configuration in application.properties:
 *    - spring.mail.host       = SMTP server (Brevo relay)
 *    - spring.mail.port       = 587 (STARTTLS port — upgrades plain connection to TLS)
 *    - spring.mail.username   = SMTP login
 *    - spring.mail.password   = API key / SMTP password
 *    - spring.mail.properties.mail.smtp.auth         = true  (login required)
 *    - spring.mail.properties.mail.smtp.starttls.enable = true (encrypt the connection)
 *    - spring.mail.protocol   = smtp
 */

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    // The "From:" email address — injected from application.properties
    @Value("${spring.mail.properties.mail.smtp.from}")
    private String fromEmail;

    // Auto-configured by Spring Boot based on spring.mail.* in
    // application.properties
    private final JavaMailSender mailSender;

    /**
     * Sends an HTML-formatted email via the configured SMTP server.
     *
     * @param to          Recipient email address
     * @param subject     Email subject line
     * @param htmlContent HTML body content (rendered in the email client)
     * @throws MessagingException if SMTP delivery fails (caught by AuthService)
     */
    public void sendHtmlEmail(String to, String subject, String htmlContent) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();

        // true = multipart (needed for HTML), "UTF-8" = support special characters
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail); // From: toamritbiswal@gmail.com
        helper.setTo(to); // To: recipient
        helper.setSubject(subject); // Subject line
        helper.setText(htmlContent, true); // true = treat content as HTML

        mailSender.send(message); // Hands off to SMTP — blocks until sent or fails
    }

    public void sendEmailWithAttachment(String to, String subject, String emailMessage, byte[] attachment,
            String fileName)
            throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();

        // true = multipart (needed for HTML), "UTF-8" = support special characters
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail); // From: toamritbiswal@gmail.com
        helper.setTo(to); // To: recipient
        helper.setSubject(subject); // Subject line
        helper.setText(emailMessage, true); // true = treat content as HTML
        helper.addAttachment(fileName, new ByteArrayResource(attachment));

        mailSender.send(message); // Hands off to SMTP — blocks until sent or fails
    }

}
