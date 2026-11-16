const MESSAGES = {
  INVALID_CREDENTIALS: () => 'Email o contraseña incorrectos.',
  ACCOUNT_EMAIL_ALREADY_EXISTS: () => 'Ya existe una cuenta con ese email.',
  AUTHENTICATION_REQUIRED: () => 'Inicia sesión para continuar.',
  PERMISSION_DENIED: () => 'No tienes permiso para hacer esto.',
  OUT_OF_STOCK: () => 'Producto agotado.',
  INSUFFICIENT_STOCK: (details) => details.requested !== undefined
    ? `No hay stock suficiente de ${details.name} (${details.variantLabel}): pediste ${details.requested} y quedan ${details.available}.`
    : `Solo quedan ${details.available} unidades.`,
  CART_EMPTY: () => 'Tu carrito está vacío.',
  PRODUCT_UNAVAILABLE: (details) => `${details.name} ya no está disponible.`,
  ORDER_NOT_FOUND: () => 'No hemos encontrado ese pedido.',
  ORDER_NOT_CANCELLABLE: () => 'Solo se pueden cancelar los pedidos pendientes.',
  INVALID_ORDER_STATUS_TRANSITION: () => 'Ese cambio de estado no está permitido.',
  PRODUCT_NOT_FOUND: () => 'No hemos encontrado ese producto.',
  GOOGLE_LOGIN_NOT_CONFIGURED: () => 'El acceso con Google no está configurado.',
  INVALID_GOOGLE_TOKEN: () => 'No se pudo verificar tu cuenta de Google.',
  GOOGLE_EMAIL_NOT_VERIFIED: () => 'Tu email de Google no está verificado.',
  USER_NOT_FOUND: () => 'No hemos encontrado tu cuenta.',
  GOOGLE_ACCOUNT_ALREADY_LINKED: () => 'Ese email ya está vinculado a otra cuenta de Google.',
  SKU_ALREADY_IN_USE: () => 'Ese SKU ya está en uso.',
  CATEGORY_HAS_PRODUCTS: () => 'La categoría todavía tiene productos.',
  CATEGORY_ALREADY_EXISTS: () => 'Ya existe una categoría con ese nombre.',
  CATEGORY_NOT_FOUND: () => 'No hemos encontrado esa categoría.',
  VARIANT_NOT_FOUND: () => 'No hemos encontrado esa variante.',
  CART_ITEM_NOT_FOUND: () => 'Ese artículo ya no está en tu carrito.',
  IMAGE_UPLOADS_DISABLED: () => 'La subida de imágenes está desactivada aquí. Pega la URL de una imagen.',
  IMAGE_REQUIRED: () => 'Elige una imagen para subir.',
  INVALID_IMAGE_TYPE: () => 'Solo se permiten imágenes JPG, PNG o WEBP.',
  FILE_TOO_LARGE: () => 'El archivo es demasiado grande (máximo 2 MB).',
  IMAGE_SAVE_FAILED: () => 'No se ha podido guardar la imagen.',
  VALIDATION_ERROR: () => 'Revisa los datos introducidos.',
  INVALID_REQUEST_BODY: () => 'El cuerpo de la solicitud no es válido.',
  INVALID_PARAMETER: (details) => `El valor del parámetro «${details.parameter}» no es válido.`,
  DATA_CONSTRAINT_VIOLATION: () => 'El recurso ya existe o incumple una restricción.',
  NETWORK_ERROR: () => 'No se pudo conectar con el servidor. Inténtalo de nuevo en un momento.',
  HTTP_ERROR: (details) => `El servidor respondió con un error (HTTP ${details.status}).`,
};

export function getErrorMessage(code, details = {}) {
  return MESSAGES[code]?.(details) ?? 'Ha ocurrido un error inesperado.';
}
