/**
 * Middleware untuk menstandarisasi seluruh respons JSON RESTful API
 * ke dalam amplop standar industri: { status, message, data }.
 */
function responseEnvelopeMiddleware(req, res, next) {
  const originalJson = res.json.bind(res);

  res.json = (body) => {
    // Jika sudah berbentuk amplop standar, langsung kirim
    if (
      body &&
      typeof body === "object" &&
      !Array.isArray(body) &&
      typeof body.status === "string" &&
      "message" in body &&
      "data" in body
    ) {
      return originalJson(body);
    }

    const isError = res.statusCode >= 400;

    if (isError) {
      const message =
        body && typeof body === "object" && typeof body.message === "string"
          ? body.message
          : "Terjadi kesalahan pada permintaan.";

      const payload = {
        status: "error",
        message,
        data: null,
      };

      if (body && typeof body === "object" && body.errors) {
        payload.errors = body.errors;
      }

      return originalJson(payload);
    }

    // Respons sukses berupa array (mis. GET /api/products, /categories, /stock)
    if (Array.isArray(body)) {
      return originalJson({
        status: "success",
        message: "Data berhasil diambil.",
        data: body,
      });
    }

    // Respons sukses berupa objek
    if (body && typeof body === "object") {
      const { message, data, ...rest } = body;
      const resolvedMessage =
        typeof message === "string" ? message : "Permintaan berhasil.";

      if (data !== undefined) {
        return originalJson({
          status: "success",
          message: resolvedMessage,
          data,
          ...rest,
        });
      }

      const hasExtraKeys = Object.keys(rest).length > 0;
      return originalJson({
        status: "success",
        message: resolvedMessage,
        data: hasExtraKeys ? rest : null,
        ...rest,
      });
    }

    return originalJson({
      status: "success",
      message: "Permintaan berhasil.",
      data: body ?? null,
    });
  };

  next();
}

module.exports = {
  responseEnvelopeMiddleware,
};
