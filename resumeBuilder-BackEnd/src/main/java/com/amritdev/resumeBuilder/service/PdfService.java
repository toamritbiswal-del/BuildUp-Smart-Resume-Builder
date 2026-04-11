package com.amritdev.resumeBuilder.service;

import java.io.IOException;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class PdfService {

    public String extractTextFromPdf(MultipartFile file) throws IOException {
        log.info("Starting text extraction from PDF: {}", file.getOriginalFilename());
        try (PDDocument document = Loader.loadPDF(file.getBytes())) {
            if (!document.isEncrypted()) {
                PDFTextStripper stripper = new PDFTextStripper();
                String text = stripper.getText(document);
                log.info("Successfully extracted text from PDF, length: {}", text.length());
                return text;
            } else {
                throw new IOException("Cannot parse encrypted PDF files");
            }
        } catch (IOException e) {
            log.error("Failed to parse PDF file", e);
            throw new IOException("Failed to parse PDF file: " + e.getMessage(), e);
        }
    }
}
