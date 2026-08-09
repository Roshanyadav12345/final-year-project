package com.meroghar.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.model.Property;
import com.meroghar.model.enums.PropertyStatus;

@Service
public class AiService {

    @Value("${ai.api-key:}")
    private String apiKey;

    private final PropertyRepository propertyRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private final String GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=";

    public AiService(PropertyRepository propertyRepository) {
        this.propertyRepository = propertyRepository;
    }

    public String generateResponse(String userMessage) {
        if (apiKey == null || apiKey.trim().isEmpty() || apiKey.equals("dummy_key_here") || apiKey.equals("YOUR_GEMINI_API_KEY")) {
            // Provide a functional rule-based "AI" for the project demo if no API key is present
            String lowerMsg = userMessage.toLowerCase();
            if (lowerMsg.contains("hello") || lowerMsg.contains("hi ")) {
                return "Hello! I am the Mero Ghar Assistant. How can I help you with your property search today?";
            } else if (lowerMsg.contains("rent") || lowerMsg.contains("pay")) {
                return "You can easily pay your rent securely through our platform using eSewa or Khalti. Just go to your 'Bookings' and select the payment option!";
            } else if (lowerMsg.contains("book") || lowerMsg.contains("schedule")) {
                return "To book a property or schedule a tour, navigate to the property details page and click on 'Request Booking' or 'Schedule Tour'. Our agents will get back to you!";
            } else if (lowerMsg.contains("complain") || lowerMsg.contains("issue") || lowerMsg.contains("maintenance")) {
                return "If you are facing any issues, you can file a complaint directly from your Tenant Dashboard. The property owner will be notified immediately.";
            } else if (lowerMsg.contains("owner") || lowerMsg.contains("list")) {
                return "Property owners can list their homes, manage tenants, and track maintenance requests directly from the Owner Dashboard.";
            } else if (lowerMsg.contains("who are you") || lowerMsg.contains("name")) {
                return "I am Mero Ghar's virtual assistant. I am here to help you navigate our premium real estate platform.";
            } else {
                return "I understand you are asking about: '" + userMessage + "'. I am currently operating in limited offline mode without my advanced Gemini AI connection. Please ask me about rent, booking, complaints, or property listings!";
            }
        }

        try {
            String url = GEMINI_API_URL + apiKey;
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Fetch live properties for context
            List<Property> availableProperties = propertyRepository.findAll().stream()
                .filter(p -> p.getStatus() == PropertyStatus.AVAILABLE)
                .collect(Collectors.toList());
                
            String propertyContext = availableProperties.stream()
                .limit(20) // Limit to 20 to avoid exceeding token limits
                .map(p -> "- " + p.getTitle() + " in " + p.getAddress() + " for Rs. " + p.getPrice() + " (" + p.getType() + ", " + p.getBedrooms() + " beds)")
                .collect(Collectors.joining("\\n"));

            String systemPrompt = "You are the MeroGhar AI Assistant, helping users find properties in Nepal. Answer questions concisely based ONLY on this live database context:\\n" 
                + propertyContext + "\\n\\nUser question: " + escapeJson(userMessage);

            String requestBody = "{"
                    + "\"contents\": [{"
                    + "\"parts\":[{\"text\": \"" + systemPrompt + "\"}]"
                    + "}]"
                    + "}";

            HttpEntity<String> request = new HttpEntity<>(requestBody, headers);
            ResponseEntity<Map> response = restTemplate.postForEntity(url, request, Map.class);

            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> body = response.getBody();
                List<Map<String, Object>> candidates = (List<Map<String, Object>>) body.get("candidates");
                if (candidates != null && !candidates.isEmpty()) {
                    Map<String, Object> content = (Map<String, Object>) candidates.get(0).get("content");
                    if (content != null) {
                        List<Map<String, Object>> parts = (List<Map<String, Object>>) content.get("parts");
                        if (parts != null && !parts.isEmpty()) {
                            return (String) parts.get(0).get("text");
                        }
                    }
                }
            }
            return "I'm sorry, I couldn't process that response from the AI provider.";
        } catch (Exception e) {
            e.printStackTrace();
            return "An error occurred while connecting to the AI service. " + e.getMessage();
        }
    }

    private String escapeJson(String input) {
        if (input == null) return "";
        return input.replace("\"", "\\\"").replace("\n", "\\n");
    }
}
