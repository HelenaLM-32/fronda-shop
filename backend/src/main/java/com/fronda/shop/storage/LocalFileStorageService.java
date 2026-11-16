package com.fronda.shop.storage;

import com.fronda.shop.common.ApiException;
import com.fronda.shop.common.ApiErrorCode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Map;
import java.util.UUID;

/**
 * Guarda las imágenes en una carpeta local, lo cual resulta adecuado para desarrollo. Las plataformas de alojamiento gratuitas
 * borran el disco al reiniciar, así que en producción se desactivan las subidas y el administrador pega una URL.
 */
@Service
public class LocalFileStorageService implements FileStorageService {

    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp");

    private final Path directory;
    private final boolean enabled;

    public LocalFileStorageService(@Value("${fronda.uploads.dir}") String directory,
                                   @Value("${fronda.uploads.enabled:true}") boolean enabled) {
        this.directory = Path.of(directory).toAbsolutePath().normalize();
        this.enabled = enabled;
    }

    public Path getDirectory() {
        return directory;
    }

    @Override
    public String store(MultipartFile file) {
        if (!enabled) {
            throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE, ApiErrorCode.IMAGE_UPLOADS_DISABLED);
        }
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, ApiErrorCode.IMAGE_REQUIRED);
        }
        String extension = EXTENSIONS.get(file.getContentType());
        if (extension == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, ApiErrorCode.INVALID_IMAGE_TYPE);
        }

        // El nombre lo generamos nosotros: nunca usamos el nombre original del archivo (evita manipular rutas).
        String filename = UUID.randomUUID() + "." + extension;
        Path productDirectory = directory.resolve("products");
        try {
            Files.createDirectories(productDirectory);
            try (InputStream in = file.getInputStream()) {
                Files.copy(in, productDirectory.resolve(filename), StandardCopyOption.REPLACE_EXISTING);
            }
        } catch (IOException e) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, ApiErrorCode.IMAGE_SAVE_FAILED);
        }
        return "/uploads/products/" + filename;
    }
}
