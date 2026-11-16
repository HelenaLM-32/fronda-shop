package com.fronda.shop.storage;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Sirve las imágenes subidas en /uploads/**. */
@Configuration
public class UploadsWebConfig implements WebMvcConfigurer {

    private final LocalFileStorageService storage;

    public UploadsWebConfig(LocalFileStorageService storage) {
        this.storage = storage;
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/uploads/**")
                .addResourceLocations("file:" + storage.getDirectory() + "/");
    }
}
