package com.fronda.shop.common;

import org.springframework.data.domain.Page;

import java.util.List;

/** Formato JSON estable para las páginas (no serializamos directamente el PageImpl de Spring). */
public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages());
    }
}
