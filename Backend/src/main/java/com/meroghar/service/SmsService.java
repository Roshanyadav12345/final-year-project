package com.meroghar.service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class SmsService {

    @Value("${twilio.account-sid}")
    private String accountSid;

    @Value("${twilio.auth-token}")
    private String authToken;

    @Value("${twilio.phone-number}")
    private String twilioPhoneNumber;

    @PostConstruct
    public void init() {
        if (!accountSid.equals("YOUR_TWILIO_ACCOUNT_SID")) {
            Twilio.init(accountSid, authToken);
            log.info("Twilio initialized successfully with Account SID: {}", accountSid);
        } else {
            log.warn("Twilio credentials not set. SMS delivery will be bypassed.");
        }
    }

    public void sendSms(String to, String messageBody) {
        if (accountSid.equals("YOUR_TWILIO_ACCOUNT_SID")) {
            log.info("BYPASSED SMS to {}: {}", to, messageBody);
            return;
        }

        try {
            // Ensure phone numbers are correctly formatted (E.164) if required.
            // Example for Nepal: +977... 
            // In a real app we'd validate the format. For MVP we'll pass as is or prepend default.
            String formattedTo = to.startsWith("+") ? to : "+977" + to; 

            Message message = Message.creator(
                    new PhoneNumber(formattedTo),
                    new PhoneNumber(twilioPhoneNumber),
                    messageBody
            ).create();

            log.info("SMS sent to {}. SID: {}", to, message.getSid());
        } catch (Exception e) {
            log.error("Failed to send SMS to {}: {}", to, e.getMessage());
        }
    }
}
