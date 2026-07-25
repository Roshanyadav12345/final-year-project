package com.meroghar.service;

import lombok.RequiredArgsConstructor;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import jakarta.mail.internet.MimeMessage;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    /**
     * Sends a simple text email.
     * @param to recipient email address
     * @param subject email subject
     * @param text email body
     */
    public void sendSimpleEmail(String to, String subject, String text) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject(subject);
            
            // Generate a simple but beautiful HTML template
            String htmlContent = "<div style=\"font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-w-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #f8fafc;\">"
                    + "<div style=\"text-align: center; margin-bottom: 20px;\">"
                    + "<h1 style=\"color: #2563eb; margin: 0;\">Mero Ghar</h1>"
                    + "<p style=\"color: #64748b; margin-top: 5px;\">Premium Real Estate Platform</p>"
                    + "</div>"
                    + "<div style=\"background-color: #ffffff; padding: 25px; border-radius: 8px; border: 1px solid #e2e8f0;\">"
                    + "<h2 style=\"color: #1e293b; margin-top: 0;\">" + subject + "</h2>"
                    + "<p style=\"color: #334155; line-height: 1.6; white-space: pre-wrap;\">" + text + "</p>"
                    + "</div>"
                    + "<div style=\"text-align: center; margin-top: 20px; color: #94a3b8; font-size: 12px;\">"
                    + "<p>&copy; " + java.time.Year.now().getValue() + " Mero Ghar. All rights reserved.</p>"
                    + "</div>"
                    + "</div>";
            
            helper.setText(htmlContent, true); // true indicates HTML
            
            mailSender.send(message);
        } catch (Exception e) {
            System.out.println("=========================================");
            System.out.println("EMAIL SEND FAILED (Check SMTP config)");
            System.out.println("To: " + to);
            System.out.println("Subject: " + subject);
            System.out.println("Error: " + e.getMessage());
            System.out.println("=========================================");
        }
    }
}
