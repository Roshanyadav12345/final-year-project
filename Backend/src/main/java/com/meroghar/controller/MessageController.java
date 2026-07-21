package com.meroghar.controller;

import com.meroghar.dto.ConversationDto;
import com.meroghar.dto.MessageDto;
import com.meroghar.dto.SendMessageDto;
import com.meroghar.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.messaging.simp.SimpMessagingTemplate;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class MessageController {

    private final MessageService messageService;
    private final SimpMessagingTemplate messagingTemplate;

    @PostMapping
    public ResponseEntity<MessageDto> sendMessage(
            Authentication authentication, 
            @RequestBody SendMessageDto dto) {
        MessageDto savedMessage = messageService.sendMessage(authentication.getName(), dto);
        
        // Push to receiver's private queue
        messagingTemplate.convertAndSendToUser(
                savedMessage.getReceiverEmail(), // the email of the receiver
                "/queue/messages", 
                savedMessage
        );
        
        return ResponseEntity.ok(savedMessage);
    }

    @MessageMapping("/chat.send")
    public void sendMessageSocket(@Payload SendMessageDto dto, SimpMessageHeaderAccessor headerAccessor) {
        String senderEmail = headerAccessor.getUser().getName();
        MessageDto savedMessage = messageService.sendMessage(senderEmail, dto);
        
        // Push to receiver's private queue
        messagingTemplate.convertAndSendToUser(
                savedMessage.getReceiverEmail(), // Note: MessageDto should contain receiverEmail
                "/queue/messages", 
                savedMessage
        );
        
        // Also echo back to the sender just in case they have multiple sessions open
        messagingTemplate.convertAndSendToUser(
                senderEmail, 
                "/queue/messages", 
                savedMessage
        );
    }

    @GetMapping("/conversation/{propertyId}/{otherUserId}")
    public ResponseEntity<List<MessageDto>> getConversation(
            Authentication authentication,
            @PathVariable UUID propertyId,
            @PathVariable UUID otherUserId) {
        return ResponseEntity.ok(messageService.getConversation(authentication.getName(), propertyId, otherUserId));
    }

    @GetMapping("/conversations")
    public ResponseEntity<List<ConversationDto>> getConversationsSummary(Authentication authentication) {
        return ResponseEntity.ok(messageService.getConversationsSummary(authentication.getName()));
    }
}
