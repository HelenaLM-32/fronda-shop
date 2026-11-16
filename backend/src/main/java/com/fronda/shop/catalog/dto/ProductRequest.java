package com.fronda.shop.catalog.dto;

import com.fronda.shop.catalog.Difficulty;
import com.fronda.shop.catalog.Light;
import com.fronda.shop.catalog.Placement;
import com.fronda.shop.catalog.Watering;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProductRequest(
        @NotNull(message = "Category is required") Long categoryId,
        @NotBlank(message = "Name is required") @Size(max = 150) String name,
        @Size(max = 150) String scientificName,
        @Size(max = 5000) String description,
        @Size(max = 255) String imageUrl,
        Light light,
        Watering watering,
        Difficulty difficulty,
        Boolean petSafe,
        Placement placement,
        Boolean active) {
}
