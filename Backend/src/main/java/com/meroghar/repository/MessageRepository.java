package com.meroghar.repository;

import com.meroghar.model.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MessageRepository extends JpaRepository<Message, UUID> {
    
    @Query("SELECT m FROM Message m WHERE " +
           "((m.sender.id = :userId AND m.receiver.id = :otherUserId) OR " +
           "(m.sender.id = :otherUserId AND m.receiver.id = :userId)) " +
           "AND m.property.id = :propertyId " +
           "ORDER BY m.createdAt ASC")
    List<Message> findConversationBetweenUsersForProperty(
            @Param("userId") UUID userId, 
            @Param("otherUserId") UUID otherUserId,
            @Param("propertyId") UUID propertyId);

    @Query("SELECT m FROM Message m WHERE m.sender.id = :userId OR m.receiver.id = :userId ORDER BY m.createdAt DESC")
    List<Message> findAllByUserId(@Param("userId") UUID userId);
}
