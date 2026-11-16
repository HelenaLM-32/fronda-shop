package com.fronda.shop.common;

import org.junit.jupiter.api.Test;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;

class GlobalExceptionHandlerTest {

    @Test
    void returnsStableErrorCodeAndStructuredDetails() {
        GlobalExceptionHandler handler = new GlobalExceptionHandler();
        ApiException exception = new ApiException(HttpStatus.CONFLICT, ApiErrorCode.INSUFFICIENT_STOCK,
                Map.of("available", 2));

        ResponseEntity<ErrorResponse> response = handler.handleApiException(exception);

        assertEquals(HttpStatus.CONFLICT, response.getStatusCode());
        assertEquals("INSUFFICIENT_STOCK", response.getBody().code());
        assertEquals(Map.of("available", 2), response.getBody().details());
        assertEquals(Map.of(), response.getBody().fieldErrors());
    }
}
