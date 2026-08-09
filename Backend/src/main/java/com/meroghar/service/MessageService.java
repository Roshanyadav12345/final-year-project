package com.meroghar.service;

import com.meroghar.dto.ConversationDto;
import com.meroghar.dto.MessageDto;
import com.meroghar.dto.SendMessageDto;
import com.meroghar.model.Message;
import com.meroghar.model.Property;
import com.meroghar.model.User;
import com.meroghar.repository.MessageRepository;
import com.meroghar.repository.PropertyRepository;
import com.meroghar.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.stream.Collectors;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final NotificationService notificationService;

    public MessageDto sendMessage(String senderEmail, SendMessageDto dto) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("Sender not found"));
                
        User receiver = userRepository.findById(dto.getReceiverId())
                .orElseThrow(() -> new RuntimeException("Receiver not found"));
                
        Property property = propertyRepository.findById(dto.getPropertyId())
                .orElseThrow(() -> new RuntimeException("Property not found"));

        Message message = Message.builder()
                .sender(sender)
                .receiver(receiver)
                .property(property)
                .content(dto.getContent())
                .isRead(false)
                .build();

        Message savedMessage = messageRepository.save(message);

        notificationService.sendNotification(
                receiver,
                "NEW_MESSAGE",
                "New message from " + sender.getName(),
                "Re: " + property.getTitle() + " - " + dto.getContent()
        );

        return mapToDto(savedMessage);
    }

    public List<MessageDto> getConversation(String userEmail, UUID propertyId, UUID otherUserId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        UUID userId = user.getId();
        
        List<Message> messages = messageRepository.findConversationBetweenUsersForProperty(userId, otherUserId, propertyId);
        
        // Mark as read for messages where current user is receiver
        boolean updated = false;
        for (Message msg : messages) {
            if (!msg.isRead() && msg.getReceiver().getId().equals(userId)) {
                msg.setRead(true);
                updated = true;
            }
        }
        
        if (updated) {
            messageRepository.saveAll(messages);
        }
        
        return messages.stream().map(this::mapToDto).collect(Collectors.toList());
    }

    public List<ConversationDto> getConversationsSummary(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        UUID userId = user.getId();
        
        List<Message> allMessages = messageRepository.findAllByUserId(userId);
        
        // Group by Property ID + Other User ID combination string
        Map<String, ConversationDto> conversationMap = new HashMap<>();
        
        for (Message msg : allMessages) {
            UUID propertyId = msg.getProperty().getId();
            
            // Determine the "other" user
            User otherUser = msg.getSender().getId().equals(userId) ? msg.getReceiver() : msg.getSender();
            
            // Map key: combination of propertyId and otherUserId to handle multiple tenants talking to one owner about same property
            String key = propertyId.toString() + "-" + otherUser.getId().toString();
            
            if (!conversationMap.containsKey(key)) {
                ConversationDto dto = new ConversationDto();
                dto.setPropertyId(propertyId);
                dto.setPropertyTitle(msg.getProperty().getTitle());
                dto.setPropertyImage(msg.getProperty().getImages() != null && !msg.getProperty().getImages().isEmpty() ? msg.getProperty().getImages().get(0).getImageUrl() : null);
                dto.setOtherUserId(otherUser.getId());
                dto.setOtherUserName(otherUser.getName());
                dto.setLastMessage(msg.getContent());
                dto.setLastMessageTime(msg.getCreatedAt());
                dto.setUnreadCount(0);
                conversationMap.put(key, dto);
            }
            
            ConversationDto dto = conversationMap.get(key);
            // Update last message if newer
            if (msg.getCreatedAt().isAfter(dto.getLastMessageTime())) {
                dto.setLastMessage(msg.getContent());
                dto.setLastMessageTime(msg.getCreatedAt());
            }

            // Count unread if the current user is the receiver
            if (!msg.isRead() && msg.getReceiver().getId().equals(userId)) {
                dto.setUnreadCount(dto.getUnreadCount() + 1);
            }
        }
        
        return new ArrayList<>(conversationMap.values());
    }

    private MessageDto mapToDto(Message message) {
        MessageDto dto = new MessageDto();
        dto.setId(message.getId());
        dto.setSenderId(message.getSender().getId());
        dto.setSenderName(message.getSender().getName());
        dto.setReceiverId(message.getReceiver().getId());
        dto.setReceiverEmail(message.getReceiver().getEmail());
        dto.setPropertyId(message.getProperty().getId());
        dto.setContent(message.getContent());
        dto.setRead(message.isRead());
        dto.setCreatedAt(message.getCreatedAt());
        return dto;
    }
}
