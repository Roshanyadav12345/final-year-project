package com.meroghar.controller;

import com.meroghar.dto.ApiResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.util.stream.Collectors;

/**
 * Without this, every service-level failure surfaces as a bare 500 with an empty
 * body, so the frontend has nothing to show the user. Services throw
 * RuntimeException with a human-readable message; map those to the right status
 * and always return the ApiResponse shape the client already expects.
 */
@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Object>> handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> error.getField() + ": " + error.getDefaultMessage())
                .collect(Collectors.joining(", "));

        return body(HttpStatus.BAD_REQUEST, message.isEmpty() ? "Invalid request" : message);
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ApiResponse<Object>> handleAccessDenied(AccessDeniedException ex) {
        return body(HttpStatus.FORBIDDEN, "You do not have permission to do that");
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiResponse<Object>> handleIllegalArgument(IllegalArgumentException ex) {
        return body(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<ApiResponse<Object>> handleRuntime(RuntimeException ex) {
        String message = ex.getMessage() == null ? "Something went wrong" : ex.getMessage();
        String lower = message.toLowerCase();

        HttpStatus status = HttpStatus.BAD_REQUEST;
        if (lower.contains("unauthorized") || lower.contains("permission")) {
            status = HttpStatus.FORBIDDEN;
        } else if (lower.endsWith("not found")) {
            status = HttpStatus.NOT_FOUND;
        }

        if (status == HttpStatus.BAD_REQUEST) {
            log.debug("Rejected request: {}", message);
        }
        return body(status, message);
    }

    private ResponseEntity<ApiResponse<Object>> body(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(ApiResponse.builder()
                .success(false)
                .message(message)
                .data(null)
                .build());
    }
}
