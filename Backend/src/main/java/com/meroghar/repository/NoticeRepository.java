package com.meroghar.repository;

import com.meroghar.model.Notice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, UUID> {
    List<Notice> findByOwnerIdOrderByCreatedAtDesc(UUID ownerId);
    List<Notice> findByOwnerEmailOrderByCreatedAtDesc(String email);
}
