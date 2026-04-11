package com.amritdev.resumeBuilder.config;

import com.cloudinary.Cloudinary;
import com.cloudinary.utils.ObjectUtils;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * CloudinaryConfig sets up the Cloudinary SDK bean for the application.
 *
 * @Configuration tells Spring this class provides bean definitions.
 * @Bean marks cloudinary() as a method that returns a Spring-managed bean,
 *       which can then be injected elsewhere (e.g., an image upload service).
 *
 *       The three credentials are injected from application.properties:
 *       cloudinary.cloud-name=your-cloud-name
 *       cloudinary.api-key=your-api-key
 *       cloudinary.api-secret=your-api-secret
 */
@Configuration
public class CloudinaryConfig {

    @Value("${cloudinary.cloud-name}")
    private String cloudName;

    @Value("${cloudinary.api-key}")
    private String apiKey;

    @Value("${cloudinary.api-secret}")
    private String apiSecret;

    @Bean
    public Cloudinary cloudinary() {
        return new Cloudinary(ObjectUtils.asMap(
                "cloud_name", cloudName,
                "api_key", apiKey,
                "api_secret", apiSecret,
                "secure", true));
    }
}
