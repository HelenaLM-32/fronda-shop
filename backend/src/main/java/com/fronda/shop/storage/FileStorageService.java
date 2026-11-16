package com.fronda.shop.storage;

import org.springframework.web.multipart.MultipartFile;

/** Destino de las imágenes de producto subidas. Se puede cambiar la implementación (p. ej., por Cloudinary) sin modificar los controladores. */
public interface FileStorageService {

    /** Guarda la imagen y devuelve la URL (o ruta) que se guardará en products.image_url. */
    String store(MultipartFile file);
}
