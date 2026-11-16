package com.fronda.shop.common;

import org.springframework.http.HttpStatus;

import java.util.Map;

/** Error de negocio que GlobalExceptionHandler convierte en una respuesta HTTP. */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final ApiErrorCode code;
    private final Map<String, Object> details;

    public ApiException(HttpStatus status, ApiErrorCode code) {
        this(status, code, Map.of());
    }

    public ApiException(HttpStatus status, ApiErrorCode code, Map<String, Object> details) {
        super(code.name());
        this.status = status;
        this.code = code;
        this.details = Map.copyOf(details);
    }

    public HttpStatus getStatus() {
        return status;
    }

    public ApiErrorCode getCode() {
        return code;
    }

    public Map<String, Object> getDetails() {
        return details;
    }
}
