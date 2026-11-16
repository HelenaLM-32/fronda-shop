package com.fronda.shop.common;

import java.util.Map;

/** Formato común de error: código estable, detalles opcionales y errores por campo. */
public record ErrorResponse(int status, String error, String code, Map<String, Object> details,
                            Map<String, String> fieldErrors) {
}
